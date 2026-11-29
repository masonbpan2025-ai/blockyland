// Skill test for film/guides/MAGIC_VFX.md: the battle of Reedford (The Age of Broken Blocks, episode 2, section VII) as the
// tactical simulator's Fire-and-Shock Penetration (the user, 2026-11-28: outputs/skill-tests/magic-vfx/round-03/user/NOTE.md):
// Chu strikes first with its shamans' glowing volley, the witch's staff and her bolt and the fire; the alliance's archers take it
// behind their boards and answer on Chu's centre; the foot moves on; a cavalry wedge punches through the softened centre and the
// foot pours in behind it and splits Chu in two (magicVfxStory.js has the shots). The effects are src/cinema/cineMagicFx.js; the
// field reedfordField.js; the shamans and both armies reedfordCast.js; the battle magicVfxPlan.js, played forward once by the
// army-rush-battle skill's engine (cineArmyBattle.js); the heroes' moves and the lenses magicVfxMoves.js (on cineArchery,
// cineArcherShot, cineSwordFight, cineActing, cineRide). The look is `natural` at dusk, the sun low behind Chu, a far haze, every
// effect's light declared as a source of the shot it lights; figures painted and plated by cineFigureSurface.js; the crowds copies
// of those figures (createSurfacedArmy); the cast compacted for Theater Mode. This file is the set, the dress, the crowds, the
// arrows of the battle, the dust, the sound and what the checks need.
//   ?fault=<kind>   breaks the effects on purpose, for the check (auditMagicFx): no-source, grey-fire, redraw,
//                   no-throw, far-throw, loose-arrow (MAGIC_VFX.md section 8)
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { MAGIC_VFX_STORY as story, CUT, T as ST, FPS, battle as BT, filmAt } from './magicVfxStory.js';
import * as P from './magicVfxPlan.js';
import { createMoves } from './magicVfxMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { faceScript, auditFaces } from '../cineFaceAct.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { claimChecker } from '../cineStory.js';
import * as SF from '../cineFigureSurface.js';
import { createModelArmy, crowdFigures, auditLooks } from '../cineArmy.js';
import * as AB from '../cineArmyBattle.js';
import { gameHorse } from '../cineHorse.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera, hitStop } from '../cineCamera.js';
import { createArrowTrail } from '../cineArcherShot.js';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as R from '../cineRide.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { buildReedfordField } from '../reedfordField.js';
import * as RC from '../reedfordCast.js';
import { createMagicFx, auditMagicFx, blastOnCrowd, FX_BUDGET } from '../cineMagicFx.js';

const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const Q = new URLSearchParams(location.search), FAULT = Q.get('fault');
const G = P.groundAt, G0 = P.G0, TM = P.TIMES;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ the field
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const { scene } = stage;
const field = buildReedfordField(stage);
meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: G });
// The light (round 02, the lead at 20:50: "the whole battle sits in a flat grey-white fog"). Natural at DUSK: the story's Reedford is a
// "foggy afternoon" (BROKEN_BLOCKS_EP2_STORY.md); the battle is the end of that day, the fog lifted to a haze over the far cliffs, the sun
// low in the west behind Chu and the river (the alliance attacks into the sunset; its faces take the last light), as the reference's
// battle is fought under a deep pink-and-violet sky. The haze takes only the far distance; the fires, the staff and the bolt are
// declared sources and light what is near them.
const SUN = [-.86, .2, .2];
const DUSK = {
  haze: { color: '#b49ad0', start: 4, close: 6, reach: 240, hills: .45 },
  sky: { zenith: '#3f4aa6', mid: '#9a78c8', horizon: '#ffa48c', glow: '#ff8a56', anti: '#7270bc', glowWide: .5, clouds: .5, cloud: '#f2b0b4', disc: 1 },
  grade: { saturation: 1.14, contrast: 1.06 },
  // (check-film-look on the first dusk bundle: faces too dark to read in most shots, blacks crushed under the low sun: more fill and sky light, a brighter exposure)
  fill: { intensity: 1.0 }, ambient: { intensity: .85 }, exposure: 1.24,
};
const BASE = { sun: SUN, sunColor: 0xffb48c, sunI: 2.6, hemiSky: 0x8e9ae0, hemiGround: 0x8a6c7a, hemiI: 1.2, top: 0x3f4aa6, horizon: 0xffa48c, glow: 0xff8a56, fog: 0xb49ad0, exposure: 1.1, hills: 0x6a5a7a, focus: [0, G0, 0] };
applyLook(stage, BASE, { fogNear: 90, fogFar: 330 });

// ------------------------------------------------------------------ the effects kit (first: the shots declare its sources)
const fx = createMagicFx(scene, { ground: G, fault: ['grey-fire', 'redraw', 'no-light', 'dark-arrow'].includes(FAULT) ? FAULT : null });

// ------------------------------------------------------------------ the cast (the series' own designs), armed
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
// (props.sword / props.axe: the same prop under the name check-film-swords reads a blade by; round 03's first run of it found 0 blows to check)
async function arm(f, item, length = 1.0, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...STEEL, ...o }); f.props[/axe/.test(item) ? 'axe' : 'sword'] = f.props.weapon; f.props.tip = tipOf(f.props.weapon, length); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
const board = (f, plank = '#734827') => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: plank }); f.props.shield.userData.face = .185; return f; };
const galen = RC.galen(), balin = RC.balin(), tusker = RC.tusker();
const archers = Array.from({ length: 8 }, (_, i) => RC.allianceArcher(i));
const shamans = Array.from({ length: 5 }, (_, i) => RC.chuShaman(i)), thrower = RC.chuShaman(5); thrower.name = 'thrower';
const witch = RC.chuWitch(); witch.props.staff = RC.chuStaff(witch.handR);
// (bogs 10 and 11, round 04: the men of the shock, the one cut down from the saddle and the one who braces as they come through: sword and board)
const BOARDED = i => i % 2 || i >= 10;
const bogs = Array.from({ length: 12 }, (_, i) => RC.bogWarrior(i, { weapon: BOARDED(i) ? 'sword' : 'axe' }));
const allies = Array.from({ length: 10 }, (_, i) => RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'][i]));
const jins = [RC.jinAxeman(0), RC.jinAxeman(1)];
// (three hero riders: the point of the wedge, the man who cuts and the man whose horse bowls one over; their troop-mates are the battle's copies.
//  Round 03's second bundle had five, and the shock and the cut at 846 and 808 draws)
const riders = Array.from({ length: 3 }, (_, i) => RC.allianceRider(i));
const horses = riders.map((_, i) => R.createRideHorse({ name: `horse${i}`, coat: ['brown', 'chestnut', 'gray', 'creamy', 'black'][i]   /* (round 05: horse2 gray, critic 2's R1 c: the darkbrown that bowls a man over close to the lens was a flat black cut-out) */, size: P.ALLY_HORSE }));
await Promise.all([
  arm(galen, 'iron_sword', 1.0), arm(balin, 'iron_sword', 1.05), arm(tusker, 'iron_axe', 1.2, { depth: .09 }),
  ...bogs.map((f, i) => arm(f, BOARDED(i) ? 'iron_sword' : (i % 3 ? 'stone_axe' : 'iron_axe'), 1.0)),
  ...allies.map(f => arm(f, 'iron_sword', 1.0)), ...jins.map(f => arm(f, 'iron_axe', 1.05)), ...riders.map(f => arm(f, 'iron_sword', 1.05)),
]);
board(balin); bogs.forEach((f, i) => { if (BOARDED(i)) board(f, '#3a1e16'); }); allies.forEach(f => board(f));
const people = [galen, balin, tusker, ...archers, ...shamans, thrower, witch, ...bogs, ...allies, ...jins, ...riders];
const cast = [...people, ...horses];
for (const a of cast) scene.add(a);
// small pieces lie on a body that throws the shadow already (the archery test's measure)
for (const a of people) a.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return; o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale); if (Math.max(s.x, s.y, s.z) < .2) o.castShadow = false; });
const dust = A.createDust(scene, { color: 0x5a4a34, size: 1.3 });

// ------------------------------------------------------------------ the battle, played forward once (magicVfxPlan; cineArmyBattle)
const HIDDEN = [];
const BATTLE = P.makeBattle({ hidden: HIDDEN });
const D = await createDirector({ story, stage, cast, audioDir: null });
let FIG_STARTLE = null;   // (round 05: the full figures' answers to the attacks beside them, filled before the film plays; startleQ below)
const MV = createMoves({ galen, balin, tusker, archers, shamans, thrower, witch, bogs, allies, jins, riders, horses }, { pose: (fig, w, t, q) => D.act(fig, w, t, startleQ(fig, w, t, q)), root: scene, fault: null, battle: BATTLE });
HIDDEN.push(...MV.hidden);   // (the battle reads its hidden list as it is asked: the copies the full figures stand in for)

// ------------------------------------------------------------------ faces (FACIAL_ACTING.md): Galen, Tusker and Balin act; the rest wear one expression a beat
const MT = MV.times, FT = MV.fights;
const CHU_LINE = new T.Vector3(-20, G0 + 1.8, 4);
const script = faceScript({
  cast: { galen, tusker, balin }, lines: [], duration: story.duration, opening: { galen: 'resolve', tusker: 'fury', balin: 'resolve' }, cuts: MV.cuts,
  beats: [
    { t: 0, who: 'galen', emotion: 'resolve', look: CHU_LINE, snap: true },
    { t: ST.behind, who: 'galen', emotion: 'resolve', snap: true }, { t: MT.armUp - .15, who: 'galen', emotion: 'shout', blink: false }, { t: MT.armUp + .5, who: 'galen', emotion: 'resolve' }, { t: MT.order - .12, who: 'galen', emotion: 'shout', blink: false }, { t: MT.order + .6, who: 'galen', emotion: 'resolve' },
    { t: ST.axe, who: 'tusker', emotion: 'fury', snap: true }, { t: filmAt(FT.AXE.hit) - .25, who: 'tusker', emotion: 'shout', blink: false }, { t: filmAt(FT.AXE.hit) + .5, who: 'tusker', emotion: 'resolve' },
    { t: ST.board, who: 'balin', emotion: 'resolve', snap: true }, { t: filmAt(FT.BOARD.beats.board ?? FT.BOARD.hit) - .05, who: 'balin', emotion: 'pain', blink: false }, { t: filmAt(FT.BOARD.beats.kick ?? FT.BOARD.hit) - .3, who: 'balin', emotion: 'fury' }, { t: filmAt(FT.BOARD.hit) + .6, who: 'balin', emotion: 'resolve' },
  ],
});
const faces = t => { for (const a of [galen, tusker, balin]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: 0 }); };
// (expressions are keyed on the bodies' clock, the battle's)
const exprKeys = new Map(), setExpr = (name, keys) => exprKeys.set(name, keys);   // (round 05: merged with each figure's startles before the film plays)
for (const f of [...allies, ...jins, ...riders]) setExpr(f.name, [[0, 'fierce']]);
for (const f of archers) setExpr(f.name, [[0, 'determined']]);
for (const f of bogs) setExpr(f.name, [[0, 'fierce']]);
for (const m of MV.struck) setExpr(m.fig.name, [[0, 'fierce'], [(m.down?.at ?? 99) - .05, 'pained']]);
for (const c of [FT.CUT0, FT.CUT1, ...FT.MEET, FT.DUEL, FT.AXE, FT.BOARD]) if (c.victim?.face?.set && c.down) setExpr(c.victim.name, [[0, 'fierce'], [c.down.at - .05, 'pained']]);
for (const m of MV.mates) setExpr(m.fig.name, [[0, 'stern'], [TM.fireA - .05, 'shock'], [TM.fireA + .3, 'pained']]);   // (round 05: thrown by fire A: the shock, then the pain through the fall)
if (MV.bowled?.fig) setExpr(MV.bowled.fig.name, [[0, 'fierce'], [MV.bowled.at - .1, 'pained']]);   // (round 05: the man bowled over: pain from the horse's chest)
setExpr(MV.glowMen[3].name, [[0, 'fierce'], [MV.glow.shots[3].flight.hit, 'pained']]);

// ------------------------------------------------------------------ the crowds: copies of polished figures (createSurfacedArmy)
// A crowd's copies move only their arms' joints, never a wrist: the template's blade is turned in its fist to point ahead with the arm down,
// so it comes up and over as the arm swings and never points back over the shoulder (check-film-swords: 'at rest its blade points up the
// forearm'; the user, episode 2: 'Qi soldiers still hold sword in backward way'). Turned about the grip, so it stays in the fist.
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const surfacedTemplate = async (make, item, shield, bow) => { const f = make(); if (item) { await arm(f, item, 1.0); bladeAhead(f); } if (shield) board(f, shield === true ? '#734827' : shield); if (bow) { f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); } return f; };
const T_CHU = await Promise.all([surfacedTemplate(() => RC.bogWarrior(20, { floor: false }), 'iron_axe'), surfacedTemplate(() => RC.bogWarrior(21, { floor: false }), 'iron_sword', '#3a1e16')]);
const T_QI = await Promise.all([surfacedTemplate(() => RC.allianceSoldier(20, 'qi', { floor: false }), 'iron_sword', true)]);
const T_JIN = await Promise.all([surfacedTemplate(() => RC.jinAxeman(20, { floor: false }), 'iron_axe')]);
const T_ARCH = await Promise.all([0].map(i => surfacedTemplate(() => RC.allianceArcher(20 + i, { floor: false }), null, false, true)));
const T_RIDER = await Promise.all([surfacedTemplate(() => RC.allianceRider(20, { floor: false }), 'iron_sword')]);
// (the frame's cost: each template of a crowd is 25-32 draws and each coat of the crowd's horses about 55; round 03's first bundle had 10 of 33
// shots over 700 with Chu on three templates, each of the alliance's crowds on two and the horses on two coats: now two, one and one)
// (round 05: the copies' faces are painted from claudeFace's EXPRESSIONS, and three more are painted for the men an attack startles: before this the
// copies had no face sets, so every copy wore one calm face whatever he did: the user at 0:11, "the other soldier's facial expression are too calm")
const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: FAULT === 'calm' ? [] : ['shock', 'pain'],   /* (angry drawn as fierce, grim as stern: cineArmy's FACE_FALLBACK; one more draw a template, not three) */ ...o }); r.name = name; return r; };
const unitSize = units => BATTLE.men.filter(m => units.includes(m.unit)).length;
const UNITS = BATTLE.units.map(u => u.id);
// (the north foot is on the Qi crowd too, its two front ranks the Jin axes: a crowd is 25-35 draws wherever any of it is seen)
const IS = { chu: u => /^ei/.test(u), qi: u => /^fi/.test(u) || /^fs/.test(u), yan: () => false, archers: u => /^fa/.test(u), horse: u => /^fc/.test(u) };
const CROWDS = {
  chu: army('Chu bog-warriors', T_CHU, unitSize(UNITS.filter(IS.chu)) + 24, { weapon: 'axe' }),
  qi: army('the alliance (Qi, Song, Yan)', T_QI, unitSize(UNITS.filter(IS.qi)) + 12, { weapon: 'sword' }),
  jin: army('the Jin axes', T_JIN, 14, { weapon: 'axe' }),
  archers: army('the alliance\'s archers', T_ARCH, unitSize(UNITS.filter(IS.archers)) + 8, { weapon: 'bow' }),
  horse: army('the alliance\'s horse', T_RIDER, unitSize(UNITS.filter(IS.horse)), { kind: 'horse', weapon: 'sword', horses: ['brown', 'gray'].map(c => () => gameHorse({ name: 'crowdHorse' + c, coat: ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'].indexOf(c), marking: 0, scale: P.ALLY_HORSE })) }),
};
window.__armies = Object.values(CROWDS).map(c => ({ name: c.name, army: c.army, weapon: c.name.includes('archers') ? 'bow' : c.name.includes('Jin') || c.name.includes('Chu') ? 'axe' : 'sword' }));   // (army: what check-film-swords reads the copies' melee from)
window.__armyTemplates = [...T_CHU, ...T_QI, ...T_JIN, ...T_ARCH, ...T_RIDER].map(fig => ({ fig, weapon: fig.props?.bow ? 'bow' : fig.props?.weapon ? 'sword' : null, kind: 'man' }));

// ------------------------------------------------------------------ the battle's men, as copies (their states in cineArmy's names)
// the archers draw for each release (0.9 s up to full draw, held, loosed); the shield men's boards up from when they see the glow; Chu's
// centre's boards up under the barrage; a man the bolt or a fire reached thrown or knocked down (cineMagicFx.blastOnCrowd)
const RELEASES = new Map(); for (const a of BATTLE.arrows) (RELEASES.get(a.by) ?? RELEASES.set(a.by, []).get(a.by)).push(a.t0);
const drawOf = (id, b) => { const rs = RELEASES.get(id); if (!rs) return 0; const next = rs.find(r => r > b - .25); if (next === undefined) return 0; const k = next - b; return k > .9 ? 0 : k > .45 ? (.9 - k) / .45 : k > 0 ? 1 : clamp(1 + k / .25); };
const T_GLOW = TM.shamans[0] + .5, [BAR0, BAR1] = TM.barrage;
const seedOf = new Map(BATTLE.men.map(m => [m.id, m.seed]));
// (round 04, F4: every copy that is not walking was a statue: each is posed by army-rush-battle's copyPose, as armyRushBattleFilm.js does: his
//  own arm, his weight, his head, a breath; a man in a fight never still; the fallen each his own way, the weapon let go. And the men within 6 m
//  of the bolt or a fire, beyond what it throws, flinch from its flash: the board or the arm up and a lean away over 5 frames, held 0.5 s)
const FLINCH = 6;
const flinchOf = (x, z, b) => { let k = 0; for (const q of P.BLASTS) { const s = b - q.t; if (s < 0 || s > 1.4) continue; const d = Math.hypot(x - q.at[0], z - q.at[2]); if (d > FLINCH) continue; k = Math.max(k, clamp(s / (5 * F)) * (1 - clamp((s - .55) / .8)) * (1 - .5 * d / FLINCH)); } return k; };
function stateOf(s, b) {
  const u = s.unit; let f = { ...s, y: G0 };
  if (IS.archers(u)) { if (!/x$/.test(u)) f.draw = drawOf(s.id, b); f.yaw = P.WEST + (P.hash(seedOf.get(s.id), 3) - .5) * .12; }
  if (/^fs/.test(u) && b > T_GLOW) f.guard = Math.max(f.guard ?? 0, 1);
  if (IS.chu(u) && !f.attack && b > BAR0 + 1 && b < BAR1 + 2 && P.CHU_CENTRE.includes(u)) f.guard = Math.max(f.guard ?? 0, .8 * clamp((b - BAR0 - 1) / .6));
  if (/x$/.test(u)) { f = blastOnCrowd(f, { x: s.x, z: s.z, seed: seedOf.get(s.id) / 1000 }, P.BLASTS.filter(q => b >= q.t), b); if (FAULT !== 'calm' && ((f.dead ?? 0) > 0 || (f.lift ?? 0) > .02)) f.expr = 'pain'; }   /* (round 05: a man the blast throws shows it) */
  else if (!f.dead && !f.startle) { const k = flinchOf(s.x, s.z, b);   /* (round 05: a man the battle's startle answers takes his own answer, not this one flinch for all) */ if (k > 0) { f.guard = Math.max(f.guard ?? 0, k); f.lean = (f.lean ?? 0) - .22 * k; f.headPitch = (f.headPitch ?? 0) - .15 * k; } }
  // (F9: the marching foot carried its boards level at the waist, like trays: a board is carried up, guard 0.3, as copyPose gives a man who stands)
  if (/^fi/.test(u) && !f.dead) f.guard = Math.max(f.guard ?? 0, .3);
  // (round 05, the user at 0:42: Chu's outer blocks, once the wedge is through, stand braced, boards up, facing the breach)
  if (/^ei[14]$/.test(u) && !f.dead && !f.attack && b > TM.through) f.guard = Math.max(f.guard ?? 0, .8 * clamp((b - TM.through) / .4));
  f = AB.copyPose(f, { i: s.idx, t: b });
  if (IS.archers(u) && (f.draw ?? 0) > 0) { delete f.armR; delete f.elbowR; }   // (a drawing archer's arms are his draw's: cineArmy poses them from `draw`)
  return f;
}
// the horses' copies: their gait's phase (radians a stride) integrated over the battle's record, so no hoof slides as the speed changes
const HORSE_MEN = BATTLE.men.filter(m => m.kind === 'horse'), HSTEP = .1, HPH = new Map();
for (const m of HORSE_MEN) { const ph = []; let p = P.hash(m.seed, 5) * 2 * PI; for (let b = 0; b <= TM.end + HSTEP; b += HSTEP) { const h = BATTLE.horseOf(m.idx, b); ph.push(p); p += 2 * PI * HSTEP / R.strideTime(Math.max(.3, h.speed), P.ALLY_HORSE) * (h.speed > .2 ? 1 : 0); } HPH.set(m.id, ph); }
const horseState = (m, b) => { const h = BATTLE.horseOf(m.idx, b), ph = HPH.get(m.id), k = clamp(b / HSTEP, 0, ph.length - 1.001), i = Math.floor(k); return { x: h.x, z: h.z, y: G0, yaw: h.yaw, phase: ph[i] + (ph[i + 1] - ph[i]) * (k - i), stride: clamp(h.speed / 10), gallop: clamp((h.speed - 6) / 6) }; };

// ------------------------------------------------------------------ the battle's arrows: one instanced mesh (on real arcs; in a man, in the ground)
const arrowGeo = AR.makeWarArrow().children[0].geometry, arrowMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 });
const ARROWS = new T.InstancedMesh(arrowGeo, arrowMat, BATTLE.arrows.length + 16); ARROWS.name = 'volley arrows'; ARROWS.frustumCulled = false; ARROWS.count = 0; ARROWS.castShadow = false; ARROWS.userData.noFrame = true; scene.add(ARROWS);
const NEGZ = v(0, 0, -1), _m = new T.Matrix4(), _q = new T.Quaternion(), _p = v(0, 0, 0), _s = v(1, 1, 1), _d = v(0, 0, 0);
function drawArrows(b) {
  let n = 0;
  for (const a of BATTLE.arrows) { const e = AB.arrowAt(a, b, { battle: BATTLE, ground: G0 }); if (!e) continue; _d.set(...e.d); _q.setFromUnitVectors(NEGZ, _d); _p.set(...e.p).addScaledVector(_d, e.stuck ? .12 : 0); _m.compose(_p, _q, _s); ARROWS.setMatrixAt(n++, _m); }
  ARROWS.count = n; ARROWS.instanceMatrix.needsUpdate = true; ARROWS.visible = n > 0;
}

// ------------------------------------------------------------------ the effects of the battle (magicVfxPlan.EFFECTS)
const E = P.EFFECTS;
const glowFx = fx.arrows({ id: 'the shamans\' arrows', shots: MV.glow.shots.map(s => ({ ...s, eyeK: 2.4 })) });
const staffFx = fx.staff({ id: 'the witch\'s staff', t0: TM.twirl, burst: TM.burst, crystal: s => MV.crystalAt(s), reach: 3.4 });
const boltFx = fx.bolt({ id: 'the bolt', t: TM.bolt, at: [E.bolt.x, G0, E.bolt.z], top: [E.bolt.x - 6, G0 + 46, E.bolt.z - 4], seed: 7 });
const handAtRelease = MV.handOfThrower(TM.throwA);
const fireA = fx.fire({ id: 'fireball A', t: TM.fireA, at: [MV.fa.x, G0, MV.fa.z], from: handAtRelease, flight: TM.fireA - TM.throwA, arc: 3.5, size: 1, show: 1.35 });
const fireB = fx.fire({ id: 'fireball B', t: TM.fireB, at: [MV.fb.x, G0, MV.fb.z], from: handAtRelease, flight: 1.05, arc: 3.5, size: .8, show: 1.4 });
// what fireball A leaves burning before fa1's shield line, to the end (round 03 has no rain)
const burnFx = fx.burn({ id: 'the fire left burning', at: [MV.fa.x - .6, G0, MV.fa.z - .7], from: TM.fireA + .7, until: TM.end + 10, size: .7 });
const EFFECTS = [glowFx, staffFx, boltFx, fireA, fireB, burnFx];
// who each blast was near and who it threw (the audit's numbers): the battle's men (blastThrow, the plan's blasted units) and the two full figures
for (const [e, b] of [[boltFx, P.BLASTS[0]], [fireA, P.BLASTS[1]], [fireB, P.BLASTS[2]]]) { const r = P.blastVictims(BATTLE, b); e.near = r.near; e.throws = r.throws.filter(x => x.kind === 'thrown'); }
for (const m of MV.mates) { const i = fireA.near.findIndex(n => n.id === m.id); if (i >= 0) fireA.near[i].id = m.fig.name; const j = fireA.throws.findIndex(n => n.id === m.id); if (j >= 0) fireA.throws[j].id = m.fig.name; }
if (FAULT === 'no-throw') { fireA.throws = []; }
if (FAULT === 'far-throw') fireA.throws.push({ id: 'a man 7 m off', d: 7, kind: 'thrown' });
// the light each effect casts is declared to the look of every shot it falls in (fx.sourcesIn, on the battle's clock), unless the fault says not
const sourcesFor = (from, to) => (FAULT === 'no-source' ? [] : fx.sourcesIn(BT(from), BT(to)));
const trail = createArrowTrail(scene);   // (the archer's shot's slow-motion arrow: sparks where it has been)

// ------------------------------------------------------------------ the crowds, each frame
const FAR_SHOTS = new Set(['open', 'thin', 'above', 'split', 'pour']);
// (round 04, F12: the shots with full figures among crowds that went over 700 draws (behind the boards 713, the shock 753; mid-shot, Loose! and volley after volley too): an army whose nearest
//  man in the picture is over 32 m off is not drawn there (out of focus in the haze behind the subject), and a crowd casts no shadow past 20 m)
// (round 05: decided once a shot from seven of its frames, so an army is never hidden in the middle of a shot: the looks check found Chu's whole
//  left block gone 1 frame into "Behind the boards" as its nearest man crossed 32 m)
const SHOT_FAR = new Map(), _fc = new T.PerspectiveCamera(40, 16 / 9, .1, 400), _ff = new T.Frustum(), _fm = new T.Matrix4(), _fs = new T.Sphere(), _fv = new T.Vector3();
const keyOfMan = m => (IS.chu(m.unit) ? 'chu' : IS.qi(m.unit) ? (m.unit === 'fi2' && m.row < 2 ? 'jin' : 'qi') : IS.archers(m.unit) ? 'archers' : IS.horse(m.unit) ? 'horse' : null);
function farArmies(shot) {
  let set = SHOT_FAR.get(shot.id); if (set) return set; set = new Set(); SHOT_FAR.set(shot.id, set);
  const lim = CUTOFF[shot.id]; if (!lim) return set;
  const i = CUT.indexOf(shot), end = CUT[i + 1]?.at ?? story.duration, near = {};
  for (let n = 0; n <= 6; n++) {
    const tt = Math.min(shot.at + (end - shot.at) * n / 6, end - 1e-4), lc = MV.cams[shot.id](tt, (tt - shot.at) / (end - shot.at)), b = BT(tt);
    _fc.fov = lc.fov; _fc.position.copy(lc.pos); _fc.up.set(0, 1, 0); _fc.lookAt(lc.look); _fc.updateProjectionMatrix(); _fc.updateMatrixWorld(); _ff.setFromProjectionMatrix(_fm.multiplyMatrices(_fc.projectionMatrix, _fc.matrixWorldInverse));
    for (const m of BATTLE.men) { const k = keyOfMan(m); if (!k) continue; const w = m.kind === 'horse' ? BATTLE.horseOf(m.idx, b) : BATTLE.where(m.idx, b); if (!_ff.intersectsSphere(_fs.set(_fv.set(w.x, G0 + 1, w.z), 3))) continue; const d = Math.hypot(w.x - lc.pos.x, w.z - lc.pos.z); if (!(near[k] <= d)) near[k] = d; }
  }
  for (const k of ['chu', 'qi', 'jin', 'archers', 'horse']) if (!(near[k] <= lim)) set.add(k);
  return set;
}
const CUTOFF = { behind: 32, loose: 32, volleys: 20, into: 20 /* (round 05: 734 then 724 draws with the shock's lens straight behind the two; VIII's open field behind them) */, saddle: 32, bowled: 32, through: 40, galen: 26, sky: 40, horse: 45 };   /* (galen 26: the magic check's 722 draws at 13.70 in the final hold, at 40) */   // (round 05: galen, sky, horse: the magic check's over-budget frames at 13.70, 21.16, 34.60 in hold A)   // (round 05: "Through", 746 draws in hold A: no army over 40 m off, shadows within 20 m)   // (the magic check's over-budget frames of round 03 and of this round's first bundle: 12.25, 14.95, 24.16, 37.67 film s)
const SHOT_OF = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))];
// Round 05 (the user at 0:45, "this person suddenly changed outfit"): a copy keeps one template for as long as it is drawn (cineFigureSurface's
// templateOf: by the man's id, not by his place in the list, which changed as men came and went), and a man a full figure stands for wears that
// figure's look as a copy (Chu's two templates: the axe, and the sword with a board): the figure's own stand-in too. ?fault=unstable-looks: the old way.
const LOOK_OF = fig => (fig?.props?.shield ? 1 : 0), TEMPLATE_OF = new Map();
{ const F_ = MV.fights, byKey = { meetA: F_.MEET[0], meetB: F_.MEET[1], duel: F_.DUEL, axe: F_.AXE, board: F_.BOARD };
  for (const fg of P.FIGHTS) { const fn = byKey[fg.key]; if (fn) TEMPLATE_OF.set(fg.b, LOOK_OF(fn.victim)); }
  for (const c of [F_.CUT0, F_.CUT1]) if (c?.battleMan) TEMPLATE_OF.set(c.battleMan, LOOK_OF(c.victim));
  if (MV.bowled?.battleMan) TEMPLATE_OF.set(MV.bowled.battleMan, LOOK_OF(MV.bowled.fig)); }
const lookFor = (f, id, fig = null) => (FAULT === 'unstable-looks' ? f : { ...f, key: id, template: fig ? LOOK_OF(fig) : TEMPLATE_OF.get(id) });
// Round 05 (critic 2's R1 a and R6): which of the battle's men a shot does not draw, decided ONCE for the whole shot, so nobody vanishes or appears in
// view: a man within RING m of the lens on any frame of it (12 m in act II's two shots of the wedge, 6 m in the close shots of the charge, as the horse
// test's acts II and VIII have the open ground round their lens; else 2.6 m, 3 m under a lens below 0.6 m, 4.2 m for a horse), within 1.5 m (1.3 m)
// of the line from the lens to one of its subjects (moves' subjectsAt), or within 1.25 m of a subject.
const CLOSE_RING = { horse: 12, atlens: 12, into: 6, saddle: 6, bowled: 6, hit2: 3.6 /* (round 05: Chu's copies near the struck man put their boards up at the volley, 31% of the frame within 2.2 m, check-film-crowdcam at 20.77) */ }, SHOT_CULL = new Map();
const SI_CULL = new Map();
function standInCull(shot) {
  let set = SI_CULL.get(shot.id); if (set) return set; set = new Set(); SI_CULL.set(shot.id, set);
  const i = CUT.indexOf(shot), end = CUT[i + 1]?.at ?? story.duration, cam = MV.cams[shot.id];
  for (let t = shot.at; t < end + 1e-6; t += 2 / FPS) {
    const tt = Math.min(t, end - 1e-4), lc = cam(tt, (tt - shot.at) / (end - shot.at)), lx = lc.pos.x, lz = lc.pos.z, b = BT(tt), subs = MV.subjectsAt(shot.id, b), r = lc.pos.y - G0 < .6 ? 3.0 : 2.6;
    for (const si of MV.standIns(b)) { if (!si.state || set.has(si.fig.name)) continue; const x = si.state.x, z = si.state.z;
      if ((x - lx) ** 2 + (z - lz) ** 2 < r * r) { set.add(si.fig.name); continue; }
      for (const q of subs) { const dx = q[0] - lx, dz = q[1] - lz, L2 = dx * dx + dz * dz, k = L2 ? ((x - lx) * dx + (z - lz) * dz) / L2 : 0; if (k <= 0 || k >= 1) continue; if ((lx + k * dx - x) ** 2 + (lz + k * dz - z) ** 2 < 1.3 * 1.3) { set.add(si.fig.name); break; } } }
  }
  return set;
}
function cullOf(shot) {
  let set = SHOT_CULL.get(shot.id); if (set) return set; set = new Set(); SHOT_CULL.set(shot.id, set);
  const i = CUT.indexOf(shot), end = CUT[i + 1]?.at ?? story.duration, ring0 = CLOSE_RING[shot.id], line = ring0 ? 1.5 : 1.3, cam = MV.cams[shot.id];
  for (let t = shot.at; t < end + 1e-6; t += 1 / FPS) {
    const tt = Math.min(t, end - 1e-4), lc = cam(tt, (tt - shot.at) / (end - shot.at)), lx = lc.pos.x, lz = lc.pos.z, low = lc.pos.y - G0 < .6, b = BT(tt), subs = MV.subjectsAt(shot.id, b);
    for (const m of BATTLE.men) {
      if (set.has(m.idx)) continue;
      const w = m.kind === 'horse' ? BATTLE.horseOf(m.idx, b) : BATTLE.where(m.idx, b), r = ring0 ?? (m.kind === 'horse' ? 4.2 : low ? 3.0 : 2.6);
      if ((w.x - lx) ** 2 + (w.z - lz) ** 2 < r * r) { set.add(m.idx); continue; }
      for (const q of subs) { if ((w.x - q[0]) ** 2 + (w.z - q[1]) ** 2 < 1.25 * 1.25) { set.add(m.idx); break; }
        const dx = q[0] - lx, dz = q[1] - lz, L2 = dx * dx + dz * dz, k = L2 ? ((w.x - lx) * dx + (w.z - lz) * dz) / L2 : 0; if (k <= 0 || k >= 1) continue;
        if ((lx + k * dx - w.x) ** 2 + (lz + k * dz - w.z) ** 2 < line * line) { set.add(m.idx); break; } }
    }
  }
  return set;
}
// An army none of whose men is in the lens's view is not drawn at all (an instanced mesh of no copies still costs its draw call).
const _lc = new T.PerspectiveCamera(40, 16 / 9, .1, 600), _fr = new T.Frustum(), _pm = new T.Matrix4(), _sph = new T.Sphere(), _sv = v(0, 0, 0);
const seen = list => list.some(f => _fr.intersectsSphere(_sph.set(_sv.set(f.x, (f.y ?? G0) + 1, f.z), 3)));
const showMeshes = (meshes, on) => { for (const m of meshes) m.visible = on && (m.count ?? 1) > 0; };
function drawCrowds(t, b) {
  const shot = SHOT_OF(t), id = shot.id;
  const lc = MV.cams[id](t, 0); _lc.position.copy(lc.pos); _lc.fov = lc.fov; _lc.up.set(0, 1, 0); _lc.lookAt(lc.look); _lc.updateProjectionMatrix(); _lc.updateMatrixWorld(); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(_lc.projectionMatrix, _lc.matrixWorldInverse));
  // a figure or a horse the shot's lens cannot see is not drawn (round 02: eight hero archers beside a long lens cost 209 draws while none was in its picture)
  for (const a of [...people, ...horses]) if (a.visible && !_fr.intersectsSphere(_sph.set(_sv.set(a.position.x, a.position.y + 1, a.position.z), 1.7))) a.visible = false;
  // in the shots from far off the full figures give way to copies (a full figure is 12-55 draws compacted; a copy is one instance)
  if (FAR_SHOTS.has(id)) for (const a of [...people, ...horses]) a.visible = false;
  // nobody of a crowd stands where the lens is, inside a hero of the shot, or between the lens and the shot's subject (round 02)
  const lens = lc.pos, heroes = people.filter(a => a.visible).map(a => a.position).concat(horses.filter(h => h.visible).map(h => h.position));
  const subj = (MV.shots.find(q => q.id === id)?.subject ?? []).filter(o => o.visible).map(o => o.position);
  const inLine = f => subj.some(q => { const dx = q.x - lens.x, dz = q.z - lens.z, L2 = dx * dx + dz * dz, u = L2 ? ((f.x - lens.x) * dx + (f.z - lens.z) * dz) / L2 : 0; if (u <= 0 || u >= 1) return false; const px = lens.x + u * dx - f.x, pz = lens.z + u * dz - f.z; return px * px + pz * pz < 1.69; });
  // (round 04: a lens under 0.6 m keeps 3 m round it: at 2.6 m a copy's body came within 2.2 m of the hooves' lens and the down shot's, check-film-crowdcam)
  const R0 = lens.y - G0 < .6 ? 3.0 : 2.6, cull = cullOf(shot);   // (the battle's men: the shot's own cull, cullOf; the stand-ins below still by the frame)
  const clear = (f, r = R0, rh = 1.25) => (f.x - lens.x) ** 2 + (f.z - lens.z) ** 2 > r * r && !heroes.some(h => (f.x - h.x) ** 2 + (f.z - h.z) ** 2 < rh * rh) && !inLine(f);
  const lists = { chu: [], qi: [], jin: [], archers: [], horse: [] };
  for (const u of UNITS) {
    const key = IS.chu(u) ? 'chu' : IS.qi(u) ? 'qi' : IS.archers(u) ? 'archers' : IS.horse(u) ? 'horse' : null; if (!key) continue;
    // (round 04: a rider's copy cuts from the saddle as he strikes a man on foot: the plan's swing, cineArmyBattle.saddleCut through copyPose)
    if (key === 'horse') { for (const s of BATTLE.list(u, b)) { if (cull.has(s.idx)) continue; let f = lookFor(horseState(BATTLE.men[s.idx], b), s.id);   /* (a horse keeps its coat: cineArmy.coatOf by his id) */ if (s.cut !== null && s.cut !== undefined) f = AB.copyPose({ ...f, kind: 'horse', cut: s.cut, cutSide: s.cutSide }, { i: s.idx, t: b }); lists.horse.push(f); } continue; }
    for (const s of BATTLE.list(u, b)) { if (FAULT !== 'unstable-looks' && cull.has(s.idx)) continue; const f = lookFor(stateOf(s, b), s.id); if (FAULT === 'unstable-looks' && !clear(f)) continue;   /* (?fault=unstable-looks: round 04's way, the cull by the frame and the template by the place in the list) */ lists[u === 'fi2' && BATTLE.men[s.idx].row < 2 ? 'jin' : key].push(f); }
  }
  // the heroes this shot does not pose stand where they are as copies (moves' standIns)
  // (round 05: a stand-in is culled for the whole shot, as the battle's men are: culled by the frame they came and went in view, check-film-looks)
  const siCull = standInCull(shot);
  for (const si of MV.standIns(b)) if (!si.fig.visible && si.state && !siCull.has(si.fig.name)) { const f = lookFor({ ...si.state, y: G0 }, si.state.id ?? si.fig.name, si.fig); lists[si.crowd].push(f); }
  // (the frame's cost: an army is 25-32 draws a template and twice that with its shadow. In a shot from the ground an army whose nearest man
  //  in the lens's view is over 90 m off is not drawn (a man there is a few pixels in the haze), and one over 30 m off casts no shadow)
  const far = FAR_SHOTS.has(id);
  for (const [k, c] of Object.entries(CROWDS)) {
    const L = lists[k]; if (!L.length) { c.army.hide(); showMeshes(c.meshes, false); continue; }
    let near = Infinity; for (const f of L) { if (!_fr.intersectsSphere(_sph.set(_sv.set(f.x, (f.y ?? G0) + 1, f.z), 3))) continue; const d = Math.hypot(f.x - lens.x, f.z - lens.z); if (d < near) near = d; }
    if (near === Infinity || (!far && (CUTOFF[id] ? farArmies(shot).has(k) : near > 90))) { c.army.hide(); showMeshes(c.meshes, false); continue; }
    c.army.draw(L); showMeshes(c.meshes, true); for (const m of c.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && near < (far ? 40 : CUTOFF[id] ? 20 : 30); }   // (in a wide too: from 35-80 m up the crowds' shadows doubled their draws)
  }
  drawArrows(b);
}
function hideCrowds() { for (const c of Object.values(CROWDS)) c.army.hide(); ARROWS.count = 0; }

// ------------------------------------------------------------------ dust where things land; hooves
for (const e of MV.events) dust.burst(e, e.n ?? 10);
for (const e of BATTLE.events) { if (e.kind === 'loose') continue; dust.burst({ t: e.t, at: [e.at[0], G0, e.at[1]], dir: [0, 0], strength: e.strength ?? .6, n: e.kind === 'land' ? 12 : 6, low: .35, size: .55 }, e.kind === 'land' ? 12 : 6); }
for (const p of MV.paths.slice(0, 3)) for (const e of R.dustEvents(p, { from: TM.wedge, to: TM.through + 2, amount: .8 })) dust.burst(e, e.n);

// ------------------------------------------------------------------ the directors: the moves, then the crowds, then the effects (they read the posed bodies)
const WATCH = { fresh: true, quick: true };
function settle() { for (const a of people) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); } }
function reset(t) { dust.update(BT(t)); MV.hideArrows(); trail.update(null); }
// the hit-stops (CAMERA_SHOTS.md 4): the cut from the saddle and the blows of the breach; the bodies of the scene hold the contact and catch up in
// 0.12 s (the crowds and the effects keep the battle's time). No hit-stop on steel met by a board or a blade (fightTier: the board's blows are weight 2).
// (round 04: no hit-stop on the two fights cut close: their blow that decides is in slow motion on the battle's clock, magicVfxStory SLOW; CAMERA_SHOTS.md 19)
const STOPS = new Set([allies[0].name, jins[0].name, riders[0].name, riders[1].name, tusker.name]);   // (riders[0], riders[1]: the cuts from the saddle in the shock and in its own shot)
const bodyTime = hitStop(MV.impacts.filter(i => STOPS.has(i.by) && (i.weight ?? 1) >= 3));
const directors = Object.fromEntries(Object.entries(MV.direct).map(([sceneName, fn]) => [sceneName, t => {
  const b = BT(t);
  fn(bodyTime(b), t);
  // (arrows stay in what they struck in every later shot; an archer posed this frame has drawn his own)
  MV.seqs.archers.forEach((q, i) => { if (!MV.kits.archers[i].fig.visible) q.arrowsAt(b); }); MV.seqs.shamans.forEach((q, i) => { if (!MV.kits.shamans[i].fig.visible) q.arrowsAt(b); });
  if (['draw', 'slow', 'hit2'].includes(SHOT_OF(t).id)) trail.update(MV.SEQ2.flight, b);
  drawCrowds(t, b); settle(); faces(t); fx.update(b, stage.camera);
}]));

// ------------------------------------------------------------------ the light: natural at dusk (DUSK above); every effect's light declared to the shots it falls in
const rig = createLookRig(stage, { default: 'natural' });
const shotEnd = i => CUT[i + 1]?.at ?? story.duration;
// the shots from high above look down on ground lit at a grazing angle by the low sun: exposed for the ground, not the sky
const FROM_ABOVE = new Set(['open', 'thin', 'above', 'split']);
const shots = rig.shots(MV.shots.map((s, i) => ({ ...s, end: shotEnd(i), look: { name: 'natural', subject: s.subject?.length ? s.subject : null, time: 'dusk', sun: SUN, ...DUSK, ...(FROM_ABOVE.has(s.id) ? { exposure: 1.6, grade: { saturation: 1.14, contrast: 1.16 } } : {}), sources: sourcesFor(s.at, shotEnd(i)) } })));
// the acting faces' own pieces (not compacted: they change every frame) cast no shadow: the head they sit on casts it (round 03: Balin 62 draws, over 60 a figure)
// Theater Mode: every figure is drawn in a few calls (cineCompact.js)
const compacted = compactCast([...people, ...horses], { rig, skipHidden: true });
for (const a of [galen, tusker, balin]) for (const l of a.userData.compact?.left ?? []) if (l.mesh.isMesh) l.mesh.castShadow = false;

// ------------------------------------------------------------------ sound (film time): the shamans, the staff, the thunder, the fire; the order and the volleys; the horse; steel
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const S = createEpicSound(ctx, { seed: 71 }), f = filmAt;
  S.wind(0, story.duration, { gain: .05 });
  S.strings(0, ST.behind, ['D2', 'A2', 'F3'], { gain: .03 }); S.strings(ST.behind, ST.march - ST.behind, ['Bb1', 'F2', 'D3'], { gain: .034, trem: .2 }); S.strings(ST.march, ST.horse - ST.march, ['C2', 'G2', 'Eb3'], { gain: .036 }); S.strings(ST.horse, story.duration - ST.horse, ['D2', 'A2', 'D3'], { gain: .036 });
  for (let t = .2; t < ST.shamans; t += .62) S.warDrum(t, { gain: .18, pitch: .7 });
  for (const t of TM.shamans) { S.bowRelease(t, { gain: .2 }); S.arrowBy(t + .1, { gain: .14, len: .3, pitch: 1.3 }); }
  for (const s of MV.glow.shots) S.arrowHit(s.flight.hit, /3/.test(s.name) ? 'armor' : 'wood', { gain: .35 });
  S.riser(TM.twirl, TM.burst - TM.twirl, { gain: .12 }); S.boom(TM.burst, { gain: .25, len: .8 });
  S.boom(TM.bolt, { gain: .55 }); S.explosionBass(TM.bolt, { gain: .6, len: .9 }); S.timpani(TM.bolt + .05, 'A1', { gain: .3 });
  S.swish(TM.throwA - .05, { gain: .18, len: .25 }); S.fire(TM.throwA, TM.fireA - TM.throwA, { gain: .1 });
  for (const t of [TM.fireA, TM.fireB]) { S.explosionBass(t, { gain: .75, len: .6 }); S.boom(t, { gain: .45 }); S.fire(t + .1, 2.4, { gain: .16 }); }
  S.grunt(TM.order - .1, { gain: .2, pitch: 1.05, vowel: 'a', len: .32 });
  for (const a of BATTLE.arrows) if (a.id % 5 === 0) S.bowRelease(f(a.t0), { gain: .05, p: -.3 });
  for (let b = TM.barrage[0] + .8; b < TM.barrage[1]; b += 1.9) S.arrowRain(f(b), 1.1, 30, { gain: .14 });
  for (const i of MV.impacts) if (i.res === 'hit' && i.weight === 2) S.arrowHit(f(i.t), 'armor', { gain: .2 });
  S.march(f(P.T(.2)), f(P.T(.5)), { gain: .12 });
  S.warHorn(f(TM.wedge), 1.6, 'A2', { gain: .14 }); S.gallop(f(TM.wedge + 2), f(TM.through + 2), { gain: .26, riders: 8 });
  S.roar(f(TM.shock - .3), 1.8, { gain: .18, voices: 12 }); S.melee(f(TM.shock), story.duration, { gain: .1 });
  for (const b of MV.blows) { S.swish(f(b.at) - .08, { gain: .16, len: .14 }); S.bodyHit(f(b.at), { gain: .3 }); S.grunt(f(b.at) + .05, { gain: .14, pitch: .8, vowel: 'o', len: .25 }); }
  for (const b of BATTLE.blows) if (b.on === 'body' && b.t > TM.shock && b.id % 2 === 0) S.bodyHit(f(b.t), { gain: .08 });
  S.roar(f(TM.exploit), 2.6, { gain: .14, voices: 12, pitch: 1.1 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: S.sweeps } };
}

// ------------------------------------------------------------------ startle (round 05, the user's note at 0:11, 19:15: "after getting attacked ... the
// other soldier's facial expression are too calm. Make different soldier show related but not exactly the same facial expression, some fear, some
// angry, etc, and make different soldiers have different reactions in body, some dodge, so lift up shield"): every attack of the film (moves'
// startleEvents) is answered by the men beside it, each his own way (cineArmyBattle startle): the battle's copies by the battle (a face of four,
// a body of five; a board only for a man whose copy carries one), the full figures by the same picking (startleAnswers) at where the scene of
// the attack has them: their face on the director's track, their head and lean on their pose (startleQ). ?fault=calm: nobody answers.
const FACE_NAME = { fear: 'dread', shock: 'shock', angry: 'angry', grim: 'determined' }, smooth01 = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const startleSeed = name => { let h = 7; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100000; };
const BOARDS = m => (/^fa/.test(m.unit) ? false : /^ei/.test(m.unit) ? SF.templateOf({ key: m.id, template: TEMPLATE_OF.get(m.id) }, 0, T_CHU.length) === 1 : true);
function startleQ(fig, w, t, q) {
  const L = FIG_STARTLE?.get(fig); if (!L) return q;
  let r = null; for (const x of L) if (t >= x.t0 && t < x.end && !x.faceOnly) r = x; if (!r) return q;
  const k = smooth01((t - r.t0) / (r.rise / FPS)) * (1 - smooth01((t - r.hold) / (r.end - r.hold))), o = AB.startlePose({ ...r, k }, w.yaw ?? fig.rotation.y);
  return { ...q, headYaw: (q.headYaw ?? 0) + o.headYaw, headPitch: (q.headPitch ?? 0) + o.headPitch, lean: (q.lean ?? 0) + o.lean + .35 * o.crouch };
}
if (FAULT !== 'calm') {
  BATTLE.startle({ events: MV.startleEvents, boards: BOARDS, seed: 5 });
  FIG_STARTLE = new Map();
  const casters = new Set([galen, tusker, balin, witch, thrower, ...shamans]), actors = people.filter(f => !casters.has(f)), V_ = new T.Vector3();
  const sideOf = f => (bogs.includes(f) ? 'chu' : 'ally');
  MV.startleEvents.forEach((e, ei) => {
    const tf = filmAt(e.t), shot = SHOT_OF(tf), b = BT(tf);
    for (const f of people) f.visible = false;
    MV.direct[shot.scene]?.(bodyTime(b), tf);
    // (the attacker, and a man the attack struck in the body, act their own; a man whose board took an arrow answers with his face only)
    // (a man an arrow or a blade strikes in the body acts his own blow all film long: the startle's lean pushed a struck man's board into the
    //  arrow's lens, check-film-crowdcam at 20.77)
    const near_ = MV.startleEvents.filter(q => q.t > e.t - 1 && q.t < e.t + 2.5), busy = new Set([...near_.map(q => q.by), ...MV.startleEvents.filter(q => q.to && q.res !== 'block').map(q => q.to)]), faceOnly = new Set(near_.filter(q => q.res === 'block').map(q => q.to));
    const near = [];
    for (const f of actors) {
      if (!f.visible || busy.has(f.name) || sideOf(f) !== e.side) continue;
      f.getWorldPosition(V_); const d = Math.hypot(V_.x - e.at[0], V_.z - e.at[1]); if (d <= e.r) near.push({ f, x: V_.x, z: V_.z, dist: d, seed: startleSeed(f.name), board: false });
    }
    for (const [k, rec] of AB.startleAnswers(near, { ...e, x: e.at[0], z: e.at[1] }, ei, 5)) { const f = near[k].f; if (faceOnly.has(f.name)) rec.faceOnly = true; if (!FIG_STARTLE.has(f)) FIG_STARTLE.set(f, []); FIG_STARTLE.get(f).push(rec); }
  });
  for (const f of people) f.visible = false;
}
{ // each figure's faces: its own track, with its startles laid in (a key the track already has inside a startle wins: a man struck goes on to pain)
  const merge = (base, recs) => { const out = base.map(k => [...k]), at = t => { let n = base[0][1]; for (const k of base) if (k[0] <= t) n = k[1]; return n; };
    for (const r of recs) { out.push([r.t0, FACE_NAME[r.face]]); if (!base.some(k => k[0] > r.t0 && k[0] <= r.end)) out.push([r.end, at(r.end)]); }
    return out.sort((x, y) => x[0] - y[0]); };
  for (const f of people) { const base = exprKeys.get(f.name), recs = FIG_STARTLE?.get(f); if (base || recs) D.expressions(f.name, recs ? merge(base ?? [[0, 'stern']], recs) : base); }
}
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [], crowds: () => ({}) });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = people; window.pilot.THREE = T;
window.pilot.crowd = () => crowdFigures();
window.pilot.startles = () => ({ figures: [...(FIG_STARTLE ?? new Map())].map(([f, L]) => ({ name: f.name, answers: L.map(r => ({ t0: +r.t0.toFixed(2), face: r.face, body: r.body, kind: r.kind })) })), copies: BATTLE.startleSources().length });
// a figure keeps its look in view (cineArmy.auditLooks; film/scripts/check-film-looks.mjs)
window.pilot.checkLooks = (o = {}) => auditLooks({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), cast: people, ...o });
// (the horses are in debug.cast too: check-film-swords finds a rider's horse there and gives a cut from the saddle its 115 degrees)
window.pilot.debug = { stage, cast: [...people, ...horses], rig, moves: MV, fx, crowds: CROWDS, plan: P, battle: BATTLE, drawCrowds, directors };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
// the riding check (check-film-horses: cineRide.auditRide over the three hero riders, as the horse-riding test gives it)
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: MV.rideAudit.mounts, troops: MV.rideAudit.troops, fallen: MV.rideAudit.fallen, groundAt: G, fps: FPS, from: ST.horse, to: ST.pour - 1 / FPS, ...o });
// the story check (STORY_CONSISTENCY.md): the test has no spoken lines; its acts are told by their labels and the picture
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines ?? [], render: window.pilot.renderFrame, ...o });
// the heroes' faces read by check-film-faces (FACIAL_ACTING.md, How to check)
const pixel = new Uint8Array(4);
const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return [pixel[0], pixel[1], pixel[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: FPS, shotAt: t => CUT.findLast(s => t >= s.at)?.at, sample, ...o });
window.pilot.fps = FPS; window.pilot.times = { ...TM, ...MV.times };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: people, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.onFilm(MV.impacts);
// (round 04: the breach's battle window is the grass and the runners; the two fights cut close after them are cut at a sword fight's pace,
//  0.3-0.8 s a shot (CAMERA_SHOTS.md 19, FIGHT_PACE), which the check's battle pace (1.5-2.5 s) does not read)
window.pilot.combat = () => [{ name: 'the wedge', from: ST.into, to: ST.through, holds: [] }, { name: 'the breach', from: ST.grass, to: ST.duel, holds: [] }];
// (the runners' shot follows them from behind, as FR 9:57.0-9:57.97 does: its backs are meant)
const camPlan = Object.fromEntries(MV.shots.map(s => [s.name, s.id === 'draw' ? MV.SEQ2.plan.draw : s.id === 'slow' ? MV.SEQ2.plan.loose : s.id === 'hit2' ? MV.SEQ2.plan.hit : { kind: 'free', subject: s.subject?.[0] ?? null, lets: ['face-out', 'head-hidden', 'crown', 'first-frame', ...(s.id === 'runners' || s.id === 'through' ? ['face-away'] : [])] }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast: people, fps: FPS, arrows: MV.SEQ2.arrows, ...o });
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: people, groups: [], cuts: MV.cuts, actions: [], landings: [], ...o });
window.pilot.actingReport = () => [];
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: MV.audit, ranks: [MV.kits.archers.map((k, i) => MV.seqs.archers[i].list[0]?.name).filter(Boolean)], fps: FPS, ...o });
window.pilot.checkArchery = async () => MV.audit.map(S => ({ label: S.who, release: S.shot.release, flight: S.shot.flight.time, distance: S.shot.flight.from.distanceTo(S.shot.flight.to), problems: S.shot.flight.speed < AR.ARCHERY_LIMITS.speed[0] || S.shot.flight.speed > AR.ARCHERY_LIMITS.speed[1] ? [`the arrow flies at ${S.shot.flight.speed.toFixed(0)} m/s (a bow's arrow: ${AR.ARCHERY_LIMITS.speed.join('-')})`] : [] }));
// the battle's own check (army-rush-battle: cineArmyBattle.auditArmy), over the battle's clock
window.pilot.checkArmy = (o = {}) => AB.auditArmy(BATTLE, { from: 0, to: TM.end, ...o });
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted }); window.pilot.watch = WATCH;
/** Where a frame's draw calls go: the frame drawn once more with each group hidden in turn (scene and shadow maps, no lens or bloom). */
window.pilot.drawBreakdown = t => {
  window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
  const Rn = stage.renderer, info = Rn.info, auto = info.autoReset; info.autoReset = false;
  const count = () => { info.reset(); Rn.render(scene, stage.camera); return info.render.calls; };
  const all = count(), out = { t, all };
  const groups = { ...Object.fromEntries(Object.entries(CROWDS).map(([k, c]) => [k, c.meshes])), people: people.filter(a => a.visible), horses: horses.filter(h => h.visible), arrows: [ARROWS] };
  for (const [k, list] of Object.entries(groups)) { const was = list.map(o => o.visible); list.forEach(o => { o.visible = false; }); out[k] = all - count(); list.forEach((o, i) => { o.visible = was[i]; }); }
  let shadows = 0; scene.traverse(o => { if (o.isLight && o.castShadow && o.visible) shadows++; }); out.shadowLights = shadows;
  const casters = []; for (const f of groups.people) f.traverse(o => { if (o.isMesh && o.castShadow) { casters.push(o); o.castShadow = false; } });
  out.peopleShadows = all - count(); for (const o of casters) o.castShadow = true;
  info.autoReset = auto; return out;
};
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: people.filter(a => a.visible).length, fx: fx.draws() }; info.autoReset = auto; return r; };

// ------------------------------------------------------------------ the effects' check (cineMagicFx.auditMagicFx; film/scripts/check-film-magic.mjs)
/** Where every glowing arrow's point is in what it is said to be in, after the arrival (cineArchery.arrowSeat): the audit's arrow-not-in. */
function seatGlowArrows() {
  for (const [i, sh] of glowFx.shots.entries()) {
    const real = MV.seqs.shamans[i].list[0], hitF = Math.ceil(real.flight.hit * FPS - 1e-6) / FPS;
    if (FAULT === 'loose-arrow' && i === 0) { sh.seat = null; continue; }
    window.pilot.renderFrame(filmAt(hitF) + 2 * F); scene.updateMatrixWorld(true); const s = AR.arrowSeat(real); sh.seat = { depth: s.depth, inside: s.inside >= -.005 };
  }
}
/** The fire's colours on its first frames, as drawn: the brightest quarter of the pixels round the blast's place on the screen (frames 0-2 and 5-11). */
function fireColours(e) {
  const R0 = stage.renderer, cols = {}, at = v(...e.at).add(v(0, 1.4 * (e.size ?? 1), 0)), px = new Uint8Array(4 * 41 * 41);
  for (const f of [0, 1, 2, 5, 8, 11]) {
    window.pilot.renderFrame(filmAt(e.t) + f * F + 1e-4); const p = at.clone().project(stage.camera), W = R0.domElement.width, H = R0.domElement.height;
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) continue;
    const x = Math.round((p.x + 1) / 2 * W) - 20, y = Math.round((p.y + 1) / 2 * H) - 20, gl = R0.getContext();
    gl.readPixels(Math.max(0, x), Math.max(0, y), 41, 41, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const all = []; for (let k = 0; k < 41 * 41; k++) all.push([px[k * 4], px[k * 4 + 1], px[k * 4 + 2]]);
    all.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])); const top = all.slice(Math.floor(all.length * .75));
    cols[f] = [0, 1, 2].map(c => top.map(q => q[c]).sort((a, b) => a - b)[top.length >> 1]);
  }
  return cols;
}
/**
 * The effects' audit on this film (cineMagicFx.auditMagicFx). fault: one of the check's mutants, applied to the effects' data
 * for this call only and undone after it (no-source, grey-fire, redraw, no-throw, far-throw, loose-arrow), so all of them
 * can be proved in one page load (check-film-magic.mjs --mutants). The page's own ?fault= does the same for its whole life.
 */
window.pilot.checkMagic = async ({ frames = true, pixels = false, fault = null } = {}) => {
  seatGlowArrows();
  if (pixels) for (const e of [fireA, fireB]) e.colours = fireColours(e);
  const measured = [];
  if (frames) for (const s of window.pilot.shotList()) { const t = (s.at + s.end) / 2, c = window.pilot.frameCost(t); measured.push({ t: BT(t), kitDraws: c.fx, frameDraws: c.calls }); }
  // (the audit reads the shots on the effects' clock: the battle's)
  let shotsSeen = window.pilot.shotList().map((s, i) => ({ ...s, at: BT(s.at), end: BT(s.end), look: MV.shots[i] ? shots[i].look : null }));
  const saved = { ramp: fireA.ramp, colours: fireA.colours, redraws: fireA.redraws, throws: fireA.throws, seat: glowFx.shots[0].seat };
  if (fault === 'no-source') shotsSeen = shotsSeen.map(s => ({ ...s, look: { ...(s.look ?? {}), sources: [] } }));
  if (fault === 'grey-fire') { fireA.colours = null; fireA.ramp = [[0, [240, 149, 78]], [12, [240, 149, 78]], [40, [150, 96, 70]]]; }
  if (fault === 'redraw') fireA.redraws = 1;
  if (fault === 'no-throw') fireA.throws = [];
  if (fault === 'far-throw') fireA.throws = [...fireA.throws, { id: 'a man 7 m off', d: 7, kind: 'thrown' }];
  if (fault === 'loose-arrow') glowFx.shots[0].seat = null;
  try { return auditMagicFx({ effects: EFFECTS, shots: shotsSeen, frames: measured }); }
  finally { Object.assign(fireA, { ramp: saved.ramp, colours: saved.colours, redraws: saved.redraws, throws: saved.throws }); glowFx.shots[0].seat = saved.seat; }
};
window.pilot.magicReport = () => ({ effects: EFFECTS.map(e => ({ id: e.id, kind: e.kind, t: e.t ?? e.t0 ?? null, near: e.near?.length ?? null, throws: e.throws?.length ?? null })), budget: FX_BUDGET, lastLit: fx.lastLit });

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.SUGAR_CANE, B.LILY_PAD, B.BLUE_ORCHID, B.WATER, B.VINE].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], Pp = new T.Vector3(), Qq = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of people) {
      if (!shownIn(a)) continue;
      const lying = !!a.userData.gait?.lie || Math.abs(a.userData.gait?.fly ?? 0) > .5;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(Pp.clone())], ['chest', a.chest.getWorldPosition(Pp.clone())], ['head', a.head.getWorldPosition(Pp.clone()).add(Qq.set(0, .3, 0))], ['left foot', A.soleOf(a, 'L').add(Qq.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Qq.set(0, .06, 0))]];
      if (a.props.tip && !lying) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(Pp.set(0, a.props.tip.position.y * k, 0).clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
