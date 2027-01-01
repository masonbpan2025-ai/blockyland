import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SF from '../../../cineFigureSurface.js';
import * as SW from '../../../cineSwordFight.js';
import { route } from '../../../cineGait.js';
import { fire } from '../../../brokenSetsGemini4.js';
import { torchTip, torchTipAt, FLAME_SCALE } from './torchFlame.js';
import { impactCam, travelCam, frameFor } from '../../../cineCamera.js';
import * as CS from '../../../cineCrowdShots.js';
import * as M from '../../../cineMelee.js';
import * as IF from '../../../ironFigure.js';
import { modelCrowd } from '../../../cineCrowd.js';
import { bannerGroup } from './clip21/sets.js';
import { makeRoofs } from './clip30/roofs.js';
import { FOLK_P0, FOLK_LANE, folkKeys, folkCap } from './westmarchBattle/folk.js';
import { groundFallen } from '../../../skillTests/groundFallen.js';
import { cutPoses, cutAt } from '../../../skillTests/armyRushBattleJoust.js';
import { watchLayers } from '../../../../outfitLayers.js';
import { keepFaceSteps } from './faceSteps.js';
let FACED_ALL = null;
import * as E3 from '../cast.js';
import { buildClose } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { createKit as createYanKit, QI_BOARD } from './yanBattle/kit.js';
import { makeField, GYT, LIFT, SUN, LIGHT_PM } from './westmarchBattle/field.js';
import * as Kit from './westmarchBattle/kit.js';
import { createHorde } from './westmarchBattle/horde.js';
import ASIDE from './clip10/sidestep.json';
import { planHorde } from './westmarchBattle/crowd.js';
import { planPursuit } from './westmarchBattle/pursuit.js';
import { createBorsFights, WALL_PZ, WALL_X } from './westmarchBattle/bors.js';
import { E as E9 } from './clip09/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, OFF, S, T2 } from './clip10/timeline.js';
import { MIX, makeSound } from './clip10/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 10 (PLAN row 9, II.2 Qi's Shield-Wall, Breaking the Horde, re-told as the chase; B-12, 2026-12-19). It opens on clip 9's last frame: the families running east down the road out of the east gate, the Horde at their
// heels (their routes and the Horde's plan are clip 9's, continued: westmarchBattle/pursuit.js). Qi comes along the road: riders from the north (horse-archery and horse-riding tests), Bors's flourish and order (sword-fight S1),
// the wall of boards, Bors against three (fight-scenes Act II), Haldor's gallop, rear and the golden sword on the torch (horse-riding S5, horse-archery III, body-acting S12), the rout ridden down (crowd-shots S7), the last
// three at the lens, the families stopped (arm-acting G16) and Bors's hand (G17-G18). Every shot is marked (clip10/ANNOTATED_STORY.md, `Mark` column). The tests are not the Yan battle's: nothing here is a hammer-and-anvil scene.
const SITE = { xc: 85.3, zc: .3, turn: Math.PI };                    // the fight-scenes test's world laid on the road, turned 180 degrees: its +x is Westmarch's west (the Horde), its lens side +z the north
const F = await makeField({ site: SITE });
const { stage, scene, at, OX, OZ, mg, place, camW, groundY } = F;
const { PI, sin, cos, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const L = (x, y, z) => V(x + OX, y, z + OZ);                          // (a point of Westmarch's own coordinates in the world)
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const G0 = GYT + LIFT, EAST = -PI / 2, WEST = PI / 2, NORTH = 0, SOUTH = PI;
const hs = F.hs;
const toT = (x, z) => [SITE.xc - x, SITE.zc - z];                       // place -> the test's coordinates
const toP = (tx, tz) => [SITE.xc - tx, SITE.zc - tz];
const xz = ([x, z]) => { const [px, pz] = toP(x, z); return [px + OX, pz + OZ]; };
let NOW = 0;
const shotAt = t => CUT.findLast(s => t >= s.at - 1e-6)?.id;

// ================================================================== the people
const mk = (id, name) => K.makeFigure(id, { name });
const yan = createYanKit();
const raiderQ = async (k, name, hand, item, len) => { const f = await Kit.raider(k, name); await Kit.arm(f, hand, item, len); return f; };
const [tplAxe, tplTorch] = await Promise.all([mk('direRaider0', 'tplAxe'), mk('direRaider1', 'tplTorch')]); tplAxe.face = null; tplTorch.face = null;
const head = await Promise.all([0, 1, 2].map(k => raiderQ(10 + k, 'head' + k, 'L', 'iron_axe', 1.1)));
const [rA, rB] = await Promise.all([raiderQ(14, 'raiderA', 'R', 'stone_sword', 1.05), raiderQ(15, 'raiderB', 'R', 'stone_sword', 1.05)]);
Kit.board(rA, Kit.HORDE_BOARD); Kit.board(rB, Kit.HORDE_BOARD);
const torchman = await Kit.torchman(5, 'torchman');
const foes = await Promise.all([raiderQ(1, 'foe1', 'L', 'iron_axe', 1.1), raiderQ(2, 'foe2', 'L', 'iron_axe', 1.1), raiderQ(3, 'foe3', 'L', 'iron_axe', 1.1)]);   // (round 03: the cast raider's iron axe, swung)
const [tq, tr] = await Promise.all([Kit.guard(2, 'guard (copy)'), Kit.raider(4, 'raider (copy)')]);   // (the two copies the baked fights behind Bors are made of)
await Promise.all([Kit.arm(tq, 'R', 'iron_sword', 1.05), Kit.arm(tr, 'L', 'iron_axe', 1.1)]); Kit.board(tq, QI_BOARD);
const axe2 = await Promise.all([raiderQ(6, 'axe1', 'L', 'iron_axe', 1.1), raiderQ(7, 'axe2', 'L', 'iron_axe', 1.1)]);
const bors = Kit.emptyHands(await mk('bors', 'bors')); await Kit.arm(bors, 'R', 'iron_sword', 1.05); Kit.board(bors, QI_BOARD);
const bors2 = Kit.emptyHands(await mk('bors', 'bors2'));
const haldor = Kit.emptyHands(await mk('haldorArmour', 'haldor')); await Kit.arm(haldor, 'R', 'golden_sword', 1.15);
const swords = await Promise.all(Array.from({ length: 10 }, async (_, i) => { const f = await yan.qi('wall' + i, { template: false, seed: i }); await Kit.arm(f, 'R', 'iron_sword', 1.05); Kit.board(f, QI_BOARD); return f; }));
const riders = await Promise.all(Array.from({ length: 6 }, async (_, i) => { const f = await yan.qi('rider' + i, { rider: true, template: false, seed: i }); await Kit.arm(f, 'R', 'iron_sword', 1.05); return f; }));
const elder = await Kit.elderFig('elder');
const folk = await Promise.all([Kit.villager(0, 'man0'), Kit.villager(2, 'man1'), Kit.villager(1, 'mother'), Kit.villager(3, 'woman1'), Kit.villager(5, 'woman2'), Kit.villager(4, 'man2'), Kit.villager(6, 'man3')]);
const kids = await Promise.all([Kit.child(0, 'child0'), Kit.child(1, 'child1'), Kit.child(2, 'child2'), Kit.child(3, 'child3')]);
const [man0, man1, mother, woman1, woman2, man2, man3] = folk, [kidA, kidB, kidM, kidC] = kids;
// (round 04, the lead: her cap burned white under the sun and the bloom: the cap's own material, its white brought down to a linen and its shine taken off; no typed light)
{ const seen = new Set(); mother.head.traverse(o => { if (!o.isMesh) return; const ms = [o.material].flat().map(m => { if (!m?.color || seen.has(m)) return m; const c = m.color, lum = .3 * c.r + .59 * c.g + .11 * c.b; if (lum < .5) return m; const n = m.clone(); n.color.multiplyScalar(.66); n.roughness = 1; n.metalness = 0; n.emissive?.set?.(0x000000); seen.add(n); return n; }); o.material = Array.isArray(o.material) ? ms : ms[0]; }); }
for (const f of [bors, ...foes, ...axe2, tq, tr]) { SF.surfaceFigure?.(f, { skin: f.userData.skin }); IF.shoulderCaps?.(f); }
// the horses: Qi's in the game's gilded horse armour (the kit's), Haldor's taller
const COATS = ['chestnut', 'brown', 'white', 'black', 'gray', 'darkbrown'];
const horses = riders.map((_, i) => yan.horse({ name: 'horse' + i, coat: COATS[i], size: 1.42 }));
const haldorHorse = yan.horse({ name: 'haldorHorse', coat: 'creamy', size: 1.65 });
const SWT = swords.slice(0, 2), SWW = swords.slice(2);                  // (the first two stand in the test's world: their pairs; the other eight in the street's)
const FIGHT = [bors, ...foes, ...SWT, ...axe2];                          // (what stands in the test's world, mg)
const WORLD = [...head, rA, rB, torchman, ...SWW, ...riders, haldor, bors2, elder, ...folk, ...kids];
for (const f of WORLD) scene.add(f);
for (const h of [...horses, haldorHorse]) scene.add(h);
for (const f of FIGHT) mg.add(f);
const VILL = [elder, ...folk, ...kids];
const before0 = new Set(scene.children);
const crowds = { qi: M.crowdOf(scene, modelCrowd, tq, 2), raider: M.crowdOf(scene, modelCrowd, tr, 2) };
const crowdMeshes = scene.children.filter(o => !before0.has(o) && o.isInstancedMesh);
SF.floorMaterials(crowdMeshes); for (const m of crowdMeshes) { m.userData.surfaceArmy = true; m.castShadow = false; mg.add(m); }

// ================================================================== the director
const story = { id: 'broken-blocks-3-clip10', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Qi\u2019s Shield-Wall', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.torch + 1.2, duration: END, fps: FPS, lines: LINES, labels: [] };
const yanGround = stage.groundAt; stage.groundAt = () => GYT;
const D = await createDirector({ story, stage, cast: [...FIGHT, ...WORLD], audioDir: K.AUDIO_DIR });
stage.groundAt = yanGround;
for (const f of FIGHT) mg.add(f);
place(false);
const poseT = (fig, w, t, q) => { D.act(fig, w, t, q); groundFallen(fig, { ground: GYT }); };
const poseW = (fig, w, t, q) => { D.act(fig, w, t, q); };

// ---- Bors's fight, his flourish and the wall's two pairs, in the test's coordinates (bors.js). The raiders run in from the Horde's front rank, the wall's men from the files.
const RUNIN = { f1: toT(103.0, 6.0), f2: [-1, 7.5],
  s0: { from: toT(128, WALL_PZ[0]), t0: S.order - 1.1, t1: S.wall - 1.0 }, s1: { from: toT(128, WALL_PZ[9]), t0: S.order - 1.0, t1: S.wall - .95 },
  a0: { from: toT(87.6, -11.0), t0: S.order, t1: S.wall - 2.0 }, a1: { from: toT(87.6, 6.4), t0: S.order, t1: S.wall - 1.9 } };
const MV = createBorsFights({ bors, rl: foes[0], rr: foes[1], r5: foes[2], sw: SWT, ax: axe2, tq, tr, posePuppet: (fig, w, t, q = {}) => { IF.poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GYT, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); groundFallen(fig, { ground: GYT }); } }, { GY: GYT, pose: poseT, t0: T2, tOrder: S.order, tWall: S.wall - .8, runIn: RUNIN });
MV.end(S.safe - .05);
const back = MV.backdrop(crowds);
place(true);

// ================================================================== the families: clip 9's routes (the same marks, lanes and speeds), continued: they run on behind the wall and stop only once they are safe
const EASY = { footL: [-.085, .02, 0], footR: [.115, -.025, 0], hips: [-.03, 0, .012], lean: .02, twist: -.04, tilt: .03, headRoll: -.02, armR: [.07, .09], elbowR: .3, armL: [0, -.08], elbowL: .22 };
const EASY2 = { footL: [-.115, -.02, 0], footR: [.085, .025, 0], hips: [.03, 0, .012], lean: .02, twist: .04, tilt: -.03, headRoll: .02, armR: [0, .08], elbowR: .22, armL: [.07, -.09], elbowL: .3 };
const COWER = { footL: [-.1, .03, 0], footR: [.11, -.03, 0], hips: [0, -.03, .15], lean: .05, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
const SHAKEN = { footL: [-.09, .02, 0], footR: [.1, -.02, 0], hips: [0, -.01, .04], lean: .08, spine: .12, headPitch: -.22, shrugL: .05, shrugR: .05, armR: [.05, .06], elbowR: .35, armL: [.05, -.06], elbowL: .35 };
const living = (seed, base, o = {}) => A.idle(seed, { base, kinds: ['glance', 'shiftFoot'], period: 3.1, energy: .5, arms: .6, ...o });
const mix = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));
const PF = new Map(), IDLE = new Map();
const perf = fig => PF.get(fig) ?? (PF.set(fig, G.perform(fig)), PF.get(fig));
/** A person standing (or in a gesture) on a mark (place coordinates): `base(t)` the pose, his performance laid over it. */
function stand(fig, m, base, t, extra = null) {
  const r = A.resolve(fig, { x: m.x + OX, z: m.z + OZ, yaw: m.yaw, y: m.y ?? G0 }, typeof base === 'function' ? base(t) : base);
  let q = perf(fig).pose(t, r, r.q); if (extra) q = { ...q, ...extra(t) };
  fig.visible = true; poseW(fig, r, t, q); return r;
}
const idleOf = (fig, seed, base = EASY) => IDLE.get(fig) ?? (IDLE.set(fig, living(seed, base)), IDLE.get(fig));
const FOLK = { elder, mother, kidM, man0, man1, woman1, woman2, man2, man3, kidA, kidB, kidC };
const P0 = FOLK_P0;
const RT = {};
// (round 03: clip 9's own keys, from folk.js: the same cry (E9.BREAK), lanes, speeds; they slow when the wall is up and walk the last few metres: safe)
Object.keys(FOLK).forEach((name, i) => { const f = FOLK[name], K = folkKeys(name, { tFlee: E9.BREAK, yaw0: EAST + (hs(i, 6) - .5) * .9, xEnd: 150 }), [, v, , gz] = FOLK_LANE[name], tg = K[4][0];
  const tD = 13.0 + 1.2 * hs(i, 8), xD = 33 + v * (tD + OFF - tg);
  const keys = K.slice(0, 5).map(([t, x, z, o]) => [t - OFF, x + OX, z + OZ, ...(o ? [o] : [])]);
  keys.push([tD, xD + OX, gz + OZ], [tD + 2.6, xD + 4.2 + OX, gz + OZ], [tD + 12, xD + 4.2 + OX, gz + OZ, { yaw: EAST }]);
  RT[name] = route(keys, { leg: f }); });
const PRE = Object.fromEntries(Object.keys(FOLK).map((k, i) => [k, living(70 + i, SHAKEN, { energy: .45 })]));
const MEND = RT.mother(1e3), MKI = RT.kidM(1e3);                                  // (where the mother and her child stop)
let SAFEMODE = false;
function folkAt(name, t) {
  const fig = FOLK[name], g = RT[name](t), w = { ...g, y: G0 }, moving = (g.stride ?? 0) > .01;
  if (moving) { fig.visible = true; poseW(fig, w, t, { ...A.runStyle(w, { carry: 'pump' }), y: G0 }); return; }
  if (SAFEMODE && (name === 'mother' || name === 'kidM')) return;
  const k = Object.keys(FOLK).indexOf(name);
  stand(fig, { x: g.x - OX, z: g.z - OZ, yaw: g.yaw }, PRE[name], t, tt => ({ headYaw: (k % 2 ? -1 : 1) * (.3 + .55 * Math.max(0, Math.sin(tt * (.5 + .1 * k) + k * 1.7))), headPitch: -.05 + .06 * Math.sin(tt * 1.1 + k), lean: .05 + .02 * Math.sin(tt * 1.6 + k * 2) }));   // (they look back at the Horde, heave and tremble: round 03)
}
// arm-acting G16-G18 (round 03, the lead): she has stopped at last and crouches over her child: the child stands under her arms (her two hands on its shoulders, her head bent over it), Bors walks in, kneels
// at the reach of her shoulder, lays his hand on it (two pats) and she looks up to him; the family behind breathe, look back and are looked after
const mM = { x: MEND.x - OX, z: MEND.z - OZ, yaw: EAST }, mK = { x: mM.x + .05, z: mM.z + .8, yaw: -1.2 };   // (round 04: the child in front of her, between her hands, turned to the lens: his face and hers seen)
const noLook = g => { for (const f of g.body ?? []) if (f.v) { delete f.v.look; delete f.v.lookAmt; } return g; };   // (round 05: handOn's head look at the child's face is taken out: she bows by a set pitch and her eyes stay under the brim, seen)
const gMR = perf(mother).add(E.SAFE + .9, noLook(G.handOn(mother, { side: 'R', of: kidM, spotSide: 'R', hold: 520, pats: 0, lean: .1 }))), gML = perf(mother).add(E.SAFE + 1.05, noLook(G.handOn(mother, { side: 'L', of: kidM, spotSide: 'L', hold: 500, pats: 0, lean: .1 })));
const gK = perf(kidM).add(E.SAFE + 1.2, G.cower(kidM, { hold: 160, peek: 14 }));
const BM0 = t => mix(living(81, EASY2, { energy: .3 })(t), COWER, sm(E.SAFE + .35, E.SAFE + 1.15, t), mother);
const BM = t => A.addPose(BM0(t), { headPitch: -.2 * sm(E.SAFE + .5, E.SAFE + 1.3, t), headYaw: -.25 * sm(E.SAFE + .5, E.SAFE + 1.3, t) });   // (round 04: she bows to the child but her face is seen under the cap)
const BK = t => mix(mix(living(83, EASY, { energy: .3 })(t), COWER, sm(gK.start, gK.covered, t), kidM), SHAKEN, sm(gK.down, gK.end, t), kidM);
// Bors, in the street's coordinates, kneeling on the mother's north side, facing her, his right hand to her left shoulder at the length of his arm
const bMark = { x: mM.x + .3, z: mM.z - .8, yaw: SOUTH + .3 };
const gB = perf(bors2).add(E.HAND, G.handOn(bors2, { side: 'R', of: mother, spotSide: 'L', hold: 74, pats: 2, lean: .07 }));
{ const t0 = E.HAND; perf(mother).add(t0 + .1, G.pressed(mother, { side: 'L', at: [gB.on, gB.pat1, gB.pat2].map(s => (s - t0) * 30) })); }
const BMH = t => A.addPose(mix(BM(t), living(79, EASY2, { energy: .3 })(t), sm(gB.on + .5, gB.pat2 + .5, t), mother), { headPitch: .4 * sm(E.HAND + .5, E.HAND + 1.6, t), headYaw: .0 * sm(E.HAND + .5, E.HAND + 1.6, t) });   // (she lifts her head and looks up at Bors)
const PB2 = A.posesFor(bors2), T_KNEEL = E.HAND - .55;
const bWalk = route([[S.safe + 1.6, MEND.x + 8.8, MEND.z - 3.6, { yaw: WEST }], [T_KNEEL, bMark.x + OX, bMark.z + OZ, { yaw: bMark.yaw }], [60, bMark.x + OX, bMark.z + OZ, { yaw: bMark.yaw }]], { leg: bors2, accel: .3 });
const BB = t => A.addPose(mix(living(85, EASY, { energy: .3 })(t), PB2.kneelBeside, sm(T_KNEEL - .1, T_KNEEL + .9, t), bors2), { headPitch: .5 * sm(T_KNEEL, T_KNEEL + .9, t), headYaw: .55 * sm(T_KNEEL, T_KNEEL + .9, t) });   // (round 04: his face up and turned to the lens, not bowed)
function borsIn(t) {
  if (t < S.safe + 1.6) return;
  const g = bWalk(t), w = { ...g, y: G0 };
  if ((g.stride ?? 0) > .01) { bors2.visible = true; poseW(bors2, w, t, { ...A.runStyle(w, { carry: 'pump' }), y: G0 }); }
  else stand(bors2, bMark, BB, t);
}
function safeAt(t, id) {
  SAFEMODE = true;
  stand(mother, mM, id === 'hand' ? BMH : BM, t); stand(kidM, mK, id === 'hand' ? (t2 => mix(BK(t2), living(84, EASY, { energy: .3 })(t2), sm(E.HAND, E.HAND + 1.5, t2), kidM)) : BK, t);
  borsIn(t);
}

// ================================================================== the Horde: clip 9's chase continued (pursuit.js), and the full figures out of its men
const GATE_X = -39.5;
const MARKS = [0, 1, 2, 3, 4, 5].map(i => ({ x: -45.4 + 1.6 * (i % 3), z: i < 3 ? -1.85 : 2.85, lane: [.95, 1.45, 1.2][i % 3], delay: .05 * (i % 3) })).concat([{ x: -44.3, z: -6.8, v: 4.4, lane: 1.2, delay: 3.0 }]);
const base = planHorde({ tBurst: E9.BURST, closeAt: E9.CLOSE, hc: [6, .5], gate: [GATE_X - 1, .5], blocked: F.blockedAt, extras: MARKS, chase: { tFlee: E9.BREAK, tArr0: 48.0, tArr1: 58.0, xStreet: 29, xGate: 37.5, xEnd: 150, lane0: .5, laneW: 10, v0: 6.0, dv: .6, heels: true, lag: .9, cap: folkCap }, slotStep: .28, slotPair: .14 });   // (clip 9's own call, so the Horde is where clip 9 left it)
const RESERVE = [[86.6, -3.0, 1.6], [86.6, 5.2, 2.3], [86.3, -7.2, 1.6], [87.6, -11.0, 1.2], [87.6, 6.4, 1.2], [90.3, 13.0, 1.6], [84.5, 8.5, 2.3], [84.5, -9.0, 2.3]];   // (the last two: the baked pairs that fight at the Horde's front, bors.js)
const plan = planPursuit({ base, off: OFF, reserve: RESERVE, tBreak: E.BREAK, startles: [{ t: E.CUT, at: [87.4, -3.2], r: 10 }, { t: E.BOWL, at: [87.4, 4.6], r: 10 }, { t: S.order + .2, at: [90, 0], r: 40 }, { t: E.KNOCK, at: [90, 12], r: 9 }] });
const horde = createHorde({ aside: ASIDE, scene, OX, OZ, groundY: G0, tBurst: -10, closeAt: 10.5, end: END, axe: tplAxe, torch: tplTorch, plan, blocked: F.blockedAt, exprs: ['fierce', 'angry', 'shout', 'laugh'], brandish: .9, stir: true, stirTo: E.BREAK, watch: [{ t: E.CUT, at: [87.6, -3.2], r: 15 }, { t: E.BOWL, at: [87.6, 4.6], r: 15 }] });   // (round 04, the lead: each man answers the rider in his own way)
const lefty = fig => fig.props.weapon?.parent === fig.handL;
const runKeys = (fig, w, carry = 'weapon') => { const k = A.runStyle(w, { carry }); return lefty(fig) ? A.mirrorPose(k) : k; };
const FULL = horde.full.map(m => { const fig = head[m.extra - 100], K2 = m.keys.map(([t, x, z], i, a) => i === 0 ? [t, x + OX, z + OZ, { yaw: EAST }] : i === a.length - 1 ? [t, x + OX, z + OZ, { yaw: WEST }] : [t, x + OX, z + OZ]);
  return { m, fig, rt: route(K2, { leg: fig }), i: m.extra - 100 }; });
const HEADLOOK = (i, t) => (i === 0 ? sm(E.TURN, E.TURN + .5, t) : i === 1 ? sm(E.TURN + .35, E.TURN + .85, t) : sm(E.TURN + .7, E.TURN + 1.2, t)) * (1 - sm(S.horns + .6, S.horns + 1.4, t));
function headAt(t) {
  for (const { fig, rt, i } of FULL) { const g = rt(t), w = { ...g, y: G0 };
    if ((g.stride ?? 0) > .01) { fig.visible = true; poseW(fig, w, t, { ...runKeys(fig, w), headYaw: .95 * HEADLOOK(i, t), y: G0 }); }
    else stand(fig, { x: g.x - OX, z: g.z - OZ, yaw: g.yaw }, idleOf(fig, 51 + i, EASY), t, () => ({ headYaw: .5 * Math.sin(t * .9 + i) })); }
}

// ---- the two raiders of the front rank the riders reach, and the torch-bearer by the cauldron
const mark = (x, z, yaw = EAST) => ({ x, z, yaw });
const PA = A.posesFor(rA), PB = A.posesFor(rB);
const rAroute = route([[-1, 45.6 + OX, -4.4 + OZ, { yaw: EAST }], [7.2, 84.4 + OX, -3.2 + OZ], [8.1, 86.6 + OX, -3.0 + OZ, { yaw: EAST }], [60, 86.6 + OX, -3.0 + OZ, { yaw: EAST }]], { leg: rA });
const rBroute = route([[-1, 46.0 + OX, 4.6 + OZ, { yaw: EAST }], [7.4, 84.8 + OX, 4.6 + OZ], [8.3, 87.4 + OX, 4.5 + OZ, { yaw: EAST }], [60, 87.4 + OX, 4.5 + OZ, { yaw: EAST }]], { leg: rB });
let CAULD = [88.5 + OX, G0 + .95, 12.5 + OZ];

// ================================================================== Qi's riders (the horse-riding and horse-archery tests' mounts: cineRide) and Haldor's
const mounts = riders.map((r, i) => R.createMount(horses[i], r, q => { const { x, z, yaw, ...rest } = q; poseW(r, { x, z, yaw, phase: 0, stride: 0 }, NOW, rest); }));
const haldorMount = R.createMount(haldorHorse, haldor, q => { const { x, z, yaw, ...rest } = q; poseW(haldor, { x, z, yaw, phase: 0, stride: 0 }, NOW, rest); });
const VG = R.gaitSpeed('gallop', 1.42), VGH = R.gaitSpeed('gallop', 1.65);
const gy = () => G0;
/** A polyline (place coordinates) as ride keys, smoothed at its corners and timed so that the rider is at its vertex `ref` ([index, time]) on that time; keys every ~3.5 m. */
function polyKeys(pts, [ri, rt], v = VG, stop = false) {
  let P = pts; for (let it = 0; it < 2; it++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q.push(P.at(-1)); P = Q; }
  const dense = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.5)); for (let k = 1; k <= n; k++) dense.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  const s = [0]; for (let i = 1; i < dense.length; i++) s.push(s[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const ref = pts[ri]; let bi = 0, bd = 1e9; dense.forEach((p, i) => { const d = Math.hypot(p[0] - ref[0], p[1] - ref[1]); if (d < bd) { bd = d; bi = i; } });
  const out = dense.map((p, i) => [rt + (s[i] - s[bi]) / v, p[0] + OX, p[1] + OZ]);
  if (stop) { const a = out.at(-2), b = out.at(-1), d = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1, tl = b[0] + .95; out.push([tl, b[1] + (b[1] - a[1]) / d * 3.4, b[2] + (b[2] - a[2]) / d * 3.4, { stop: true }]); out.tStop = tl; }
  return out;
}
// the troop: out of the east along the north of the road, down the Horde's front at x 88.1 (their sword hand toward it), round the south end and away; rider A passes z -3 at the blade, B z 4.5 at the shoulder
const FRONT = [[236, -17.2], [132, -17.2], [112, -16.6], [99, -15.0], [91, -12.4], [88.1, -9.4], [88.1, 7.0], [90.6, 8.6], [95.5, 10.6], [103, 14.0], [112, 19.5], [124, 21.5], [236, 21.5]];
// the troop's times: each rider's position at z = -9.4 (the lane's top) is the ref; A's blade lands at z -3 at E.CUT, B's shoulder at z 4.5 at E.BOWL
const T_TOP_A = E.CUT - 6.4 / VG, T_TOP_B = E.BOWL - 13.9 / VG;
const TOPS = [T_TOP_A, T_TOP_B, 0, 0, 0, T_TOP_B + 1.2];
// the file (HORSE_ARCHERY II): riders 2, 3 and 4 ride in line with the cutter down the north of the road, one a horse-length-and-a-half apart, and peel off round the Horde's north corner as he turns in; the nearest is 6 m from his line
const FILE = [[236, -17.2], [132, -17.2], [112, -16.6], [99, -15.8], [93, -18.5], [82, -22], [62, -27], [30, -31], [0, -34]], T_FILE = T_TOP_A - 1.15, FILE_AT = [T_FILE - .55, T_FILE + .6, T_FILE + 1.2];
// at the break: four ride the rout down in the corridor between the fans (C-F), the others' horses (the same four) spawn again from the east
const BACK = [[[150, -20.0], [106, -20.0], [92, -18.5], [84, -13.0], [74, -9.5]], [[150, 27.0], [108, 27.0], [92, 24.0], [82, 15.0], [74, 7.5]], [[150, -13.8], [102, -13.8], [92, -12.2], [84, -5.5], [75, -3.5]], [[150, 31.0], [108, 31.0], [94, 30.0], [78, 26.0], [68, 21.0]]];
const RIDERS = riders.map((rid, i) => {
  const inFile = i >= 2 && i <= 4, tTop = inFile ? FILE_AT[i - 2] : TOPS[i];
  const front = inFile ? { path: R.ridePath(polyKeys(FILE, [3, tTop]), { groundAt: gy, horse: horses[i], phase: hs(i, 3), tempo: .96 + .08 * hs(i, 4) }), from: tTop - 6.5, to: tTop + 7.5 }
    : { path: R.ridePath(polyKeys(FRONT, [5, tTop]), { groundAt: gy, horse: horses[i], phase: hs(i, 3), tempo: .96 + .08 * hs(i, 4) }), from: tTop - 6.5, to: tTop + 12 };
  const paths = [front];
  if (i >= 2) { const tb = E.BREAK + 2.5 + .2 * (i - 2) + .25 * (i % 2); const pk = polyKeys(BACK[i - 2], [3, tb], VG, true); paths.push({ path: R.ridePath(pk, { groundAt: gy, horse: horses[i], phase: hs(i, 5), tempo: .97 + .06 * hs(i, 6), skids: [[pk.tStop - .95, pk.tStop]] }), from: tb - 6.2, to: END + 1 }); }
  const C = cutPoses(rid, [1, 0, 0]);
  return { name: 'rider' + i, rider: rid, horse: horses[i], mount: mounts[i], paths, carry: C.carry, C };
});
const rdA = RIDERS[0], rdB = RIDERS[1];
// Haldor: down the road from the east on the south side (z 14.6), the braking stop at x 91.5 beside the torch-bearer, the rear, then the cut
const HS = { x: 91.5, z: 15.4 }, tStop = S.rear + .35;
const haldorKeys = [[tStop - 4.6, HS.x + 14.85 + VGH * 2.6, HS.z], [tStop - 2.0, HS.x + 14.85, HS.z], [tStop - .75, HS.x + 2.7, HS.z], [tStop, HS.x, HS.z, { stop: true }], [tStop + 8, HS.x, HS.z]].map(([t, x, z, o], i) => i === 0 ? [t, x + OX, z + OZ] : [t, x + OX, z + OZ, o].filter(v => v !== undefined));
const haldorPath = R.ridePath(haldorKeys, { groundAt: gy, horse: haldorHorse, yaw0: WEST, phase: .35, skids: [[tStop - .8, tStop]], rears: [{ at: tStop + .1, up: 9, hold: 16, down: 7 }] });
const HAL_FROM = tStop - 4.6, HAL_TO = tStop + 7;
const haldorC = cutPoses(haldor, [1, 0, 0]);
/** Rider `r` on path `p` at t, posed (the blow's pose by `extra`): returns the blade's last tenth in the world. */
function rideAt(horse, mount, rider, path, t, extra) { NOW = t; const st = path.at(t); horse.pose(st); const q = mount.keys(st, { hands: 'left', path, extra: extra ?? {} }); mount.put(q); rider.updateMatrixWorld(true); return st; }
const tipOf = rider => rider.props.weapon.localToWorld(V(0, rider.props.tip.position.y * .9, 0));
// ---- the cut from the saddle (horse-riding Act VIII `cut5`): the blade's last tenth at the top of the man's head, found as the test finds it, the man put where it falls
let CUTSOLVE = null;
{ const rd = rdA, p = rd.paths[0].path, tc = E.CUT, st = p.at(tc);
  const headTop = (fig, m) => { const r = A.resolve(fig, { x: m.x + OX, z: m.z + OZ, yaw: EAST, y: G0 }, PA.shieldBrace); poseW(fig, r, tc, r.q); fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, .6, 0)); };
  let m = { x: 86.6, z: -3.0 }, out = [.94, -.45, .1], C = cutPoses(rd.rider, out, { lean: .2, twist: .3, tilt: -.5 });
  const want = headTop(rA, m).y - .05;
  for (let n = 0; n < 8; n++) { C = cutPoses(rd.rider, out, { lean: .2, twist: .3, tilt: -.5 }); rideAt(rd.horse, rd.mount, rd.rider, p, tc, C.hit); const tip = tipOf(rd.rider), err = tip.y - want; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
  rideAt(rd.horse, rd.mount, rd.rider, p, tc, C.hit); const tip = tipOf(rd.rider);
  for (let n = 0; n < 4; n++) { const h = headTop(rA, m); m = { x: m.x + (tip.x - OX - (h.x - OX)), z: m.z + (tip.z - OZ - (h.z - OZ)) }; }
  rd.C = C; rd.cut = cutAt(rd.rider, C, tc); CUTSOLVE = { tip: tip.toArray().map(v => +v.toFixed(2)), man: m, want: +want.toFixed(2), out };
  rAroute.mark = m; }
const AM = CUTSOLVE.man;
const fallA = A.collapse(rA, { at: E.CUT, kind: 'back', from: PA.shieldBrace, mark: { x: AM.x + OX, z: AM.z + OZ, yaw: EAST }, dir: [-1, .1], ground: G0 });
// ---- the bowl (horse-riding Act VIII `bowl8`): the shoulder of the next horse takes the man off his feet, west and the way the horse runs
const BX = 88.1 - (R.MODEL.barrelHalf * 1.42 + .27), BZ = 4.5;
const TB = (() => { const p = rdB.paths[0].path; let t = rdB.paths[0].from; while (t < rdB.paths[0].to && p.sample(t).z - OZ < BZ - .9 * R.paceOf(1.42)) t += 1 / FPS; return Math.round(t * FPS) / FPS; })();
const rb0 = A.resolve(rB, { x: BX + OX, z: BZ + OZ, yaw: EAST, y: G0 }, PB.shieldBrace);
const bowlB = SW.knockdown(rB, { at: TB, from: [BX + OX, BZ + OZ], dir: [-.6, .8], dist: 1.5, apex: .35, slide: .5, ground: G0, yaw: EAST, air: 10, from0: { x: rb0.x, z: rb0.z, yaw: rb0.yaw, y: G0, ...rb0.q } });
// ---- the golden sword on the torch (body-acting S12's cut on a held thing; dropPath's drop, aimed into the cauldron)
const PT = A.posesFor(torchman);
const torchUp = { ...PT.commandRaise, ...A.reach(torchman, PT.commandRaise, { side: 'R', toward: [.1, 1, .2], extend: 1, blade: 'arm' }) };
const torchDown = { ...PT.heroStand, ...A.reach(torchman, PT.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: 'arm' }) };
const torchLow = { ...PT.commandSlouch, ...A.reach(torchman, PT.commandSlouch, { side: 'R', toward: [.2, -1, .3], extend: .95, blade: 'arm' }) };
let TM = { x: 90.3, z: 13.0, yaw: SOUTH - .25 };
{ const tc = E.KNOCK, p = haldorPath; let out = [1, -.12, .3], C = cutPoses(haldor, out, { lean: .1, twist: .22, tilt: -.1 });
  const torchAt = () => { const r = A.resolve(torchman, { x: TM.x + OX, z: TM.z + OZ, yaw: TM.yaw, y: G0 }, torchUp); poseW(torchman, r, tc, r.q); torchman.updateMatrixWorld(true); return torchman.props.torch.localToWorld(V(0, .6, 0)); };
  let want = torchAt();
  for (let n = 0; n < 8; n++) { C = cutPoses(haldor, out, { lean: .1, twist: .22, tilt: -.1 }); rideAt(haldorHorse, haldorMount, haldor, p, tc, C.hit); const tip = tipOf(haldor), err = tip.y - want.y; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
  rideAt(haldorHorse, haldorMount, haldor, p, tc, C.hit); const tip = tipOf(haldor);
  for (let n = 0; n < 4; n++) { want = torchAt(); TM = { ...TM, x: TM.x + (tip.x - want.x), z: TM.z + (tip.z - want.z) }; }
  haldor.C = C; haldor.cut = cutAt(haldor, C, tc); haldor.solve = { tip: tip.toArray().map(v => +v.toFixed(2)), torch: torchAt().toArray().map(v => +v.toFixed(2)), TM, out }; }
const TORCH_ACT = A.act(torchman, { base: A.idle(21, { base: PT.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' }), beats: [
  { name: 'the torch up', at: 3.5, wind: torchLow, hit: torchUp, anticipation: 8, top: 2, strike: 3, hold: Math.round((E.KNOCK - 3.5) * 30) - 14, settle: 6, then: torchUp, show: false, give: .15 },
  { name: 'the torch knocked out of his hand', at: E.KNOCK - .02, wind: torchUp, hit: torchDown, anticipation: 0, top: 0, strike: 4, hold: 30, settle: 12, then: torchDown, show: false, give: .15 }] });
const torchTwin = torchman.props.torch.clone(); scene.add(torchTwin); torchTwin.visible = false;
const torchFire = (() => { const g = fire(scene, [0, 0, 0], { size: 1.0, light: 0 }); for (const ch of [...g.children]) if (ch.isLight) g.remove(ch); g.visible = false; g.scale.setScalar(FLAME_SCALE); return g; })();      // (2026-12-24: the flame's base sits ON the torch's own tip, torchFlame.js, not at a typed height)
torchTip(torchman.props.torch);
const FLY = (() => { torchman.updateMatrixWorld(true); const r = A.resolve(torchman, { x: TM.x + OX, z: TM.z + OZ, yaw: TM.yaw, y: G0 }, torchUp); poseW(torchman, r, E.KNOCK, r.q); torchman.updateMatrixWorld(true);
  return { p0: torchman.props.torch.getWorldPosition(V(0, 0, 0)), q0: torchman.props.torch.getWorldQuaternion(new T.Quaternion()), s0: torchman.props.torch.getWorldScale(V(0, 0, 0)) }; })();
const T_FALL = 13, T_LAND = E.KNOCK + T_FALL / FPS;                          // (round 03: A.dropPath, the torch out of the hand into the water: no lerp)
const TORCH_DROP = (() => { const dx = CAULD[0] - FLY.p0.x, dz = CAULD[2] - FLY.p0.z; return A.dropPath({ from: { pos: FLY.p0.clone(), quat: FLY.q0.clone() }, at: E.KNOCK, ground: CAULD[1] - .06, dir: [dx, dz], frames: T_FALL, far: Math.hypot(dx, dz) }); })();
function torchOn(t) {
  const held = t < E.KNOCK; torchman.props.torch.visible = held;
  if (held || t > T_LAND + .5) { torchTwin.visible = false; torchFire.visible = held && torchman.visible; if (torchFire.visible) { torchman.updateMatrixWorld(true); torchTipAt(torchman.props.torch, torchFire.position); torchFire.userData.update(t, 1); } return; }
  const r = TORCH_DROP(t); torchTwin.visible = t < T_LAND; if (r) { torchTwin.position.copy(r.pos); torchTwin.quaternion.copy(r.quat); } torchTwin.scale.copy(FLY.s0);
  torchFire.visible = t < T_LAND; if (torchFire.visible) { torchTwin.updateMatrixWorld(true); torchTipAt(torchTwin, torchFire.position); torchFire.userData.update(t, 1); }
}

// ================================================================== the wall: Qi's swordsmen in the street's coordinates (the first two are the test's, bors.js), boards up, facing the Horde (west)
// round 03 (the lead: BODY_ACTING S3's order and its staggered answer; HORSE_RIDING S12 `line5`): ten men 1.25 m apart (bors.js WALL_PZ: the two ends are the pairs), boards edge to edge. The eight come up the road at the order, in view, at
// their own pace and plant on the line one after another; the boards, low on the run, answer the word a beat apart from the left (S3), each man's own beat.
const WALLR = SWW.map((f, i) => { const z = WALL_PZ[i + 1], t0 = S.order - 1.3 + .08 * i + .05 * hs(i, 3), ta = S.wall - 1.0 + .05 * ((i * 5) % 8) / 2, xs = WALL_X + 17 + 1.2 * hs(i, 2);
  return { fig: f, z, rt: route([[t0 - .01, xs + OX, z + OZ, { yaw: WEST }], [ta, WALL_X + OX, z + OZ, { yaw: WEST }], [60, WALL_X + OX, z + OZ, { yaw: WEST }]], { leg: f, accel: .25 }), P: A.posesFor(f), i, tUp: S.wall + .1 + .16 * i + .06 * hs(i, 4), t0 }; });
// (round 04, the lead: the wall does not stand still: BODY_ACTING S3, each man on his own beat sets his weight against the board, pushes in, eases, shifts a foot and glances along the line)
const wallShift = (tt, i, tUp) => { const k0 = sm(tUp + .3, tUp + .9, tt), per = 1.5 + .9 * hs(i, 5), ph = ((tt + 3 * hs(i, 6)) % per) / per, push = ph < .55 ? Math.sin(PI * ph / .55) : 0, sh = Math.sin(tt * (1.3 + .4 * hs(i, 7)) + i * 2.1);
  return { lean: k0 * (.03 + .09 * push), spine: k0 * .03 * push, headPitch: -.05 * k0 * push, headYaw: k0 * .3 * Math.sin(tt * (.7 + .3 * hs(i, 8)) + i * 1.9), hips: [0, 0, k0 * .045 * sh], footL: [0, 0, k0 * .07 * Math.max(0, sh)], footR: [0, 0, k0 * .07 * Math.max(0, -sh)] }; };
let WALL_LP = null;
function wallAt(t) {
  for (const { fig, rt, P, i, tUp, t0 } of WALLR) { if (t < t0) continue; const g = rt(t), w = { ...g, y: G0 };
    if ((g.stride ?? 0) > .01) { fig.visible = true; poseW(fig, w, t, { ...A.runStyle(w, { carry: 'weapon' }), y: G0 }); }
    else { const live = idleOf(fig, 60 + i, P.shieldBrace); stand(fig, { x: g.x - OX, z: g.z - OZ, yaw: WEST }, tt => A.addPose(mix(P.heroStand, live(tt), sm(tUp, tUp + .35, tt), fig), wallShift(tt, i, tUp)), t); }
    if (WALL_LP && Math.hypot(g.x - WALL_LP.x, g.z - WALL_LP.z) < 3.4) fig.visible = false; }
}
// the Qi banner (a pole planted behind Haldor's stop: "Qi's banner stands here"), blue cloth and gold, the colours of the boards
const QIB = bannerGroup(0x2a62c4, 0xe4b838, 1.2); QIB.position.set(HS.x + 1.5 + OX, G0 + .96, HS.z - 3.6 + OZ); scene.add(QIB);

// ================================================================== the picture at t
function hideWorld() { QIB.visible = false; for (const f of WORLD) f.visible = false; for (const h of [...horses, haldorHorse]) h.visible = false; torchTwin.visible = false; torchFire.visible = false; horde.draw(0, false); horde.flames(0, false); }
function ridersAt(t, id) {
  for (const rd of RIDERS) for (const pp of rd.paths) { if (t < pp.from || t >= pp.to) continue; NOW = t;
    const st = pp.path.at(t); rd.horse.visible = rd.rider.visible = true; rd.horse.pose(st);
    const ex = rd === rdA && pp === rd.paths[0] ? rd.cut(t) : rd.carry; rd.mount.put(rd.mount.keys(st, { hands: 'left', path: pp.path, extra: ex })); }
  if (t >= HAL_FROM && t < HAL_TO) { NOW = t; const st = haldorPath.at(t); haldorHorse.visible = haldor.visible = true; haldorHorse.pose(st); haldorMount.put(haldorMount.keys(st, { hands: 'left', path: haldorPath, extra: t > E.KNOCK - .6 ? haldor.cut(t) : haldorC.carry })); }
}
function raidersAt(t) {
  { const g = rAroute(t), w = { ...g, y: G0 }, down = t >= E.CUT;
    if (down) { const q = fallA(t), { x, z, yaw, ...rest } = q, at0 = { x, z, yaw, phase: 0, stride: 0 }; rA.visible = true; poseW(rA, at0, t, rest); groundFallen(rA, { ground: G0 }); }
    else if ((g.stride ?? 0) > .01) { rA.visible = true; poseW(rA, w, t, { ...runKeys(rA, w), y: G0 }); }
    else stand(rA, { x: g.x - OX, z: g.z - OZ, yaw: EAST }, idleOf(rA, 33, PA.shieldBrace), t); }
  { const g = rBroute(t), w = { ...g, y: G0 };
    if (t >= TB) { const q = bowlB(t), { x, z, yaw, ...rest } = q, at0 = { x, z, yaw, phase: 0, stride: 0 }; rB.visible = true; poseW(rB, at0, t, rest); groundFallen(rB, { ground: G0 }); }
    else if ((g.stride ?? 0) > .01) { rB.visible = true; poseW(rB, w, t, { ...runKeys(rB, w), y: G0 }); }
    else stand(rB, { x: g.x - OX, z: g.z - OZ, yaw: EAST }, idleOf(rB, 34, PB.shieldBrace), t); }
}
function torchmanAt(t) {
  const tStart = 0, run = route([[-1, 46.0 + OX, 4.2 + OZ, { yaw: EAST }], [4.0, 62.5 + OX, 5.4 + OZ], [6.2, 84.0 + OX, 10.2 + OZ], [7.6, TM.x + OX, TM.z + OZ, { yaw: TM.yaw }], [E.KNOCK + .7, TM.x + OX, TM.z + OZ, { yaw: TM.yaw }], [E.KNOCK + 2.0, 90.0 + OX, 9.5 + OZ], [E.KNOCK + 5.0, 74 + OX, 5 + OZ, { yaw: WEST }]], { leg: torchman });
  return run; }
const torchRun = torchmanAt(0);
function torchmanPose(t) {
  const g = torchRun(t), w = { ...g, y: G0 };
  if ((g.stride ?? 0) > .01 && t < 7.6) { torchman.visible = true; poseW(torchman, w, t, { ...A.runStyle(w, { carry: 'weapon' }), y: G0 }); }
  else if (t < E.KNOCK + .7) stand(torchman, { x: g.x - OX, z: g.z - OZ, yaw: g.yaw }, TORCH_ACT, t);
  else { torchman.visible = true; poseW(torchman, w, t, { ...A.runStyle(w, { carry: 'pump' }), y: G0 }); }
}
const roofs = makeRoofs({ stage, scene, at, lamp: 10, size: 2.0 });   // (round 03, F-05: the roofs clip 9 set alight burn on)
const FIGHT_IDS = new Set(['comeOn', 'cut1', 'second', 'bash2', 'third', 'cut3', 'order']);
const directors = { battle: t => { NOW = t; const id = shotAt(t);
  hideWorld();
  WALL_LP = FIGHT_IDS.has(id) && id !== 'order' ? LENS[id](t, 0).pos : null;   // (the test's lenses go round the fight: a wall man the lens would stand in is not drawn)
  place(false);
  try { MV.direct(t); if (t >= S.comeOn - .5 && t < S.torch) back.draw(t); else back.hide(); settle(); } finally { place(true); }
  roofs.roofsAt(t, () => -99, true); QIB.visible = t >= S.charge - .2 && t < S.break;
  for (const name of Object.keys(FOLK)) { if (t < S.safe) folkAt(name, t); }
  if (t >= S.safe) { for (const name of Object.keys(FOLK)) folkAt(name, t); safeAt(t, id); }
  headAt(t); raidersAt(t); torchmanPose(t); torchOn(t); ridersAt(t, id); wallAt(t);
  horde.draw(t, true, id === 'torch' ? (x, z) => Math.hypot(x - (HS.x - 5.0), z - (HS.z + 4.9)) < 3.6 : null); horde.flames(t, true);
  if (t >= S.hand) { bors.visible = false; for (const f of FIGHT) f.visible = false; }
  applyFaces(t, FACES[id] ?? [], id === 'order' ? .5 : .55);
  keepFaceSteps(FACED_ALL ??= [...new Set([...Object.values(faceCast), ...FIGHT])]);   // (2026-12-24: the layers' watch can put a face's whites, pupils and mouth behind the skin: faceSteps.js; last in the frame)
} };
function settle() { for (const a of FIGHT) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }

// ================================================================== the lenses
const FIGHT_CAM = Object.fromEntries(MV.shots.map(s => [s.id, s]));
const testLens = cam => { const f = t => { place(false); let c; try { c = cam(t); } finally { place(true); } return camW(c); }; return f; };
const LENS = {};
for (const id of ['comeOn', 'cut1', 'second', 'bash2', 'third', 'cut3']) LENS[id] = testLens(FIGHT_CAM[id].cam);
LENS.order = testLens(MV.swingCam);
// (round 04, the lead: the test's `cut3` lens ended inside Bors, a board and then his back for 0.6 s: framed on him by frameFor, taken once at the cut, his run and his weapon and the man he cut in the picture)
let CUT3 = null;
const cut3Cam = () => { if (CUT3) return CUT3; const t0 = FIGHT_CAM.cut3.at + .45; place(false);
  try { MV.direct(t0); bors.updateMatrixWorld(true); foes[2].updateMatrixWorld(true); const c = frameFor(bors, { size: .55, height: 'waist', side: 'frontRight', fov: 44, weapon: 1, margin: .1, also: [headOf(foes[2])] }); CUT3 = { pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: 0 }; } finally { place(true); } return CUT3; };
LENS.cut3 = t => { const c = cut3Cam(), k = t - FIGHT_CAM.cut3.at; place(false); let o; try { o = few({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: 0 }, () => headOf(bors), 9); } finally { place(true); } return camW(o); };
const hw = (rd, i, t) => { const p = rd.paths[i].path.at(t); return V(p.x, G0, p.z); };
const motherAt = t => { const g = RT.mother(t); return V(g.x, G0 + 1.5, g.z); };
const HITS = [{ t: E.CUT, at: [88 + OX, G0 + 1.8, -3 + OZ], dir: [-1, 0, 0], weight: 3, felt: true, take: 'brace', kind: 'cut' }, { t: TB, at: [87.4 + OX, G0 + 1.2, 4.5 + OZ], dir: [-1, 0, .6], weight: 2, felt: true, take: 'brace', kind: 'bowl' }, { t: E.KNOCK, at: [90 + OX, G0 + 2.3, 13 + OZ], dir: [-1, 0, 0], weight: 2, felt: true, take: 'parry', kind: 'cut' }];
const headOf = f => { f.updateMatrixWorld(true); return f.head.getWorldPosition(V(0, 0, 0)); };
const few = (c, f, behind = 7) => CS.fewLens(c, typeof f === 'function' ? f() : f, { behind });
// run (travelCam): the lens ahead of the mother, a three-quarter front at 9 m, travelling with the families: they run at it, the Horde behind them, the burning roofs of Westmarch beyond
const RUN_CAM = travelCam(RT.mother, { side: 1, dist: .9, height: 1.6, ground: G0, lookUp: 1.25, ahead: 6.2, gain: -.1, aim: 1, fov: 40, from: S.run });
LENS.run = t => few(RUN_CAM(t), () => headOf(mother), 9);
// turn (CROWD_SHOTS S6 rushOne): one man close, low, at the lens's side, ahead of him: the head of the pursuit turns his head to the horns
const TURN_CAM = travelCam(t => FULL[0].rt(t), { side: -1, dist: 3.0, height: 1.2, ground: G0, lookUp: 1.55, ahead: .6, gain: .1, aim: 1, fov: 36, from: S.turn });
LENS.turn = t => few(TURN_CAM(t), () => headOf(head[0]), 6);
// horns (HORSE_ARCHERY II shot 8, the side-on gallop): the lens stands south of Qi's riders' line and pans with the file
LENS.horns = t => { const r = hw(rdA, 0, t), k = t - S.horns; return few({ pos: V(112 + OX - 1.0 * k, G0 + 1.5, -7.6 + OZ), look: V(r.x - 1.5, G0 + 1.9, r.z), fov: 44, roll: 0 }, () => V(r.x, G0 + 2.2, r.z), 14); };
// cut (HORSE_RIDING VIII cut5): from ahead and to the side, the rider comes at the lens and cuts the man at the Horde's front
const CUT_CAM = impactCam(t => { const k = t - S.cut, r = hw(rdA, 0, t); return { pos: L(95.4 - .15 * k, G0 + 1.7, -7.4 + .2 * k), look: V(lerp(L(87.4, 0, 0).x, r.x, .3), G0 + 1.5, (r.z + (-3.2 + OZ)) / 2), fov: 36, roll: 0 }; }, HITS);
LENS.cut = (t, k) => few(CUT_CAM(t, k), () => headOf(rA), 9);
// bowl (HORSE_RIDING VIII bowl8): low, beside the man the next horse's shoulder takes
const BOWL_CAM = impactCam(t => { const k = t - S.bowl; return { pos: L(92.4 - .12 * k, G0 + 1.4, -1.8 + .1 * k), look: L(87.8, G0 + 1.1, 4.2), fov: 40, roll: 0 }; }, HITS);
LENS.bowl = (t, k) => few(BOWL_CAM(t, k), () => headOf(rB), 9);
// wall (HORSE_RIDING S12 line5's lens: the line seen across, from the Horde's side at three-quarters: ten boards edge to edge), all of it in focus
LENS.wall = t => { const k = t - S.wall; return CS.deepLens({ pos: L(93.4 + .2 * k, G0 + 1.5, -9.6 + .25 * k), look: L(WALL_X, G0 + 1.3, .2), fov: 48, roll: 0 }, 16, 9); };
// charge (HORSE_RIDING S5 charge): the lens low, ahead of Haldor's horse and going before it
LENS.charge = t => { const s = haldorPath.at(t), k = t - S.charge; return few({ pos: V(HS.x + OX + 3.5 - 1.0 * k, G0 + .9, HS.z + OZ + 7.4), look: V(s.x - 1.2, G0 + 1.5, s.z), fov: 38, roll: 0 }, () => headOf(haldor), 9); };
// rear (HORSE_RIDING S5 rear, HORSE_ARCHERY III shot 16): low at the side, up at the horse that rears, Qi's banner standing behind it
LENS.rear = t => { const u = (t - S.rear) / 1.9; return few({ pos: V(HS.x + OX + 1.0, G0 + .55, HS.z + OZ + 7.6 - .3 * u), look: V(HS.x + OX - .2, G0 + 2.0 + .3 * u, HS.z + OZ - .5), fov: 44, roll: 0 }, () => headOf(haldor), 10); };
// torch (BODY_ACTING S12): from the front, Haldor's face turned to the lens on "RUN!", the golden blade, the torch, the cauldron; no impact kick on the light blow
LENS.torch = t => { const k = t - S.torch; return few({ pos: V(HS.x + OX - 5.0 + .1 * k, G0 + 1.7, HS.z + OZ + 4.9 - .15 * k), look: V(HS.x + OX - .9, G0 + 1.8, HS.z + OZ - 1.0), fov: 44, roll: 0 }, () => headOf(haldor), 9); };
// break (CROWD_SHOTS S7 chaseOver): over the rout from behind, travelling with it: the whole Horde runs west, the riders among it
const massAt0 = (() => { let tc = -1, cache = null; return t => { if (Math.abs(t - tc) > 1e-6) { let x = 0, z = 0, n = 0; for (const m of plan.men) { const s = plan.stateOf(m, t); if (s.x < 100) { x += s.x; z += s.z; n++; } } cache = { x: n ? x / n : 70, z: n ? z / n : .5, dir: [-1, 0] }; tc = t; } return { ...cache, x: cache.x + OX, z: cache.z + OZ }; }; })();
const massAt = t => ({ x: 73 - 3.2 * (t - S.break) + OX, z: .5 + OZ, dir: [-1, 0] });   // (the rout's middle: the men's mean runs off the frame at their speed; the lens follows a slower mark)
const BREAK_CAM = CS.overTheMass(massAt, { at: S.break, len: 3.6, back: [19, 16], up: [15, 12], side: [0, 0], ahead: [2, 0], lookY: [.6, .6], fov: 62, roll: [2, -1.5], ground: G0 });
LENS.break = t => CS.deepLens(BREAK_CAM(t), 16, 9);
// last (travelCam): three run straight at the lens down the road
const LAST_CAM = travelCam(t => FULL[1].rt(t), { side: 1, dist: .6, height: 1.25, ground: G0, lookUp: 1.4, ahead: 8.6, gain: -1.25, aim: 1, fov: 40, from: S.last });
LENS.last = t => few(LAST_CAM(t), () => headOf(head[1]), 6);
// (round 04, the lead: both faces seen: the lens low and to the south-east, FACIAL_ACTING's three-quarter: her face turned down to the child, his cheek to the lens)
LENS.safe = t => { const k = t - S.safe; return few({ pos: V(MEND.x + 2.5 - .1 * k, G0 + .6, MEND.z - 1.0 + .03 * k), look: V(MEND.x, G0 + 1.1, MEND.z + .3), fov: 34 - .4 * k, roll: 0 }, () => headOf(mother), 5); };
LENS.hand = t => { const k = t - S.hand; return few({ pos: V(MEND.x + 4.5 - .1 * k, G0 + 1.0, MEND.z + .9 + .04 * k), look: V(MEND.x, G0 + 1.05, MEND.z - .15), fov: 28, roll: 0 }, () => headOf(mother), 5); };

// ================================================================== faces
const faceCast = { bors, bors2, haldor, torchman, mother, kidM, elder, man0, man1, man2, man3, woman1, woman2, kidA, kidB, kidC, wall0: swords[0], wall1: swords[1], ...Object.fromEntries(swords.slice(2).map((f, i) => ['wall' + (i + 2), f])), rider2: riders[2], rider3: riders[3], rider4: riders[4], axe1: axe2[0], axe2: axe2[1], raiderA: rA, raiderB: rB, rider0: riders[0], rider1: riders[1], head0: head[0], head1: head[1], head2: head[2], foe1: foes[0], foe2: foes[1], foe3: foes[2] };
const beats = []; const B = o => beats.push(o);
const NE = () => L(90, 5.6, -14);
B({ t: 0, who: 'head0', emotion: 'fury', snap: true }); B({ t: 0, who: 'head1', emotion: 'fury', snap: true }); B({ t: 0, who: 'head2', emotion: 'fury', snap: true });
B({ t: E.TURN - .1, who: 'head0', emotion: 'alarm', amount: .9, look: NE, blink: false }); B({ t: E.TURN + .3, who: 'head1', emotion: 'alarm', amount: .8, look: NE }); B({ t: E.TURN + .65, who: 'head2', emotion: 'surprise', amount: .8, look: NE });
B({ t: E.BREAK + .2, who: 'head0', emotion: 'fear', amount: 1, look: null }); B({ t: E.BREAK + .2, who: 'head1', emotion: 'fear', amount: 1, look: null }); B({ t: E.BREAK + .2, who: 'head2', emotion: 'fear', amount: 1, look: null });
const SCREAM = { ...EMOTIONS.fear, browY: .72, browTilt: -22, mouthOpen: .95, mouthW: 2.0, smile: -.9, teeth: 1, stare: 2.2, blinks: .3, body: 1 };
const FEARS = { kidM: 'fear', kidA: 'alarm', kidB: 'grief', kidC: 'fear', man0: 'alarm', man1: 'fear', man2: 'fear', man3: 'surprise', woman1: 'fear', woman2: 'grief', elder: 'alarm' };
for (const [who, em] of Object.entries(FEARS)) B({ t: 0, who, emotion: em, amount: .9, snap: true });
B({ t: 0, who: 'mother', emotion: SCREAM, snap: true }); B({ t: S.turn + 1, who: 'mother', emotion: 'fear', amount: 1 });
for (const who of Object.keys(FEARS)) B({ t: E.SAFE - .2, who, emotion: 'grief', amount: .7 });
B({ t: E.SAFE, who: 'mother', emotion: 'grief', amount: 1 }); B({ t: E.HAND + .8, who: 'mother', emotion: 'grief', amount: .55 }); B({ t: E.HAND + 3.2, who: 'mother', emotion: 'calm', amount: .6 });
B({ t: E.HAND - .6, who: 'bors2', emotion: 'resolve', amount: .6, look: () => (NOW > E.HAND + 1.2 ? V(MEND.x + 2.6, G0 + .95, MEND.z + 1.2) : headOf(mother)) }); B({ t: E.HAND + .4, who: 'mother', emotion: 'grief', amount: .8, look: () => headOf(bors2).add(V(1.9, -.15, .6)) });   // (round 05: her look to Bors a little toward the lens, so her face stays 3/4 to it)
B({ t: E.ORDER + 2.4, who: 'bors', emotion: 'shout', amount: 1, look: () => motherAt(NOW) }); B({ t: E.ORDER + 4.1, who: 'bors', emotion: 'shout', amount: 1, look: () => L(80, 5.6, 0) }); B({ t: E.HAND + 1.5, who: 'bors2', emotion: 'grief', amount: .35 });
B({ t: 0, who: 'raiderA', emotion: 'fury', snap: true }); B({ t: E.CUT - .12, who: 'raiderA', emotion: 'alarm', amount: 1, blink: false }); B({ t: E.CUT, who: 'raiderA', emotion: 'pain', amount: 1 });
B({ t: 0, who: 'raiderB', emotion: 'fury', snap: true }); B({ t: TB - .35, who: 'raiderB', emotion: 'alarm', amount: 1, blink: false }); B({ t: TB, who: 'raiderB', emotion: 'surprise', amount: 1 });
B({ t: 0, who: 'rider0', emotion: 'fury', snap: true }); B({ t: E.CUT - .2, who: 'rider0', emotion: 'shout', blink: false }); B({ t: E.CUT + .3, who: 'rider0', emotion: 'resolve' });
B({ t: 0, who: 'rider1', emotion: 'fury', snap: true }); B({ t: TB - .5, who: 'rider1', emotion: 'shout', blink: false }); B({ t: TB + .4, who: 'rider1', emotion: 'resolve' });
for (let i = 2; i < 10; i++) { B({ t: 0, who: 'wall' + i, emotion: 'fury', snap: true }); B({ t: E.ORDER + .05 + .09 * i, who: 'wall' + i, emotion: 'shout', blink: false }); B({ t: E.ORDER + 1.6 + .1 * i, who: 'wall' + i, emotion: 'resolve' }); }
for (const r of [2, 3, 4]) { B({ t: 0, who: 'rider' + r, emotion: 'fury', snap: true }); B({ t: S.horns + .3 * r, who: 'rider' + r, emotion: 'shout', blink: false }); }
B({ t: S.last - .1, who: 'head0', emotion: SCREAM, snap: true }); B({ t: S.last - .1, who: 'head1', emotion: 'alarm', amount: 1, snap: true }); B({ t: S.last + .5, who: 'head2', emotion: 'fear', amount: 1 }); B({ t: S.last + 1.4, who: 'head1', emotion: 'fear', amount: 1 });
B({ t: 0, who: 'bors', emotion: 'resolve', snap: true }); B({ t: E.ORDER + .05, who: 'bors', emotion: 'shout', amount: 1, blink: false }); B({ t: E.ORDER + 7.2, who: 'bors', emotion: 'resolve' });
B({ t: 0, who: 'haldor', emotion: 'resolve', snap: true }); B({ t: E.WIN - .1, who: 'haldor', emotion: 'shout', amount: 1, blink: false }); B({ t: E.WIN + 5.3, who: 'haldor', emotion: 'fury', amount: .6 });
B({ t: 0, who: 'torchman', emotion: 'joy', amount: .9, snap: true }); B({ t: E.KNOCK - .2, who: 'torchman', emotion: 'alarm', amount: 1, blink: false }); B({ t: E.KNOCK + .05, who: 'torchman', emotion: 'pain', amount: 1 }); B({ t: E.HISS, who: 'torchman', emotion: 'fear', amount: 1 });
foes.forEach((f, i) => { B({ t: 0, who: f.name, emotion: 'fury', snap: true }); });
for (const c of MV.melee.contacts) { if (!faceCast[c.byFig.name] || !faceCast[c.toFig.name]) continue;
  B({ t: c.t - .12, who: c.byFig.name, emotion: 'shout', blink: false });
  B({ t: c.t, who: c.toFig.name, emotion: c.take === 'void' ? 'alarm' : c.take === 'brace' || c.take === 'parry' ? 'fury' : c.take === 'down' ? 'surprise' : 'pain', blink: false, ...(c.take === 'down' ? { look: null } : {}) });
  if (c.take !== 'down') B({ t: c.t + .55, who: c.byFig.name, emotion: c.byFig === bors ? 'resolve' : 'fury' }); else B({ t: c.t + .7, who: c.byFig.name, emotion: 'resolve' }, { t: c.t + .4, who: c.toFig.name, emotion: 'pain', look: null, blink: false });
}
beats.sort((a, b) => a.t - b.t);
const face = faceScript({ cast: faceCast, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { bors: 'resolve', haldor: 'resolve', mother: 'fear' }, beats,
  lines: [{ ...LINES[0], emotion: 'shout', amount: 1, after: 'resolve', look: () => (NOW > E.ORDER + 2.4 && NOW < E.ORDER + 4.1 ? motherAt(NOW) : L(80, 5.6, 0)) }, { ...LINES[1], emotion: 'shout', amount: 1, after: 'fury', look: () => V(HS.x + OX - 5.0, G0 + 1.7, HS.z + OZ + 4.9) }] });   // (round 03: Bors turns to the families on "Protect the families!"; Haldor's face is to the lens on "RUN!")
const FOLKS = Object.keys(FEARS).concat(['mother']);
const FACES = { run: FOLKS, turn: ['head0', 'head1', 'head2'], horns: ['rider0', 'rider2', 'rider3', 'rider4'], cut: ['raiderA', 'rider0'], bowl: ['raiderB', 'rider1'], order: ['bors', ...Array.from({ length: 8 }, (_, i) => 'wall' + (i + 2))], wall: ['bors', 'wall0', 'wall1', 'axe1', 'axe2', ...Array.from({ length: 8 }, (_, i) => 'wall' + (i + 2))], charge: ['haldor'], rear: ['haldor'], torch: ['haldor', 'torchman'], break: ['head0', 'head1', 'head2'], last: ['head0', 'head1', 'head2'], safe: FOLKS, hand: ['mother', 'kidM', 'bors2'],
  ...Object.fromEntries(['comeOn', 'cut1', 'second', 'bash2', 'third', 'cut3'].map(id => [id, ['bors', 'foe1', 'foe2', 'foe3']])) };
function applyFaces(t, names, share = .5) { const on = names.filter(n => faceCast[n]?.visible); for (const n of on) faceCast[n].updateMatrixWorld(true); if (on.length) face.apply(t, on, { headShare: share }); }

// ================================================================== effects, the light, the sound
const dust = A.createDust(scene, { color: 0xc9b48a, max: 220, life: .8 });
for (const e of MV.events) if (e.kind === 'land' || e.kind === 'skid') dust.burst({ ...e, at: xz(e.at) }, e.n);
for (const rd of RIDERS) for (const pp of rd.paths) for (const e of R.dustEvents(pp.path, { from: pp.from, to: pp.to, amount: .8 })) dust.burst(e, e.n);
for (const e of R.dustEvents(haldorPath, { from: HAL_FROM, to: HAL_TO })) dust.burst(e, e.n);
for (const e of [...(fallA.events ?? []), ...(bowlB.events ?? [])]) dust.burst({ n: 12, low: .3, back: .2, size: .5, ...e }, 12);
const physics = createBake({ duration: END, from: 0 });
const reset = t => { dust.update(t); };
const light = () => F.light(LIGHT_PM);
const SUBJ = { run: [mother, kidM], turn: [head[0]], cut: [rA, riders[0]], bowl: [rB], order: [bors], wall: [bors], charge: [haldor], rear: [haldor], torch: [torchman, haldor], break: [head[0]], last: [head[0], head[1], head[2]], safe: [mother, kidM], hand: [mother, bors2] };
const lookOf = id => { const s = FIGHT_CAM[id]; return { name: 'natural', time: 'day', sun: SUN, subject: s ? s.subject : (SUBJ[id] ?? null), ...(s || SUBJ[id] ? { side: 'face' } : {}), haze: { start: 8, reach: 420 }, air: { strength: .05 } }; };
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: (t, k) => LENS[sh.id](t, k), look: lookOf(sh.id) })));
compactCast([...FIGHT, ...WORLD], { rig, skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1010, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
// a probe (pure of the page's clock): the least clearance between the horses (three circles each) and every figure and Horde man, per pair, over [from, to]
function clash(from = 0, to = END, step = .1, near = 0) {
  const worst = new Map();
  for (let t = from; t <= to + 1e-6; t += step) {
    const hs_ = [], ps = [];
    for (const rd of RIDERS) for (const pp of rd.paths) if (t >= pp.from && t < pp.to) hs_.push([rd.name, pp.path.at(t)]);
    if (t >= HAL_FROM && t < HAL_TO) hs_.push(['haldor', haldorPath.at(t)]);
    const cs = hs_.flatMap(([n, s]) => [-.95, 0, .95].map(o => ({ n, x: s.x - Math.sin(s.yaw) * o, z: s.z - Math.cos(s.yaw) * o, r: .5 })));
    for (const name of Object.keys(FOLK)) { const g = RT[name](t); ps.push({ n: name, x: g.x, z: g.z, r: .32 }); }
    for (const { rt, i } of FULL) { const g = rt(t); ps.push({ n: 'head' + i, x: g.x, z: g.z, r: .32 }); }
    for (const { rt, fig, t0 } of WALLR) if (t >= t0) { const g = rt(t); ps.push({ n: fig.name, x: g.x, z: g.z, r: .4 }); }
    { const g = torchRun(t); ps.push({ n: 'torchman', x: g.x, z: g.z, r: .32 }); }
    ps.push({ n: 'rA', x: rAroute(t).x, z: rAroute(t).z, r: .32 }, { n: 'rB', x: rBroute(t).x, z: rBroute(t).z, r: .32 });
    for (const m of plan.men) { const s = plan.stateOf(m, t); ps.push({ n: 'dh' + m.id, x: s.x + OX, z: s.z + OZ, r: .3 }); }
    for (const c of cs) for (const p of ps) { const d = Math.hypot(c.x - p.x, c.z - p.z) - c.r - p.r; if (d < near) { const key = c.n + ' / ' + (p.n.startsWith('dh') ? 'Horde' : p.n), w = worst.get(key); if (!w || d < w.d) worst.set(key, { d: +d.toFixed(2), t: +t.toFixed(2) }); } }
    for (let i = 0; i < hs_.length; i++) for (let j = i + 1; j < hs_.length; j++) { const a = hs_[i][1], b = hs_[j][1], d = Math.hypot(a.x - b.x, a.z - b.z) - 1.9; if (d < near) { const key = hs_[i][0] + ' / ' + hs_[j][0], w = worst.get(key); if (!w || d < w.d) worst.set(key, { d: +d.toFixed(2), t: +t.toFixed(2) }); } }
  }
  return [...worst.entries()].sort((a, b) => a[1].d - b[1].d).slice(0, 14).map(([k, v]) => k + ' ' + v.d + ' m at ' + v.t);
}
Object.assign(window.pilot, { cast: [...FIGHT, ...WORLD], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E, TB }, shotsList: CUT, debug: { bors2, mother, kidM, headOf, clash, LENS, L, D, mg, stage, F, MV, horde, plan, FULL, RT, RIDERS, haldorPath, CUTSOLVE, haldorSolve: haldor.solve, TM, AM, THREE: T, place } });
window.pilot.horde = () => ({ men: horde.count, units: horde.units.length });
