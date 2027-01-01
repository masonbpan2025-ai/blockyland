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
import * as SW from '../../../cineSwordFight.js';
import * as M from '../../../cineMelee.js';
import * as R from '../../../cineRide.js';
import * as IF from '../../../ironFigure.js';
import * as SF from '../../../cineFigureSurface.js';
import { route } from '../../../cineGait.js';
import { fire } from '../../../brokenSetsGemini4.js';
import { torchTip, torchTipAt, FLAME_SCALE } from './torchFlame.js';
import { impactCam, frameFor, travelCam } from '../../../cineCamera.js';
import * as CS from '../../../cineCrowdShots.js';
import { modelCrowd } from '../../../cineCrowd.js';
import { createTerrainScars } from '../../../cineBattleFx.js';
import { groundFallen } from '../../../skillTests/groundFallen.js';
import { watchLayers } from '../../../../outfitLayers.js';
import { keepFaceSteps } from './faceSteps.js';
let FACED_ALL = null;
import * as E3 from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeRoofs } from './clip30/roofs.js';
import { makeField, GYT, LIFT, SUN, LIGHT_PM, LIGHT_SMOKE, GATE_X, GATE_Z0, GATE_Z1 } from './westmarchBattle/field.js';
import * as Kit from './westmarchBattle/kit.js';
import { createWestmarchFights } from './westmarchBattle/fights.js';
import { createHorde } from './westmarchBattle/horde.js';
import ASIDE from './clip09/sidestep.json';
import { FOLK_P0, folkKeys, folkCap } from './westmarchBattle/folk.js';
import { auditHorde } from './westmarchBattle/crowd.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, T0 } from './clip09/timeline.js';
import { MIX, makeSound } from './clip09/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 9 (PLAN row 8, II.1 The Peaceful Village Shattered; B-10, 2026-12-18, the full order), re-made on the tests: the fight-scenes test's Act I and Act III for the three gate guards
// (westmarchBattle/fights.js: the guards fall), the army engine's Dire Horde of 330 for the Horde (westmarchBattle/horde.js), episode 1's ram and the burning roofs (clip30/roofs.js),
// arm-acting G16 (the cower) and G19 (the prayer). The fights are the test's own world in one Group laid in the gate yard turned -90 degrees (westmarchBattle/field.js); the village is
// Westmarch as episode 3's sets.js builds it, the west quarter cleared. Every shot is marked (clip09/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField({ cauldron: false });
const { stage, scene, at, OX, OZ, mg, place, camW, groundY, ram, gate } = F;
const { PI, sin, cos, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const L = (x, y, z) => V(x + OX, y, z + OZ);                   // (a point of Westmarch's own coordinates in the world)
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const G0 = GYT + LIFT, EAST = -PI / 2, WEST = PI / 2, NORTH = 0, SOUTH = PI;   // (a figure's yaw: its forward is (-sin yaw, -cos yaw))
const hs = F.hs;

// ================================================================== the people
const mk = (id, name) => K.makeFigure(id, { name });
const [qc, qs, tq, rl, rs, ra, tr] = await Promise.all([Kit.guard(0, 'captain'), Kit.guard(1, 'swordsman'), Kit.guard(2, 'guard (copy)'), Kit.raider(1, 'lefty'), Kit.raider(2, 'shieldman'), Kit.raider(3, 'axeman'), Kit.raider(4, 'raider (copy)')]);
const FIGHT = [qc, qs, rl, rs, ra], PUPPETS = [tq, tr];
await Promise.all([Kit.arm(qc, 'R', 'iron_sword', 1.05), Kit.arm(qs, 'R', 'iron_sword', 1.05), Kit.arm(rl, 'L', 'stone_sword', 1.05), Kit.arm(ra, 'L', 'iron_axe', 1.1), Kit.arm(rs, 'R', 'stone_sword', 1.05),
  Kit.arm(tq, 'R', 'iron_sword', 1.05), Kit.arm(tr, 'L', 'iron_axe', 1.1)]);
Kit.board(qc, Kit.GUARD_BOARD); Kit.board(tq, Kit.GUARD_BOARD); Kit.board(rs, Kit.HORDE_BOARD);
for (const f of [...FIGHT, ...PUPPETS]) { SF.surfaceFigure?.(f, { skin: f.userData.skin }); IF.shoulderCaps?.(f); }   // (round 04, Gemini F-01: the shoulder caps on every fighter; the puppets' surface as the fighters')
const leader = await Kit.made('direRaider0', () => E3.direRaider(E3.HORDE_LEADER), 'leader'); Kit.emptyHands(leader); leader.baseScale = 1.12; leader.scale.setScalar(1.12);
await Kit.arm(leader, 'R', 'iron_axe', 1.0);
const crew = await Promise.all([0, 1, 2, 3, 4, 5].map(k => Kit.raider(5 + k, 'crew' + k)));
const torchman = await Kit.torchman(3, 'torchman');
const tplAxe = await mk('direRaider0', 'tplAxe'), tplTorch = await mk('direRaider1', 'tplTorch'); tplAxe.face = null; tplTorch.face = null;
const elder = await Kit.elderFig('elder');
const folk = await Promise.all([Kit.villager(0, 'man0'), Kit.villager(2, 'man1'), Kit.villager(1, 'mother'), Kit.villager(3, 'woman1'), Kit.villager(5, 'woman2'), Kit.villager(4, 'man2'), Kit.villager(6, 'man3')]);
const kids = await Promise.all([Kit.child(0, 'child0'), Kit.child(1, 'child1'), Kit.child(2, 'child2'), Kit.child(3, 'child3')]);
const [man0, man1, mother, woman1, woman2, man2, man3] = folk, [kidA, kidB, kidM, kidC] = kids;
const pig = R.createRideBeast({ kind: 'pig', name: 'pig', size: 1, saddle: false }); scene.add(pig);
const VILL = [elder, ...folk, ...kids, torchman, leader, ...crew];
for (const f of VILL) scene.add(f);

// ================================================================== the fights: the test's crowds (the two copies' bake), made while the templates stand in the rest pose, then the fights
const before = new Set(scene.children);
const crowds = { qi: M.crowdOf(scene, modelCrowd, tq, 2), raider: M.crowdOf(scene, modelCrowd, tr, 2) };
const crowdMeshes = scene.children.filter(o => !before.has(o) && o.isInstancedMesh);
SF.floorMaterials(crowdMeshes); for (const m of crowdMeshes) { m.userData.surfaceArmy = true; m.castShadow = false; mg.add(m); }
for (const f of FIGHT) mg.add(f);

// ================================================================== the director (the test's ground for the fighters; every figure of the village is given its own y)
const story = { id: 'broken-blocks-3-clip09', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Peaceful Village Shattered', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.ram + 4.4, duration: END, fps: FPS, lines: LINES, labels: [] };
const yanGround = stage.groundAt; stage.groundAt = () => GYT;
const D = await createDirector({ story, stage, cast: [...FIGHT, ...VILL], audioDir: K.AUDIO_DIR });
stage.groundAt = yanGround;
for (const f of FIGHT) mg.add(f);
place(false);
const pose = (fig, w, t, q) => { D.act(fig, w, t, q); groundFallen(fig, { ground: GYT }); };
const MV = createWestmarchFights({ qc, qs, rl, rs, ra, tq, tr }, { GY: GYT, pose, posePuppet: (fig, w, t, q = {}) => { IF.poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GYT, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); groundFallen(fig, { ground: GYT }); }, t0: T0 });
const back = MV.backdrop(crowds), TM = MV.times;
place(true);

// ================================================================== what breaks and what flies (the captain's board splits under the axe)
const breakables = [];
{ place(false); MV.poseAll(TM.T_SPLIT - 1 / FPS); qc.props.shield.visible = true; qc.updateMatrixWorld(true);
  const c = qc.props.shield.getWorldPosition(V(0, 0, 0)), from = ra.position, dir = [c.x - from.x, c.z - from.z];
  breakables.push(M.createBreakable(mg, { name: 'captain\'s board', pieces: M.splitBoardPieces(qc.props.shield, {}), breakAt: TM.T_SPLIT, hidden: true, radius: 9, hit: c.toArray(), dir, energy: .32, ground: GYT, seed: 3 })); place(true); }

// ================================================================== the Horde of 330, the ram, the gate
const gateStand = i => [-45.4 + 1.6 * (i % 3), i < 3 ? GATE_Z0 + 2.5 - 2.35 : GATE_Z0 + 2.5 + 2.35];
const LEADER_AT = { x: -44.3, z: -6.8, yaw: EAST };
const HC = [6, .5];                                                  // (the huddle's ground: the ring closes round it; the families run to it)
const MARKS = [...crew.map((c, i) => ({ x: gateStand(i)[0], z: gateStand(i)[1], lane: [.95, 1.45, 1.2][i % 3], delay: .05 * (i % 3) })), { x: LEADER_AT.x, z: LEADER_AT.z, v: 4.4, lane: 1.2, delay: 3.0 }];
// (round 02, B-11: every man's route is laid out from the set's footprints: westmarchBattle/crowd.js; the crew and the leader are men of the same stream, full figures)
const horde = createHorde({ aside: ASIDE, scene, OX, OZ, groundY: G0, tBurst: E.BURST, closeAt: E.CLOSE, end: END, axe: tplAxe, torch: tplTorch, gate: [GATE_X - 1, .5], hc: HC, blocked: F.blockedAt, order: E.LEADER_DOWN, extras: MARKS, chase: { tFlee: E.BREAK, tArr0: 48.0, tArr1: 58.0, xStreet: 29, xGate: 37.5, xEnd: 150, lane0: .5, laneW: 10, v0: 6.0, dv: .6, heels: true, lag: .9, cap: folkCap },
  slots: { slotStep: .28, slotPair: .14 }, brandish: .9, stir: true, stirTo: E.BREAK, exprs: ['fierce', 'angry', 'shout', 'laugh'] });   // (round 04, F1/F2: the pursuers start .2-.8 s after the break, run faster than the families and never through one; the gateway slots .28 s apart)
const RAM_X = -43.85, TIP = RAM_X + 3.425;
const trunkDz = t => { // the trunk drawn back 1.35 m over .95 s before each blow, driven .22 s, held .12 s, run back
  let dz = .35; for (const b of E.BLOWS) { const k = t - b; if (k > -1.15 && k < 1.2) dz = k < -.2 ? lerp(.35, 1.35, sm(-1.15, -.2, k)) : k < .02 ? lerp(1.35, -.7, sm(-.2, .02, k) ** 1.4) : k < .14 ? -.7 : lerp(-.7, .35, sm(.14, 1.1, k)); }
  return dz; };
const ramAt = t => { ram.trunk.position.z = trunkDz(t); ram.frame.visible = true;
  const b = E.BLOWS.findLast(x => t >= x - .01), burst = t >= E.BURST - .01;
  const wob = b !== undefined && !burst ? .035 * Math.exp(-(t - b) * 6) * cos((t - b) * 38) : 0, open = burst ? 1 - Math.exp(-(t - E.BURST) * 7.5) * cos((t - E.BURST) * 6) : 0;
  gate.set(clamp(open, 0, 1.04), wob); };
// the ram's impacts: shake the lens, on the same bus as the fights' blows
const RAM_HITS = E.BLOWS.map((t, i) => ({ t, at: [GATE_X + OX - .6, G0 + 1.8, .5 + OZ], dir: [1, 0, 0], weight: i === 2 ? 4 : 3, felt: true, take: 'brace', kind: 'ram' }));
// ================================================================== the village's people: poses and the gestures of the arm-acting test (G16 cower, G19 pray)
const EASY = { footL: [-.085, .02, 0], footR: [.115, -.025, 0], hips: [-.03, 0, .012], lean: .02, twist: -.04, tilt: .03, headRoll: -.02, armR: [.07, .09], elbowR: .3, armL: [0, -.08], elbowL: .22 };
const EASY2 = { footL: [-.115, -.02, 0], footR: [.085, .025, 0], hips: [.03, 0, .012], lean: .02, twist: .04, tilt: -.03, headRoll: .02, armR: [0, .08], elbowR: .22, armL: [.07, -.09], elbowL: .3 };
const COWER = { footL: [-.1, .03, 0], footR: [.11, -.03, 0], hips: [0, -.03, .15], lean: .05, armR: [.05, .08], elbowR: .3, armL: [.05, -.08], elbowL: .3 };
const SHAKEN = { footL: [-.09, .02, 0], footR: [.1, -.02, 0], hips: [0, -.01, .04], lean: .08, spine: .12, headPitch: -.22, shrugL: .05, shrugR: .05, armR: [.05, .06], elbowR: .35, armL: [.05, -.06], elbowL: .35 };
const living = (seed, base, o = {}) => A.idle(seed, { base, kinds: ['glance', 'shiftFoot'], period: 3.1, energy: .5, arms: .6, ...o });
const mix = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));
const PF = new Map(), IDLE = new Map(), MARK = new Map();
const perf = fig => PF.get(fig) ?? (PF.set(fig, G.perform(fig)), PF.get(fig));
/** A person standing (or in a gesture) on a mark: `base(t)` the pose, his performance laid over it. */
function stand(fig, m, base, t, extra = null) {
  const r = A.resolve(fig, { x: m.x + OX, z: m.z + OZ, yaw: m.yaw, y: m.y ?? G0 }, typeof base === 'function' ? base(t) : base);
  let q = perf(fig).pose(t, r, r.q); if (extra) q = { ...q, ...extra(t) };
  fig.visible = true; D.act(fig, r, t, q); return r;
}
const idleOf = (fig, seed, base = EASY) => IDLE.get(fig) ?? (IDLE.set(fig, living(seed, base)), IDLE.get(fig));
// ---- the families (round 03, B-12): they stand in the square looking east at the burning granary; on the mother's cry (E.BREAK) they RUN, east along the main street toward the east gate, and keep
// running to the clip's last frame: no ring stops them, no huddle (the story: the Horde is at their heels; clip 10 opens on the same run). Each runs from his own mark, in his own lane of the
// street (a lane .8 m wide, so nobody passes through another), at his own speed, on his own beat; the Horde runs after them (crowd.js `chase`).
const FOLK = { elder, mother, kidM, man0, man1, woman1, woman2, man2, man3, kidA, kidB, kidC };
const P0 = FOLK_P0, RUNT = {}, RT = {};
const WHO = A.groupRun(12, 41), NAMES = Object.keys(FOLK);
Object.keys(FOLK).forEach((name, i) => { const f = FOLK[name], yaw0 = EAST + (hs(i, 6) - .5) * .9;
  const K = folkKeys(name, { tFlee: E.BREAK, yaw0, xEnd: 150 }); RUNT[name] = K[1][0];
  RT[name] = route(K.map(([t, x, z, o]) => o ? [t, x + OX, z + OZ, o] : [t, x + OX, z + OZ]), { leg: f }); });
// (round 04, F2: the families look back at the Horde at their heels: one look over the shoulder each on his own beat, a second for some; CROWD_SHOTS S8's glance laid over the run)
const glance = (t, at, len = .45) => sm(at, at + .17, t) * (1 - sm(at + len, at + len + .2, t));
const LOOKS = Object.fromEntries(NAMES.map((n, i) => [n, [E.BREAK + .5 + 1.6 * hs(i, 31), E.BREAK + 3.0 + 2.2 * hs(i, 32)].map(x => x), ]));
const lookBack = (name, t) => { const i = NAMES.indexOf(name), s = i % 2 ? -1 : 1, [a, b] = LOOKS[name], g = Math.max(glance(t, a), i % 3 ? 0 : glance(t, b, .6)); return { headYaw: .95 * s * g, twist: .22 * s * g }; };
const PRE = Object.fromEntries(Object.keys(FOLK).map((k, i) => [k, living(70 + i, SHAKEN, { energy: .35 })]));
/** One of the families at t: standing and shaken before the cry, then running (route + runStyle: feet planted) east, to the clip's end. */
function folkAt(name, t) {
  const fig = FOLK[name], g = RT[name](t), w = { ...g, y: G0 }, moving = (g.stride ?? 0) > .01;
  if (moving) { const rs = A.runStyle(w, { carry: 'pump', who: WHO[NAMES.indexOf(name)] }), lb = lookBack(name, t);
    fig.visible = true; D.act(fig, w, t, { ...rs, ...lb, twist: (rs.twist ?? 0) + lb.twist, headYaw: (rs.headYaw ?? 0) + lb.headYaw, y: G0 }); return; }
  stand(fig, { x: g.x - OX, z: g.z - OZ, yaw: g.yaw }, PRE[name], t);
}
// ---- the host's full figures (the ram's crew, the leader): men of the same stream as the copies (crowd.js `extras`), on `route` from the plan's keys
const FULLS = horde.full.map(m => { const fig = m.extra < crew.length ? crew[m.extra] : leader, first = m.extra < crew.length ? (m.extra < 3 ? SOUTH : NORTH) : EAST;
  const K = m.keys.map(([t, x, z], i, a) => i === 0 ? [t, x + OX, z + OZ, { yaw: first }] : i === a.length - 1 ? [t, x + OX, z + OZ, { yaw: m.faceIn }] : [t, x + OX, z + OZ]);
  return { m, fig, rt: route(K, { leg: fig }), i: m.extra }; });
function fullAt(t) {
  for (const { m, fig, rt, i } of FULLS) { const g = rt(t), w = { ...g, y: G0 }, lead = m.extra >= crew.length;
    if ((g.stride ?? 0) > .01) { fig.visible = true; D.act(fig, w, t, { ...A.runStyle(w, { carry: lead ? 'weapon' : 'pump' }), y: G0 }); continue; }
    const base = lead ? (t < E.BURST + 3 ? orderPose : idleOf(fig, 51, EASY)) : (t < E.BURST + .2 ? crewActs[i] : idleOf(fig, 41 + i, i % 2 ? EASY2 : EASY));
    stand(fig, { x: g.x - OX, z: g.z - OZ, yaw: g.yaw }, base, t); }
}

// the children and the pig: the chase down the lane (Westmarch's x east, the lane z .5)
const CH = [[kidA, -36.5, 1.1, 4.9], [kidB, -37.8, -.4, 5.0]];
const chaseRoute = Object.fromEntries(CH.map(([f, x0, z, v]) => [f.name, route([[-2, x0 - 2 * v + OX, z + OZ], [7, x0 + 7 * v + OX, z + OZ]], { leg: kidA })]));
const PIG_V = 5.0, pigPath = R.ridePath([[-1, -34 + OX - PIG_V, -.3 + OZ], [6, -34 + OX + PIG_V * 6, -.3 + OZ]], { horse: pig, groundAt: () => G0, yaw0: EAST, phase: .2 });
// the ram's crew and the leader (they stand; the crew lean to the ram's blows)
const crewLean = t => { let l = 0; for (const b of E.BLOWS) { const k = t - b; l += k > -1.15 && k < 1.2 ? (k < -.2 ? -.1 * sm(-1.15, -.2, k) : k < .1 ? lerp(-.1, .2, sm(-.2, .1, k)) : .2 * (1 - sm(.1, 1.1, k))) : 0; } return l; };
const CREW_WIND = { ...EASY, lean: -.22, spine: -.1, headPitch: .12, hips: [.02, 0, .08] }, CREW_DRIVE = { ...EASY, lean: .38, spine: .16, headPitch: -.12, hips: [.05, -.02, .12] };
const crewActs = crew.map((f, i) => A.act(f, { base: idleOf(f, 31 + i, i % 2 ? EASY2 : EASY), beats: E.BLOWS.map(b => ({ name: 'heave', at: b - .02 + .04 * (i % 3), wind: CREW_WIND, hit: CREW_DRIVE, anticipation: 14, top: 2, strike: 5, hold: 4, settle: 16, show: false, give: .1 })) }));
const orderPose = (() => { const P = A.posesFor(leader), stand0 = A.idle(7, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' }),
  up = { ...P.commandRaise, ...A.reach(leader, P.commandRaise, { side: 'R', toward: [.25, 1, .12], extend: 1, blade: [.05, 1, .3], flat: [0, 0, 1] }) },
  low = { ...P.commandSlouch, ...A.reach(leader, P.commandSlouch, { side: 'R', toward: [.2, -1, .3], extend: .95, blade: [.2, -.3, .9], flat: [0, 0, 1] }) },
  down = { ...P.heroStand, ...A.reach(leader, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.2, -.3, .9] }) };
  return A.act(leader, { base: stand0, beats: [{ name: 'the order', at: E.LEADER_UP + .05, wind: low, hit: up, anticipation: 16, top: 2, strike: 6, hold: 13, settle: 18, then: down, show: false, give: .15 }] }); })();

// ================================================================== the burning roofs (episode 1's: clip30/roofs.js), the torch-bearer's place under one
const roofs = makeRoofs({ stage, scene, at, lamp: 10, size: 2.0 });   // (round 04, F6: the fire's lamps and flames tamed: no white wash)
const ignite = i => i === TARGET_I ? T_HIT : E.IGNITE0 + .55 * i + .25 * hs(i, 9);   // (the roof the torch lands on catches where it lands)
// the torch-bearer's throw (round 04; the lead's Q2 and ARM_ACTING G12/G13): the torch in his fist (the cast page's carry) until the overarm throw's release on "Burn the houses!", then
// it flies to a roof and lies there burning; the roof catches where it lands. Where he stands and which roof is found from the set (the nearest house top 6-15 m off), not typed.
const CARRY = [.02, -.5, .5], TM0 = { x: 12.6, z: -1.5 };
const TARGET_SITE = (() => { const d = s => Math.hypot(s.x - TM0.x, s.z - TM0.z), ok = roofs.sites.filter(s => d(s) > 6 && d(s) < 15); return (ok.length ? ok : roofs.sites).slice().sort((a, b) => d(a) - d(b))[0]; })();
const TARGET_I = roofs.sites.indexOf(TARGET_SITE), TARGET = L(TARGET_SITE.x, TARGET_SITE.y + .1, TARGET_SITE.z);
const TM_AT = { ...TM0, yaw: Math.atan2(-(TARGET_SITE.x - TM0.x), -(TARGET_SITE.z - TM0.z)) };
const tmPerf = perf(torchman); G.hold(tmPerf, S.burn - .5, 'R', { arm: CARRY });
const THROW = tmPerf.add(E.RAIDER_LINE + .35, G.throwOver(torchman, { side: 'R', at: TARGET, from: { arm: CARRY } }));
const T_HIT = THROW.release + .55;
const torchFire = (() => { const g = fire(scene, [0, 0, 0], { size: 1.0, light: 0 }); for (const ch of [...g.children]) if (ch.isLight) g.remove(ch); g.visible = false; g.scale.setScalar(FLAME_SCALE); return g; })();      // (2026-12-24: the flame's base sits ON the torch's own tip, torchFlame.js)
torchTip(torchman.props.torch);
const flyTorch = torchman.props.torch.clone(true); flyTorch.visible = false; scene.add(flyTorch);
const TMF = { x: -Math.sin(TM_AT.yaw), z: -Math.cos(TM_AT.yaw) }, TMR = { x: Math.cos(TM_AT.yaw), z: -Math.sin(TM_AT.yaw) };   // (his forward and right in the place)
let FLY = null, TORCH_AT = null;
const tmBase = () => idleOf(torchman, 21, EASY);
function flyInit() {
  if (FLY) return FLY; stand(torchman, TM_AT, tmBase(), THROW.release); torchman.updateMatrixWorld(true);
  const tp = torchman.props.torch, p = V(0, 0, 0), q = new T.Quaternion(), s = V(1, 1, 1); tp.updateWorldMatrix(true, false); tp.matrixWorld.decompose(p, q, s);
  return (FLY = { fl: G.flight(p, TARGET, { time: .55 }), q, s });
}
const QX = new T.Quaternion(), AXX = V(1, 0, 0);
function torchProp(t) {
  const tp = torchman.props.torch, rel = THROW.release;
  if (t < rel) { tp.visible = true; flyTorch.visible = false; torchman.updateMatrixWorld(true); TORCH_AT = torchTipAt(tp, TORCH_AT ?? V(0, 0, 0)); return; }
  const F0 = flyInit(), k = t - rel; stand(torchman, TM_AT, tmBase(), t); tp.visible = false; flyTorch.visible = true; flyTorch.scale.copy(F0.s);
  if (k < F0.fl.time) { F0.fl.at(k, flyTorch.position); flyTorch.quaternion.copy(F0.q).multiply(QX.setFromAxisAngle(AXX, -k * 12)); }
  else { flyTorch.position.copy(TARGET).add(V(0, .1, 0)); flyTorch.quaternion.setFromEuler(new T.Euler(0, TM_AT.yaw, 1.4)); }
  flyTorch.updateMatrixWorld(true); TORCH_AT = torchTipAt(flyTorch, TORCH_AT ?? V(0, 0, 0));
}

// ================================================================== faces: the fights' beats from their own contacts, the village's from the story
const faceCast = { elder, torchman, mother, leader, ...Object.fromEntries(crew.map(f => [f.name, f])), man0, man1, man2, man3, woman1, woman2, kidM, kidA, kidB, kidC, ...Object.fromEntries(FIGHT.map(f => [f.name, f])) };
const beats = [];
for (const f of FIGHT) beats.push({ t: 0, who: f.name, emotion: f === qc || f === qs ? 'resolve' : 'fury', snap: true });
for (const p of MV.melee.pairs) { const snap = Math.abs(TM.T3 - p.t0) < 1e-6; beats.push({ t: Math.max(0, p.t0), who: p.a.name, emotion: 'resolve', look: p.b.name, snap }, { t: Math.max(0, p.t0), who: p.b.name, emotion: 'fury', look: p.a.name, snap }); }
for (const c of MV.melee.contacts) {
  beats.push({ t: c.t - .12, who: c.byFig.name, emotion: 'shout', blink: false });
  beats.push({ t: c.t, who: c.toFig.name, emotion: c.take === 'void' ? 'alarm' : c.take === 'brace' || c.take === 'parry' ? 'fury' : c.take === 'down' ? 'surprise' : 'pain', blink: false, ...(c.take === 'down' ? { look: null } : {}) });
  if (c.take !== 'down') beats.push({ t: c.t + .55, who: c.byFig.name, emotion: c.byFig === qc || c.byFig === qs ? 'resolve' : 'fury' });
  else beats.push({ t: c.t + .7, who: c.byFig.name, emotion: c.byFig === qc || c.byFig === qs ? 'resolve' : 'fury', amount: .6 }, { t: c.t + .4, who: c.toFig.name, emotion: 'pain', look: null, blink: false });
}
const GATE_LOOK = () => L(-40, 5.4, .5), headOf = f => { f.updateMatrixWorld(true); return f.head.getWorldPosition(V(0, 0, 0)); };
beats.push({ who: 'elder', t: S.elder + .1, emotion: 'notice', amount: .9, look: GATE_LOOK, blink: false, tempo: .7 }, { who: 'elder', t: S.elder + 1.0, emotion: 'alarm', amount: .9, look: GATE_LOOK },
  { who: 'elder', t: S.cower, emotion: 'fear', amount: .7 }, { who: 'elder', t: E.BREAK - .3, emotion: 'alarm', amount: 1, look: null },
  { who: 'leader', t: S.leader, emotion: 'fury', amount: .7 }, { who: 'leader', t: E.LEADER_DOWN - .15, emotion: 'shout', amount: .9, blink: false }, { who: 'leader', t: E.LEADER_DOWN + .6, emotion: 'fury', amount: .8 },
  { who: 'torchman', t: S.burn, emotion: 'fury', amount: .8 }, { who: 'torchman', t: E.RAIDER_LINE + 1.8, emotion: 'contempt', amount: .9 }, { who: 'mother', t: S.cower, emotion: 'fear', amount: .9 }, { who: 'mother', t: E.BREAK - .3, emotion: 'alarm', amount: 1 });
// the families' own fears (varied reactions: each his own face, none the mother's), then the scream: round 02, lead look
const RING_AT = () => L(-10, 5.2, -.5), RING_AT2 = () => L(-10, 5.2, 1.5);   // (a glance back at the Horde at their heels)
const SCREAM = { ...EMOTIONS.fear, browY: .72, browTilt: -22, mouthOpen: .95, mouthW: 2.0, smile: -.9, teeth: 1, stare: 2.2, blinks: .3, body: 1 };
const WAIL = { ...EMOTIONS.fear, mouthOpen: .75, mouthW: 2.1, browY: .65, tears: .7, stare: 1.6 };
const FEAR_OF = {   // [emotion, amount, look] before the break, then at the break; a null look clears it
  kidM: [['fear', 1, null], [WAIL, 1, null]], kidA: [['alarm', .9, null], ['fear', 1, null]], kidB: [['grief', .9, null], [{ ...EMOTIONS.grief, mouthOpen: .6, mouthW: 2.2, teeth: .4, tears: 1 }, 1, null]], kidC: [['fear', .8, null], ['grief', 1, null]],
  man0: [['alarm', .8, RING_AT], ['fear', .7, RING_AT2]], man1: [['notice', 1, RING_AT2], ['alarm', .7, RING_AT]], man2: [['fear', .8, RING_AT], ['surprise', .9, RING_AT]], man3: [['surprise', .8, RING_AT2], [{ ...EMOTIONS.fear, mouthOpen: .3, browY: .6, lidU: 0 }, 1, RING_AT]],
  woman1: [['fear', .7, null], ['grief', .9, null]], woman2: [['grief', .7, null], [{ ...EMOTIONS.fear, mouthOpen: .45, mouthW: 1.9, browY: .7 }, 1, RING_AT2]],
};
for (const n of ['man0', 'man1', 'man2', 'man3', 'woman2']) FEAR_OF[n][1][2] = null;   // (round 04, Gemini: from the break the runners' eyes are their own; the glance back is the run's, folkAt)
for (const [who, [a, b]] of Object.entries(FEAR_OF)) beats.push({ who, t: S.cower + .15 + .5 * hs(who.length * 7 + who.charCodeAt(0), 1), emotion: a[0], amount: a[1], ...(a[2] ? { look: a[2] } : {}), blink: false }, { who, t: E.BREAK + .1, emotion: b[0], ...(typeof b[0] === 'string' ? { amount: b[1] } : {}), look: b[2] }, { who, t: S.flee + .6, emotion: b[0], ...(typeof b[0] === 'string' ? { amount: 1 } : {}), look: b[2] });
beats.push({ who: 'mother', t: E.BREAK + .15, emotion: 'alarm', amount: 1, blink: false }, { who: 'mother', t: S.mother + .05, emotion: SCREAM, blink: false, tempo: .6 }, { who: 'mother', t: S.mother + 2.6, emotion: 'fear', amount: 1 }, { who: 'mother', t: E.RUN - .35, emotion: 'shout', amount: .9, blink: false }, { who: 'elder', t: S.flee - 2.2, emotion: 'fear', amount: 1 }, { who: 'elder', t: S.flee - .4, emotion: 'alarm', amount: 1 }, { who: 'mother', t: S.flee + .3, emotion: 'fear', amount: 1 });
for (const [i, f] of crew.entries()) { beats.push({ who: f.name, t: S.leader, emotion: 'fury', amount: .8 }); E.BLOWS.forEach((b, j) => { beats.push({ who: f.name, t: b - .3 + .05 * (i % 3), emotion: 'shout', amount: .9, blink: false }, { who: f.name, t: b + (j === 2 ? 1.6 : .45), emotion: 'fury', amount: 1 }); }); }
beats.sort((a, b) => a.t - b.t);
const face = faceScript({ cast: faceCast, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { elder: 'calm', torchman: 'fury', mother: 'fear', leader: 'fury', ...Object.fromEntries(crew.map(f => [f.name, 'fury'])), ...Object.fromEntries(FIGHT.map(f => [f.name, f === qc || f === qs ? 'resolve' : 'fury'])) }, beats,
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'contempt', look: () => L(TM_AT.x + 8 * TMF.x, 5.6, TM_AT.z + 8 * TMF.z) }, { ...LINES[1], emotion: 'fear', amount: 1, after: 'fear', look: () => { const g = RT.mother(NOW); return V(g.x + 12, G0 + 1.4, g.z); } }] });
const CREWN = crew.map(f => f.name), FACES = { peace: [], elder: ['elder'], host: [], leader: ['leader', ...CREWN], ram: CREWN, burst: CREWN, burn: ['torchman'], raider: ['torchman'], cower: ['mother', 'elder', ...Object.keys(FEAR_OF)], mother: ['mother', ...Object.keys(FEAR_OF)], flee: ['mother', 'elder', ...Object.keys(FEAR_OF)], pour: [] };
function applyFaces(t, names, share = .5) { const on = names.filter(n => faceCast[n].visible); for (const n of on) faceCast[n].updateMatrixWorld(true); if (on.length) face.apply(t, on, { headShare: share }); }

// ================================================================== effects: blade smears, dust, the ground broken where a man falls, sparks and chips
const dust = A.createDust(scene, { color: 0x5e4a30, size: 1.25 });
const xz = ([x, z]) => { const [wx, , wz] = F.wp(x, z); return [wx, wz]; };
for (const e of MV.events) if (e.kind === 'land' || e.kind === 'skid') dust.burst({ ...e, at: xz(e.at) }, e.n);
const sweeps = new Map(FIGHT.map(f => [f, SW.createSweep(mg, { color: f === qc || f === qs ? 0xdfefff : 0xffe0b0 })]));
const scars = createTerrainScars(scene, { ground: () => G0, events: MV.scars.map(s => ({ ...s, at: xz(s.at) })) });
const physics = createBake({ duration: END, from: 0 });
const CLOTH = [0x5a4a3a, 0x6e5a46, 0x3a2e24], SPARK = [0xfff2a8, 0xffca66, 0xffffff], WOOD = [0x6a4424, 0x8a5b32, 0xb8c0cc, 0x4a2e16], CLOD = [0x6b4d2e, 0x584028, 0x4e7a30, 0x5f5a50], PLANK = [0xb8803a, 0x8a5b32, 0x6a4424, 0x4a2e16];
const hits = MV.impacts.filter(i => i.felt), wd = ([dx, dy, dz]) => [dz, dy, -dx];
physics.debris({ ground: () => G0, events: [
  ...hits.map((i, n) => { const steel = i.take === 'brace' || i.take === 'parry', p = F.wp(i.at[0], i.at[2], i.at[1] + LIFT); return { t: i.t, at: p, dir: wd([i.dir[0], .5, i.dir[2]]), count: steel ? (i.weight >= 3 ? 22 : 12) : 6, speed: steel ? [2.2, 5.2] : [1.2, 2.6], spread: .8, up: .45, size: [.02, .04], colors: steel ? SPARK : CLOTH, life: .5, seed: 7 + n }; }),
  ...hits.filter(i => i.take === 'brace' && i.kind === 'axe').map((i, n) => ({ t: i.t, at: F.wp(i.at[0], i.at[2], i.at[1] + LIFT), dir: wd([i.dir[0], .6, i.dir[2]]), count: 10, speed: [1.5, 3.4], spread: .9, up: .5, size: [.03, .07], colors: WOOD, life: 1.8, seed: 41 + n })),
  { t: TM.T_SPLIT, at: breakables[0].pieces[0].at.clone().applyMatrix4(F.MG).toArray(), dir: [0, .5, 0], count: 26, speed: [2, 4.6], spread: 1.1, up: .5, size: [.05, .13], colors: WOOD, life: 4, seed: 51 },
  ...MV.scars.map((s, n) => ({ t: s.t, at: [...F.wp(s.at[0], s.at[1], G0 + .08)], dir: [0, 1, 0], count: 60, speed: [2.5, 6], spread: 1.5, up: .25, size: [.08, .15], colors: CLOD, life: 6, seed: 91 + n })),
  // the ram: chips of the gate's planks at each blow, a great burst at the third
  ...E.BLOWS.map((t, i) => ({ t, at: [GATE_X + OX - .5, G0 + 1.7, .5 + OZ], dir: [-.4, .6, 0], count: i === 2 ? 70 : 28, speed: i === 2 ? [3, 8] : [1.5, 4], spread: 1.1, up: .6, size: [.05, .16], colors: PLANK, life: 5, seed: 71 + i, shape: [.08, .08, .5] })),
] });
function settle() { for (const a of FIGHT) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
const reset = t => { dust.update(t); scars.update(t); for (const b of breakables) b.update(t); };

// ================================================================== the directors: everything in its place at t
let NOW = 0;
const FIGHT_IDS = new Set(['yard', 'cutB', 'whip', 'boardA', 'body', 'roof', 'split', 'answer', 'folded']);
const shotAt = t => CUT.findLast(s => t >= s.at - 1e-6)?.id;
function villagePeople(t, id) {
  for (const f of VILL) f.visible = false; pig.visible = false;
  const show = (...names) => names;
  if (id === 'peace') {
    for (const [f] of CH) { const w = { ...chaseRoute[f.name](t), y: G0 }; f.visible = true; D.act(f, w, t, { ...A.runStyle(w, { carry: 'pump' }), y: G0 }); }
    pig.visible = true; pig.pose(pigPath.at(t));
    stand(man0, { x: -36.3, z: -7.2, yaw: SOUTH + .5 }, idleOf(man0, 11), t); stand(woman1, { x: -33.8, z: 6.6, yaw: NORTH + .4 }, idleOf(woman1, 12), t);
  }
  if (id === 'elder') { stand(elder, { x: -12.6, z: 2.5, yaw: WEST }, idleOf(elder, 13), t); stand(woman1, { x: -17.4, z: -4.6, yaw: SOUTH - .5 }, idleOf(woman1, 12), t); }
  fullAt(t);
  if (id === 'burn' || id === 'raider') { stand(torchman, TM_AT, tmBase(), t); torchProp(t); }
  if (id === 'cower' || id === 'mother' || id === 'flee') for (const name of Object.keys(FOLK)) folkAt(name, t);
}
const directors = { battle: t => { NOW = t; const id = shotAt(t);
  // the test's fights, at the test's own origin (the group unturned while the figures are solved and posed), then the group laid in the yard
  place(false);
  try { const live = FIGHT_IDS.has(id) ? M.sweepSamples(MV.melee, t) : []; MV.direct(t); back.draw(t); settle();
    if (FIGHT_IDS.has(id)) applyFaces(t, FIGHT.filter(f => f.visible).map(f => f.name), .5);
    for (const [f, s] of sweeps) { const l = live.find(x => x.fig === f); if (!l || !f.visible) { s.hide(); continue; } f.updateMatrixWorld(true); s.show([...l.samples, M.edgeOf(f)], { strength: l.blow.weight >= 3 ? 1.25 : 1 }); }
  } finally { place(true); }
  villagePeople(t, id);
  ramAt(t);
  horde.draw(t, true, id === 'ram' ? (x, z) => x < -46.2 && Math.abs(z - .5) < 6.5 : null); horde.flames(t, true);   // (the ram's lens stands west of the crew: no copy in its corridor)
  if (id === 'leader' && !LEADER_CAM) { fullAt(E.LEADER_UP + .3); LEADER_CAM = frameFor(leader, { size: .62, height: 'waist', side: 'frontLeft', fov: 40, weapon: 1, margin: .08 }); }
  roofs.roofsAt(t, ignite, t >= E.IGNITE0 - .2);
  { const on = torchman.visible && !!TORCH_AT; torchFire.visible = on; if (on) { torchFire.position.copy(TORCH_AT); torchFire.userData.update(t, 1); } }
  if (FACES[id]?.length) applyFaces(t, FACES[id], id === 'burn' || id === 'raider' ? .5 : .6);
  keepFaceSteps(FACED_ALL ??= [...new Set([...Object.values(faceCast), ...FIGHT])]);   // (2026-12-24: the layers' watch can put a face's whites, pupils and mouth behind the skin: faceSteps.js; last in the frame)
} };

// ================================================================== the light: the afternoon until the roofs catch, the smoke-warm after
const light = (site, t) => F.light(t < S.pour - .05 ? LIGHT_PM : LIGHT_SMOKE);

// ================================================================== the lenses (Westmarch's own, solved by looking; the fights' are the test's, through the group's matrix)
const FIGHT_CAM = Object.fromEntries(MV.shots.map(s => [s.id, s]));
const testLens = id => { const s = FIGHT_CAM[id], f = t => { place(false); let c; try { c = s.cam(t); } finally { place(true); } return camW(c); }; if (s.smear) f.smear = s.smear; return f; };
const still = (o, drift = null) => t => { const k = t - (CUT.find(s => s.id === o.id)?.at ?? 0), d = drift?.(k) ?? [0, 0, 0]; return { pos: L(o.pos[0] + d[0], o.pos[1] + d[1], o.pos[2] + d[2]), look: L(o.look[0], o.look[1], o.look[2]), fov: o.fov ?? 40, roll: o.roll ?? 0 }; };
const LENS = {};
for (const id of FIGHT_IDS) LENS[id] = testLens(id);
const pigX = t => -34 + PIG_V * t;
LENS.peace = t => { const x = pigX(t) - 1.9; return { pos: L(x + .6, 5.5, 5.9), look: L(x - .4, 4.95, .5), fov: 44, roll: 0 }; };
LENS.elder = t => { const k = t - S.elder; return { pos: L(-16.6 + .3 * k, 5.35, 1.5), look: L(-12.5, 5.3, 2.35), fov: 30, roll: .01 }; };
{ // (round 04, F8: the host from high and far, turning all the way round it: CROWD_SHOTS S4 turningWide + deepLens; the plan's copy)
  const wide = CS.turningWide({ at: S.host, len: 3.2, centre: [-58 + OX, G0, .5 + OZ], az: [40, 15], r: [44, 40], h: [20, 17], fov: 46, roll: [-1.5, 1.5] });
  LENS.host = t => CS.deepLens(wide(t), V(-52 + OX, G0 + 1, .5 + OZ), 9); }
let LEADER_CAM = null;
LENS.leader = t => { const k = t - S.leader, c0 = LEADER_CAM ?? { pos: L(-41.3, 5.9, -11.0), look: L(-44.4, 5.35, -6.8), fov: 34, roll: 0 }, c = { ...c0, pos: c0.pos.clone().add(V(-.12 * k, 0, 0)) }; return CS.fewLens(c, headOf(leader), { behind: 4 }); };   // (round 04, F10: the leader's own cam, ARMY_RUSH S2's chief: frameFor with the weapon in frame, computed on the axe's raise)   // (round 04, F10: the ranks behind him soft, as ARMY S2's chief)
// (round 04, F4: the lens low, north of the ram, the crew in profile, the trunk and the gate's leaves in the frame, the crew lit: subject)
LENS.ram = impactCam(t => { const k = t - S.ram; return { pos: L(-56.0 + .35 * k, G0 + 4.0, .8), look: L(-42.0, G0 + 1.9, .5), fov: 34, roll: 0 }; }, RAM_HITS);   // (round 04, F4: behind the crew, over their heads, looking along the trunk to the gate: both rows in profile; the copies in the corridor are not drawn)
LENS.burst = impactCam(t => { const k = t - S.burst; return { pos: L(-30 - .3 * k, 7.4, -3.5), look: L(-41, 5.4, .5), fov: 52, roll: 0 }; }, RAM_HITS);
// round 04, the lead: low, inside the gate, on the street's clear centre line among the runners (CROWD S6's runners at the lens), the Horde pouring past on each side into the yard
LENS.pour = t => { const k = t - S.pour, ce = { pos: L(-32.2 + .35 * k, G0 + 1.45, .55), look: L(-41.5, G0 + 1.5, .1 - .4 * k), fov: 52, roll: 0 }; return CS.deepLens(ce, ce.look, 7); };
// round 04, F6: the throw seen from his front-right, level, the roof it lands on in the frame; the sun out of it (looking level or down); the speaker readable at "Burn the houses!"
const TM_HEAD = V(TM_AT.x + OX, G0 + 1.85, TM_AT.z + OZ);
const clearSide = s => [[1.5, 6.8], [1.5, 4.5], [1.5, 2.5]].every(([a, b]) => !F.blockedAt(TM_AT.x + TMF.x * a + TMR.x * s * b, TM_AT.z + TMF.z * a + TMR.z * s * b)), BURN_S = clearSide(1) ? 1 : clearSide(-1) ? -1 : 1;
// the arm-acting test's own lens on the throw (G12/G13), medium: his face and the torch from his front-right, the look following the torch to the roof that catches beyond
const BURN_P = (() => { const side = [1, -1].find(s => [[1, 6.6], [1, 3.5], [1, 1.2]].every(([a, b]) => !F.blockedAt(TM_AT.x + TMF.x * a + TMR.x * s * b, TM_AT.z + TMF.z * a + TMR.z * s * b))) ?? 1; return [TM_AT.x + TMF.x * 1 + TMR.x * side * 6.6, TM_AT.z + TMF.z * 1 + TMR.z * side * 6.6]; })();
LENS.burn = t => { const k = t - S.burn, head = V(TM_AT.x + OX + TMF.x * 1.2, G0 + 2.0, TM_AT.z + OZ + TMF.z * 1.2), w = sm(THROW.release - .3, T_HIT + .5, t), look = head.clone().lerp(TARGET, w * .5),
    c = { pos: L(BURN_P[0], G0 + 2.0 + .05 * k, BURN_P[1]), look, fov: 40 + 6 * w, roll: 0 }; return CS.fewLens(c, TM_HEAD, { behind: 12, min: .22 + 5.8 * sm(THROW.release - .3, THROW.release + .2, t) }); };   // (stopped down as the lens leaves him for the roof: his raiders, shouting, were a blur)
LENS.raider = t => { const k = t - S.raider, c = { pos: L(TM_AT.x + TMF.x * 3.4 - TMR.x * 1.4, G0 + 1.95, TM_AT.z + TMF.z * 3.4 - TMR.z * 1.4), look: L(TM_AT.x - TMR.x * .08 * k, G0 + 1.86, TM_AT.z - TMR.z * .08 * k), fov: 30 - .6 * k, roll: .02 }; return CS.fewLens(c, TM_HEAD, { behind: 10 }); };
const headAt = (name, t) => { const g = RT[name](t); return V(g.x, G0 + 1.55, g.z); };
// round 03: the lens runs AHEAD of the mother, backwards, at her pace, to the clip's last frame: the families come at it, the Horde behind them
// the ring closes on the families, then they break on "run!" and the lens goes ahead of the mother, backwards, at her pace (round 04, F1: ARM_ACTING G16's cower, ARMY_RUSH S24's break; fewLens on the mother)
LENS.cower = t => { const k = t - S.cower, b = sm(E.BREAK - .3, E.BREAK + .7, t), h = headAt('mother', t), p0 = L(17.4 - .2 * k, 6.6, -.8), l0 = L(6.4, 4.9, .3), p1 = V(h.x + 9, G0 + 2.2, h.z - .6), l1 = V(h.x - 1, G0 + 1.0, h.z + .3);
  return CS.fewLens({ pos: p0.clone().lerp(p1, b), look: l0.clone().lerp(l1, b), fov: 36, roll: 0 }, h, { behind: 6 }); };
// the mother runs at the lens, the Horde behind her: CROWD_SHOTS S8 (chaseFace), travelCam from ahead, fewLens behind 7 (round 04, F2)
const MOTHER_CAM = travelCam(t => RT.mother(t), { side: 1, dist: .5, height: .55, ground: G0, lookUp: 1.3, ahead: 5.4, gain: -.8, aim: 1, fov: 40, from: S.mother });
LENS.mother = t => CS.fewLens(MOTHER_CAM(t), headAt('mother', t), { behind: 7 });
// the Horde over their backs, the families ahead, through the east gate: CROWD_SHOTS S7 (chaseOver), overTheMass from high behind the pursuers' front, looking down off the sun (round 04, F2, m1)
const FLEE_CAM = CS.overTheMass(t => { const g = RT.mother(t); return { x: g.x - 2, z: OZ + .5, dir: [1, 0] }; }, { at: S.flee, len: END - S.flee, back: [8, 5], up: [5.5, 4.5], ahead: [4, 4], lookY: [1.4, 1.4], fov: 46, roll: [2, -1.5], ground: G0 });
LENS.flee = t => CS.fewLens(FLEE_CAM(t), headAt('mother', t), { behind: 9 });

const SUBJ = { elder: [elder], leader: [leader], ram: [crew[0], crew[1], crew[2]], burst: [crew[0], crew[3]], burn: [torchman], raider: [torchman], cower: [mother, kidM], mother: [mother, kidM], flee: [mother, kidM] };
const lookOf = id => { const s = FIGHT_CAM[id]; return { name: 'natural', time: 'day', sun: SUN, subject: s ? s.subject : (SUBJ[id] ?? null), ...(s || SUBJ[id] ? { side: 'face' } : {}), haze: { start: 8, reach: 420 }, air: { strength: .05 } }; };
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: (t, k) => LENS[sh.id](t, k), look: lookOf(sh.id), ...(LENS[sh.id].smear ? { smear: LENS[sh.id].smear } : {}) })));
compactCast([...FIGHT, ...VILL], { rig, skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 909, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...FIGHT, ...VILL], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { LENS, L, D, mg, stage, F, MV, horde, roofs, ram, gate, THREE: T, FULLS, RT, FOLK, audit: o => auditHorde(horde.plan, { blocked: F.blockedAt, ...o }),
  clash: (from = 41, to = 49, step = .1) => { let worst = { d: 9 }; for (let t = from; t <= to; t += step) for (const [name] of Object.entries(FOLK)) { const g = RT[name](t); for (const m of horde.plan.men) { const s = horde.plan.stateOf(m, t), d = Math.hypot(s.x + OX - g.x, s.z + OZ - g.z); if (d < worst.d) worst = { d: +d.toFixed(2), t: +t.toFixed(2), name, man: m.id }; } }
    let own = { d: 9 }; for (let t = from; t <= to; t += step) { const names = Object.keys(FOLK); for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const p = RT[names[i]](t), q = RT[names[j]](t), d = Math.hypot(p.x - q.x, p.z - q.z); if (d < own.d) own = { d: +d.toFixed(2), t: +t.toFixed(2), a: names[i], b: names[j] }; } } return { worst, own }; } } });
window.pilot.horde = () => ({ men: horde.count, units: horde.units.length });
