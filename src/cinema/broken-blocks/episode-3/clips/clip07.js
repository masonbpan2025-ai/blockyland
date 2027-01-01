import '../../../cineCanvas.js';
import * as T from 'three';
import { carriedBanner } from './banner.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { faceScript, EMOTIONS as EMO } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import { route } from '../../../cineGait.js';
import { impactCam } from '../../../cineCamera.js';
import { framedShot, frameFor, pushIn, twoSharp, travelCam } from '../../../cineShots.js';
import { cadence, strideOf } from '../../../cineArmyBattle.js';
import * as CS from '../../../cineCrowdShots.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle } from '../../episode-1/clips/clip16/gate.js';
import { CAST, buildEntry, buildClose } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit, emptyHands } from './yanBattle/kit.js';
import { makeField, LIGHT_DAWN, SUN, GY, toYan, toTest } from './yanBattle/field.js';
import { runRound } from '../../episode-2/yanCastle.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { DAWN, gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { keepFaceSteps } from './faceSteps.js';
import { E as E2 } from './clip02/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, mOf, T_SHOT, GATE_SHOTS, OWN_SHOTS, MARKS } from './clip07/timeline.js';
import { MIX, makeSound } from './clip07/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX, MARKS };
export const SHOTS = CUT;
// Clip 7 (PLAN row 6, I.4b The Anvil Holds, its second part; 2026-12-18). The battle is the hammer-and-anvil test's own (yanBattle/, as clips 3-6): its whole world in
// ONE group on the snow before Yan's south gate, turned -90 degrees. T's S39-S46 at their own seconds and lenses (`testLens`); the story's own beats cut in among them
// on slow windows of the test's clock (clip07/timeline.js): at Yan's gate Aaron sees the hammer come round, points his bow at the raiders' backs (ARM G3) and leads the
// garrison out, shooting as he goes (ARCHERY: walking, the arrow IN what it hits); among the pulled-up riders Bors rides down two raiders, Haldor and Bors get down at
// a run (HORSE S14, the quick armed dismount), the Chief's axe is laid across Haldor's gold buckle and bounces off with sparks (SWORD S6 standCut on a board with its
// rebound, the board's box moved to the buckle: INVENTIONS I-1), the golden sword throws the axe aside (S4), Bors's board throws the Chief down (S7) and he gets up
// (S8) and runs. Every shot is marked (clip07/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField({ also: gateLampBlocks });   // (2026-12-24: clip 2's lamps at the gate; clip02/lamps.js)
const { sets, stage, scene, mg, place, camW } = F;
// clip 2's lamps, still burning in the shade of the gate at dawn: turned low (DAWN), no light of theirs on a face
const LAMPS = hangGateLamps(sets, [], { level: DAWN, people: [] });
const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => F.at(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const NORTH = 0, SOUTH = PI, FR = 1 / FPS;
const gy0 = sets.groundY;
const GW = {};
const gyW = (x, z) => GW[`${x},${z}`] ??= gy0(x, z);
const OX = P(0, 0, 0).x, OZ = P(0, 0, 0).z, gyAt = (wx, wz) => gyW(Math.round((wx - OX) * 4) / 4, Math.round((wz - OZ) * 4) / 4);
const facing = (dx, dz) => atan2(-dx, -dz);
const ERR = [];
const tryP = (name, fn, fb = null) => { try { return fn(); } catch (e) { ERR.push(`${name}: ${e.message}`); console.error('clip07', name, e); return fb; } };

// ================================================================== Yan's gate (Yan's own ground): Aaron, his guards and three more of the garrison; the gate party behind the south block
const AARON = [95.5, -63.8], LOCKS = [[96.4, -62.5], [97.4, -62.5], [95.4, -62.5]];
const RAM_Z = RAM_HIT + 7.0;
// (clip 6's round 02: the gate party went with the charge and stands in a loose knot behind the south block's rear rank)
const PARTY_AT = [[110.6, -40.6], [112.3, -39.3], [113.9, -40.9], [111.7, -42.4], [113.5, -42.8], [115.3, -39.7], [116.2, -41.9]];
const PARTY_FROM = [[96.0, -55.3], [91.8, -54.8], [89.4, -55.8], [94.35, RAM_Z + .2], [94.35, RAM_Z + 1.9], [98.65, RAM_Z + .2], [98.65, RAM_Z + 1.9]];
const PARTY_YAW = PARTY_AT.map(([x, z], i) => facing(x - PARTY_FROM[i][0], z - PARTY_FROM[i][1]));
const mk = (id, name) => K.makeFigure(id, { name });
const [raider, raiderB, raiderC, g0, g1, g2, g3, g4, g5, c0, c1, c2, c3, bear1, bear2] = await Promise.all([mk('raiderVindicator0', 'board'), mk('raiderVindicator0', 'raiderB'), mk('raiderPillager0', 'raiderC'),
  mk('yanScout1', 'g0'), mk('yanScout1', 'g1'), mk('yanScout1', 'g2'), mk('yanScout1', 'g3'), mk('yanScout1', 'g4'), mk('yanScout1', 'g5'),
  mk('raiderVindicator0', 'crew0'), mk('raiderVindicator0', 'crew1'), mk('raiderVindicator0', 'crew2'), mk('raiderVindicator0', 'crew3'), mk('qiSwordsman0', 'bear1'), mk('qiSwordsman0', 'bear2')]);
const aaron = await (async () => { const entry = { ...CAST.find(e => e.id === 'aaronBarefoot') }; delete entry.archer; const { figure } = await buildEntry(entry); figure.name = 'aaron'; return figure; })();
for (const k of ['sword', 'weapon', 'spear', 'shield', 'bow']) if (aaron.props?.[k]) aaron.props[k].visible = false;
EC.realmShield(raider, { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52' });
const guards = [g0, g1, g2], more = [g3, g4, g5], garrison = [...guards, ...more], crew = [c0, c1, c2, c3], GATE_PARTY = [raider, raiderB, raiderC, ...crew], BEARERS = [bear1, bear2];
const kits = garrison.map(g => SW.swordKit(g, { hand: 'R', shield: true }));
for (const f of BEARERS) emptyHands(f);
const banner = (hand, cloth, trim) => carriedBanner(hand, cloth, trim, { turn: PI / 4 });      // (the shared banner.js: bar and cloth beside the pole, B-27)
banner(bear1.handR, 0x1e5fbf, 0xd8b040); banner(bear2.handR, 0xb02020, 0xd8b040);
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = BEARERS.map(upOf);
const BEAR_AT = [[-30.0, -4.0], [-31.5, 4.0]];
// Bors's two victims among the broken raiders (the game's vindicators with their acting faces, buildClose as the battle's close raiders) and in the battle's group
const [rv1, rv2] = await Promise.all([buildClose('raiderVindicatorAct', 7), buildClose('raiderVindicatorAct', 9)]); rv1.name = 'rv1'; rv2.name = 'rv2';
const MINE = [aaron, ...garrison, ...GATE_PARTY], GROUP_MINE = [...BEARERS, rv1, rv2];

// ================================================================== the test's world, with the episode's people (yanBattle/: as clips 3-6)
const story = { id: 'broken-blocks-3-clip07', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Caught Front and Back', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.CLANG + .1, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0, OWN_NOW = false, KEEP_X = null, COPY_REC = null;
const yanGround = stage.groundAt;
stage.groundAt = () => GY;
const kit = createKit();
const EARLY = { haldor: false, chief: false, joust: false, rdCharge: false };
const W = await createYanBattle({ keepAll: true, testLens: () => T_SHOT[CUT.findLast(s => NOW >= s.at - 1e-6)?.id] ?? null, kit, stage: F.stage2, group: mg, root: scene, early: who => EARLY[who], keepOut: () => (OWN_NOW ? KEEP_X : null), copy: (f, s, u, t, row, col, h1) => { liveCopy(f, s, u, h1); if (COPY_REC && !s.dead) COPY_REC.push(f.x, f.z); },
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE, ...GROUP_MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = yanGround;
for (const a of [...W.ALL_FIGS, ...GROUP_MINE]) mg.add(a);
place(true);
const { haldor, chief } = W, BORS = W.JQ, HH = W.HALDOR_H, BH = W.JH?.q;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); fig.visible = true; return r; };
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
// (round 02, m-10: the axe carried by SW.armed, as the bearers' upOf: the hand down at the side, the haft forward and up, each man's own arm solved)
const axeCarry = f => { const s = SW.armed(f, REST, { toward: [.14, -1, .2], extend: .96, blade: [.1, .5, 1], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const BOWARM = { armL: [.3, -.3], elbowL: 1.55 };
const idle = { aaron: live(11, A.addPose(REST, { lean: .04 }), .02), raider: live(13, A.addPose(REST, { lean: .06, ...axeCarry(raider) })),
  raiders: [live(14, A.addPose(REST, axeCarry(raiderB))), live(15, REST)], crew: crew.map((f, i) => live(20 + i, A.addPose(REST, axeCarry(f)))), garrison: garrison.map((_, i) => live(30 + i, REST, .02)),
  bearers: BEARERS.map((_, i) => { const l = live(40 + i, REST, .015); return t => ({ ...l(t), ...UPS[i] }); }) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const eyesOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .27, -.27)); };

// ================================================================== the sally (Yan's ground, world coordinates): the guards out of the gate to the east-south-east, the three from
// behind straight out to the south, Aaron after them at a walk, his bow up: he looses on the move at a raider's back (the arrow IN it) and the man goes down
const W2 = (x, z) => { const p = P(x, 0, z); return [p.x, p.z]; };
const GUARD_UP = garrison.map((g, i) => { const kt = kits[i]; return { ...kt.guard, ...Object.fromEntries(['armL', 'elbowL', 'wristL'].filter(n => kt.takes.braced[n] !== undefined).map(n => [n, kt.takes.braced[n]])) }; });
// (round 02, S-03/B-08: Aaron leads. He walks to the gate's mouth on "Ride out with me", runs out, and looses from just outside it at a walk, ahead of his men. The garrison
// runs out past him on both flanks of his shot (three to his right before the loose, three to his left after it), round the ram, and on toward the raiders' rear at a jog)
const FIRE = [97.8, -56.6], SHOT_D = (() => { const d = [PARTY_AT[1][0] - FIRE[0], PARTY_AT[1][1] - FIRE[1]], n = hypot(...d); return [d[0] / n, d[1] / n]; })(), SHOT_P = [SHOT_D[1], -SHOT_D[0]];
const fireAt = (a, p) => [FIRE[0] + SHOT_D[0] * a + SHOT_P[0] * p, FIRE[1] + SHOT_D[1] * a + SHOT_P[1] * p];
const SALLY_FROM = [...LOCKS, [94.4, -62.9], [98.5, -63.1], [97.7, -64.5]];
const SALLY_OUT = [[97.5, -57.1], [97.9, -56.7], [97.1, -56.9], [95.8, -56.9], [95.6, -56.3], [96.3, -57.0]];
const SALLY_TO = [fireAt(4.6, 2.4), fireAt(6.0, 3.0), fireAt(3.6, 2.0), fireAt(3.8, -1.7), fireAt(5.6, -2.2), fireAt(2.9, -2.0)];
const SALLY_ON = SALLY_TO.map(([x, z], i) => [x + SHOT_D[0] * (13 + 2.5 * (i % 3)), z + SHOT_D[1] * (13 + 2.5 * (i % 3))]);
const SALLY_T0 = [.5, .65, .8, 1.6, 1.75, 1.9].map(d => E.BURST + d);
const sallyGo = garrison.map((f, i) => { const P0 = W2(...SALLY_FROM[i]), P1 = W2(96.6 + (i % 3 - 1) * .7, -59.4), P2 = W2(...SALLY_OUT[i]), P3 = W2(...SALLY_TO[i]), P4 = W2(...SALLY_ON[i]), v = 5.8, t0 = SALLY_T0[i];
  const d = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), t1 = t0 + d(P0, P1) / v + .2, t2 = t1 + d(P1, P2) / v, t3 = t2 + d(P2, P3) / v, t4 = t3 + d(P3, P4) / 1.7;
  return route([[t0, ...P0, { yaw: SOUTH }], [t1, ...P1], [t2, ...P2], [t3, ...P3], [t4, ...P4]], { leg: f }); });
const GARRISON_WHO = A.groupRun(6, 71);
// (round 02: he holds his place to the end of "Duke Haldor stands alone no longer!" and 0.7 s past it, so the line is on his face; then a jog to the gate)
const AARON_WALK = [[AARON[0], AARON[1], E.POINT + 3.3], [96.4, -60.9, S.sally], [97.5, -57.4, S.sally + .9], [98.6, -55.9, E.LOOSE + .9]];
const aaronGo = route(AARON_WALK.map(([x, z, t], i) => [t, ...W2(x, z), ...(i ? [] : [{ yaw: SOUTH }])]), { leg: aaron });
let tNow = 0;
const archer = AR.createArcher(aaron, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, y, ...rest } = q; const yy = y ?? gyAt(x, z); act(aaron, { x, z, yaw, phase, stride, run, back, y: yy }, tNow, { ...rest, y: yy }); } });
const pA = G.perform(aaron);
const POINT_AT = P(113.5, gyW(113.5, -40.6) + 1.3, -40.6);   // (the raiders' backs: the gate party behind the south block)
const SEE_AT = P(134, gyW(134, -50) + 2.6, -50);               // (the hammer coming round the end of the raider line, east-south-east)
tryP('point', () => pA.add(E.POINT, G.point(aaron, { side: 'L', at: POINT_AT, hold: 64, extend: .997, jab: true })));   // (round 02, S-02: G3's call, the jab with it)
// the raider he shoots: raiderB, at his knot's mark, his back to the gate
const RB_I = 1, rbMark = (() => { const [x, z] = W2(...PARTY_AT[RB_I]); return { x, z, yaw: PARTY_YAW[RB_I], y: gyW(...PARTY_AT[RB_I]) }; })();
const rbStand = t => ({ ...idle.raiders[0](t), y: rbMark.y });
const poseRB = t => { if (RB_FALL && t >= RB_HIT) { const q = RB_FALL(t), { x, z, yaw, ...rest } = q; act(raiderB, { x, z, yaw, y: rbMark.y }, t, rest); } else act(raiderB, rbMark, t, rbStand(t)); raiderB.visible = true; raiderB.updateMatrixWorld(true); };
// (the arrow's time in the air from where he will be as he looses, at the shot's speed: the man folds on the frame after it is in him)
const RB_HIT = (() => { const g = aaronGo(E.LOOSE); return E.LOOSE + hypot(rbMark.x - g.x, rbMark.z - g.z) / 52 + 2 * FR; })();
let RB_FALL = null;
RB_FALL = tryP('raiderB falls', () => A.collapse(raiderB, { at: RB_HIT, kind: 'fold', from: { ...rbStand(RB_HIT) }, mark: rbMark, dir: [-sin(rbMark.yaw), -cos(rbMark.yaw)], ground: rbMark.y }));
const walking = t => { const g = aaronGo(t); return { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run, y: gyAt(g.x, g.z), ...upper(idle.aaron(t)) }; };
const SHOT = tryP('the shot', () => { const seq = archer.shots([{ release: AR.releaseAt(E.LOOSE), speed: 52,
  target: s => { poseRB(s); return raiderB.chest.localToWorld(V(0, .1, .14)); },
  stick: { ...AR.bodyBox(raiderB, 'chest', { armour: .035 }), poseAt: poseRB, sink: .05 }, bodyAt: walking, beats: { hold: 10 } }]); AR.solveShots([seq]); return seq; });
const SHOT_FROM = SHOT ? E.LOOSE - 1.25 : Infinity, SHOT_TO = SHOT ? E.LOOSE + .9 : -Infinity;
const PARTY_V = 5.8, PARTY_FLEE = [[118.4, -50.0], [114.6, -56.5], [114.8, -76.0], [116.5, -104.0], [119.0, -128.0]];
const partyGo = GATE_PARTY.map((f, i) => { const [x0, z0] = W2(...PARTY_AT[i]), t0 = S.wheel + .25 + [0, .4, .35, .2, .5, .15, .6][i], off = [(i % 3 - 1) * 1.1, ((i * 7) % 5 - 2) * .9];
  const pts = PARTY_FLEE.map(([x, z]) => W2(x + off[0], z + off[1])); let t = t0; const keys = [[t, x0, z0, { yaw: PARTY_YAW[i] }]];
  let prev = [x0, z0]; for (const p of pts) { t += hypot(p[0] - prev[0], p[1] - prev[1]) / PARTY_V; keys.push([t, p[0], p[1]]); prev = p; } return route(keys, { leg: f }); });
const PARTY_WHO = A.groupRun(7, 66);

function gateAt(t) {
  tNow = t;
  // the garrison: locked in the breach until the sally, then out
  garrison.forEach((g, i) => { const go = sallyGo[i](t), y = gyAt(go.x, go.z);
    if ((go.stride ?? 0) > .03) { act(g, { ...go, y }, t, { ...A.runStyle(go, { carry: 'shield', weight: 1, who: GARRISON_WHO[i] }), y }); g.visible = true; return; }
    const lv = idle.garrison[i](t), br = { ...upper(GUARD_UP[i]), y }; for (const n of ['headYaw', 'headPitch']) if (typeof lv[n] === 'number') br[n] = (br[n] ?? 0) + lv[n];
    act(g, { x: go.x, z: go.z, yaw: t < SALLY_T0[i] ? SOUTH : go.yaw, y }, t, br); g.visible = true; });
  // the gate party: as clip 6 left them, glancing back at the sally; raiderB takes the arrow; the rest break with the rout from the wheel, round the keep for the crags
  GATE_PARTY.forEach((f, i) => { if (f === raiderB) { poseRB(t); return; } const g = partyGo[i](t), y = gyAt(g.x, g.z);
    if ((g.stride ?? 0) > .03) { act(f, { ...g, y }, t, { ...A.runStyle(g, { carry: 'weapon', who: PARTY_WHO[i] }), y }); f.visible = true; return; }
    const base = f === raider ? A.blendPose(idle.raider(t), A.posesFor(raider).shieldBrace, .85, raider) : f === raiderC ? idle.raiders[1](t) : idle.crew[i - 3](t), back = sm(E.BURST + .3 + .1 * i, E.BURST + .7 + .1 * i, t) * (1 - sm(S.wheel, S.wheel + .4, t));
    act(f, { x: g.x, z: g.z, yaw: g.yaw, y }, t, { ...upper(base), headYaw: (base.headYaw ?? 0) + (i % 2 ? 1.1 : -1.1) * back, y }); f.visible = true; });
  // Aaron: carrying his bow (clip 2's archer), his eyes on the riders; G3, the point; then the walk and the shot
  if (SHOT && t >= SHOT_FROM && t < SHOT_TO) SHOT.at(t, walking(t));
  else if (SHOT && t >= SHOT_TO) { const g = aaronGo(t), y = gyAt(g.x, g.z); archer.carry({ ...idle.aaron(t), ...BOWARM, x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run, y }, { tilt: .35 }); SHOT.arrowsAt(t); }   // (round 02, B-10: the arrow rides the struck man down and lies with him)
  else { const g = aaronGo(t), y = gyAt(g.x, g.z), mark = { x: g.x, z: g.z, yaw: g.yaw, y }, base = { ...idle.aaron(t), ...BOWARM, y };
    const q = t < E.BURST ? pA.pose(t, mark, base) : base; archer.carry({ ...q, x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run, y }, { tilt: .35 }); }
  aaron.visible = true;
  // the gate as clips 2-6 leave it; the ram abandoned; the flakes
  const c2 = 109.4 + t;
  sets.ram.frame.position.set(...F.sets.at(GATE.x, gyW(GATE.x, RAM_Z), RAM_Z)); sets.ram.trunk.position.z = 0;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(c2, E2.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(c2, E2.BLOWS, 1);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  sets.burstAt(c2); sets.flurryAt(c2); LAMPS.at(t);
}

// ================================================================== among the pulled-up riders (the test's group, its own coordinates): the pull-up's rider and the way the riders
// came in (T S43: world.js REAR's stop and heading); Haldor's and Bors's horses pull up a few lengths on, the Chief among the broken raiders before them
const RR = W.GEO?.rear?.()?.geo ?? null;
const S5 = RR?.stop ?? [15, 27], F0 = (() => { const f = RR?.fwd ?? [-.8, -.6], n = hypot(...f) || 1; return [f[0] / n, f[1] / n]; })(), L0 = [F0[1], -F0[0]];
const at2 = (o, a, b) => [o[0] + F0[0] * a + L0[0] * b, o[1] + F0[1] * a + L0[1] * b];
const H_STOP = at2(S5, 6.5, 5.5), B_STOP = at2(H_STOP, 2.2, -3.2);
const CM0 = at2(H_STOP, 2.2, 6.0), HM = at2(H_STOP, 1.2, 3.0);
const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], n = hypot(...d) || 1; return [d[0] / n, d[1] / n]; };
const LINE_CH = unit(CM0, HM);   // (the cut's line: from the Chief to Haldor)
const rot = (u, a) => [u[0] * cos(a) - u[1] * sin(a), u[0] * sin(a) + u[1] * cos(a)];
// Bors rides in through the broken raiders (16.7-21.3 s) at a gallop; Haldor alongside for the dismount
const B_END = at2(B_STOP, 9.5, -4), H_END = at2(H_STOP, 9.5, -4.5);
const pathB = tryP('Bors path', () => R.ridePath([[S.borsRide - 1.2, ...at2(B_STOP, -66, 0)], [E.RIDE2 + .5, ...at2(B_STOP, -14.5, 0)], [E.RIDE2 + 1.3, ...at2(B_STOP, -9.3, 0)], [E.OFF - .1, ...at2(B_STOP, -6.5, 0)], [E.OFF + 1.1, ...B_STOP], [E.OFF + 3.5, ...at2(B_STOP, 7, -2.5)], [E.OFF + 5.5, ...B_END, { stop: true }], [END + 2, ...B_END]], { horse: BH, groundAt: () => GY, yaw0: facing(...F0), phase: .2 }));
const pathH = tryP('Haldor path', () => R.ridePath([[S.dismount - 2.4, ...at2(H_STOP, -26, 0)], [E.OFF - .25, ...at2(H_STOP, -6.0, 0)], [E.OFF + 1.4, ...H_STOP], [E.OFF + 4.0, ...at2(H_STOP, 7, -3)], [E.OFF + 6.0, ...H_END, { stop: true }], [END + 2, ...H_END]], { horse: HH, groundAt: () => GY, yaw0: facing(...F0), phase: .6 }));
let tG = 0;
const putG = fig => q => { const { x, z, yaw, ...rest } = q; act(fig, { x, z, yaw, y: rest.y ?? GY }, tG, rest); fig.visible = true; };
const mH = HH && R.createMount(HH, haldor, putG(haldor)), mB = BH && R.createMount(BH, BORS, putG(BORS));
const toward = (from, to) => facing(to[0] - from[0], to[1] - from[1]);
place(false);
const offH = tryP('Haldor off', () => R.getOff(HH, haldor, pathH, { at: E.OFF, quick: true, armed: true, groundAt: () => GY, run: { speed: 3.4, yaw: toward(H_STOP, HM) } }));
const offB = tryP('Bors off', () => R.getOff(BH, BORS, pathB, { at: E.OFF + .17, quick: true, armed: true, groundAt: () => GY, run: { speed: 3.2, yaw: toward(B_STOP, at2(HM, -1.0, -1.2)) } }));
place(true);
const carryKeys = (m, rider, st, path) => { const q = m.keys(st, { hands: 'left', path }); q.ikR = R.armedCarry(rider, q._seat.hipsW, st.yaw).toArray(); return q; };
// (round 02, B-09: Bors's board up on his arm through the charge, the reins knotted on the neck: the braced take's left arm, as the garrison carries theirs)
const shieldKeys = (m, rider, st, path) => { const q = m.keys(st, { hands: 'none', path }); q.ikR = R.armedCarry(rider, q._seat.hipsW, st.yaw).toArray(); delete q.ikL; for (const n of ['armL', 'elbowL', 'wristL']) if (KB.takes.braced[n] !== undefined) q[n] = KB.takes.braced[n]; return q; };
function rideDraw(t, horse, rider, m, path, off) { if (!horse || !path) return; tG = t; horse.visible = rider.visible = true;
  const q = off?.(t); if (q) { putG(rider)(q); off.finish(q); return; } const st = path.at(t); horse.pose(st); m.put(rider === BORS && t < E.RIDE2 + .8 ? shieldKeys(m, rider, st, path) : carryKeys(m, rider, st, path)); }
// the two Bors rides down: braced on his line, a little to his near side; his horse's shoulder throws each (a horse throws a man; no blade does: HORSE S12 `bowl8`)
const VICTIMS = tryP('victims', () => { place(false); try { return [[rv1, E.RIDE1, .55], [rv2, E.RIDE2, -.5]].map(([f, tb, side], i) => { const st = pathB.at(tb), fw = [-sin(st.yaw), -cos(st.yaw)], lf = [fw[1], -fw[0]];
  const w = { x: st.x + fw[0] * 1.05 + lf[0] * side, z: st.z + fw[1] * 1.05 + lf[1] * side }, yaw = st.yaw + PI + .25 * Math.sign(side), Pp = A.posesFor(f), brace = A.addPose(Pp.ready, { lean: -.12, headPitch: .12 });
  const r0 = A.resolve(f, { x: w.x, z: w.z, yaw, y: GY }, brace), dir = [fw[0] + lf[0] * side * .9, fw[1] + lf[1] * side * .9];
  const fall = SW.knockdown(f, { at: tb, from: [w.x, w.z], dir, dist: 1.9, apex: .4, slide: .5, ground: GY, yaw, air: 10, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } });
  return { f, tb, w, yaw, brace, fall, idle: A.idle(81 + i, { base: brace, kinds: ['shiftFoot'], energy: 1, alive: 1.6 }) }; }); } finally { place(true); } }, []) ?? [];

// ---- the fight (SWORD_FIGHT's own machinery, as the battle test's fights use it: a script of keys per fighter, the pair stood by standCut / standFor)
// (round 02, B-01: the kits are solved with the group at the test's origin, as the fight is: solved with it turned, every guard, wrist and board normal was 90 degrees off;
// the Chief's axe is single-edged)
place(false);
const KC = SW.swordKit(chief, { hand: 'R', edge: true }), KH = SW.swordKit(haldor, { hand: 'R' }), KB = SW.swordKit(BORS, { hand: 'R', shield: true });
place(true);
function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
  const keys = []; let played = null;
  const body = () => { if (played) return played; const ph = SW.phrase(fig, keys, { t0, life: SW.breath(seed, .6), leads });
    const Ks = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < Ks.length; i++) if (Ks[i].f > Ks[i - 1].f && Ks[i].pose !== Ks[i - 1].pose) all.push({ from: t0 + Ks[i - 1].f * FR, to: t0 + Ks[i].f * FR, ease: Ks[i].ease ?? 'smooth' });
    return (played = SW.keepBlade(fig, ph, all)); };
  const api = {
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
    keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
    cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top, rebound = false } = {}) {
      const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) };
      if (!rebound) keys.push(...SW.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } }));
      else keys.push(...SW.blowKeys(c, f, { from, then: c.hit, stopped: true, hold, press: 0, frames: { settle: 0, ...fr } }).slice(0, -1), { f: f + hold + 5, pose: A.addPose(c.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), ease: 'out', name: 'rebound' }, { f: f + hold + 5 + settle, pose: then, ease: 'smooth', name: 'end' });
      return api; },
    blow(b, f, o) { keys.push(...SW.blowKeys(b, f, o)); return api; },
    pose: t => body()(t),
    perf(mark) { const fw = SW.footwork(fig, body(), mark, { from: t0, to }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; },
  };
  return api;
}
const FA = S.clang, fa = n => FA + n * FR, nOf = t => Math.round((t - FA) * FPS), TO = S.haldorEnd;
const F_CL = nOf(E.CLANG), F_BEAT = nOf(E.BEAT), F_BASH = nOf(E.BASH);
const L = { ground: GY, show: (fig, p, mark, at) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, at) };
// the buckle as a board (INVENTIONS I-1: only the target moves): a box on the gold plate, its face out of his belly, 24 x 18 cm
let buckleMesh = null; haldor.traverse(o => { if (!buckleMesh && o.name === 'gold buckle') buckleMesh = o; });
const BUCKLE = new T.Object3D(); BUCKLE.name = 'buckle as a board'; BUCKLE.rotation.x = PI / 2; buckleMesh?.add(BUCKLE);
const BUCKLE_B = { half: [.12, .09], face: -.02 };
const onBuckle = fn => { const was = haldor.props.shield; haldor.props.shield = BUCKLE; try { return fn(); } finally { haldor.props.shield = was; } };
const segD2 = (c, a, b) => { const ab = [b.x - a.x, b.z - a.z], L = ab[0] * ab[0] + ab[1] * ab[1] || 1, k = clamp(((c.x - a.x) * ab[0] + (c.z - a.z) * ab[1]) / L); return hypot(a.x + ab[0] * k - c.x, a.z + ab[1] * k - c.z); };
// (a waypoint round c on the open side when the walk from a to b passes within r of it: Bors goes round Haldor, never through him)
const around = (a, b, c, r) => { if (segD2(c, a, b) >= r) return null; const ab = [b.x - a.x, b.z - a.z], n = hypot(...ab) || 1, pp = [-ab[1] / n, ab[0] / n], m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, sd = Math.sign((m.x - c.x) * pp[0] + (m.z - c.z) * pp[1]) || 1; return { x: c.x + pp[0] * sd * (r + .25), z: c.z + pp[1] * sd * (r + .25) }; };
const FIGHT = tryP('the fight', () => { place(false);
  try {
    const HIGH = KH.high, hm = { x: HM[0], z: HM[1] };
    // (1) the Chief's level cut laid across the buckle (S6 on a board, `rebound`): the first height at which it lands on it
    let cutC = null, st1 = null;
    for (const tall of [.5, .46, .54, .42, .58, .38, .62]) { const c = KC.cut('level', { close: true, tall }), r = onBuckle(() => SW.standCut(chief, c, haldor, { on: 'board', board: BUCKLE_B, taking: HIGH, stay: 'target', mark: hm, line: LINE_CH, at: E.CLANG, ...L }));
      if (!st1 || (r.lands && !st1.lands) || (!st1.lands && (r.depth ?? -9) > (st1.depth ?? -9))) { cutC = c; st1 = r; } if (st1.lands) break; }
    const CM = { x: st1.attacker.x, z: st1.attacker.z }, HMk = { x: st1.target.x, z: st1.target.z };
    const back = (m, u, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k });
    // (round 02, B-02/B-03: he recoils off the rebound, 1 m in a third of a second, and staggers on to 1.45 m: the grin is clear of him)
    const CMr = back(CM, LINE_CH, 1.45);
    // (2) the golden sword on his axe where he stands stunned (S4: thrown aside): Haldor's diagonal onto the axe held low before him
    let cutH = null, st2 = null;
    for (const [plane, tall] of [['diagonal', .7], ['diagonal', .55], ['level', .5], ['diagonal', .85], ['level', .4], ['rising', .5]]) { for (const parry of ['low', 'high', 'upright']) { const c = KH.cut(plane, { tall });
      const r = SW.standCut(haldor, c, chief, { on: 'blade', parry, mark: CMr, stay: 'target', line: [-LINE_CH[0], -LINE_CH[1]], at: E.BEAT, ...L });
      if (!st2 || (r.lands && !st2.lands) || (!st2.lands && (r.depth ?? -9) > (st2.depth ?? -9))) { cutH = c; st2 = { ...r, plane, parry }; } if (st2.lands) break; } if (st2.lands) break; }
    const H2 = { x: st2.attacker.x, z: st2.attacker.z }, held = st2.taking ?? KC.low;
    // (3) the bash (S7): Bors's board into him from Haldor's right; he is thrown down along it
    const UB = rot([-LINE_CH[0], -LINE_CH[1]], .9);
    const flung = A.addPose(SW.armed(chief, KC.guard, { toward: [1, -.25, .35], extend: .95, blade: [.6, .2, .7] }), { twist: .25, lean: -.08 });
    const stunned = A.addPose(flung, { lean: -.06, headPitch: -.15 });
    let st3 = null; for (const aim of [false, true]) { for (const off of [0, .1, -.1, .2, -.2]) { const r = SW.standFor(BORS, KB.blows.bash.hit, chief, { taking: stunned, with: 'board', bite: -.005, stay: 'target', mark: CMr, aim, off, line: UB, at: E.BASH, ...L });
      if (!st3 || (r.lands && !st3.lands) || (!st3.lands && (r.depth ?? -9) > (st3.depth ?? -9))) st3 = { ...r, aim, off }; if (st3.lands) break; } if (st3.lands) break; }
    const BBm = { x: st3.attacker.x, z: st3.attacker.z };
    const yC1 = facing(HMk.x - CM.x, HMk.z - CM.z), yC2 = facing(-UB[0], -UB[1]), yH = facing(CM.x - HMk.x, CM.z - HMk.z), yB = facing(UB[0], UB[1]);
    const end = nOf(TO) + 30;
    // (round 02, B-02: nobody holds still for more than 8 frames: between the blows each man shifts his weight, breathes and moves his head, on his own beat, every 7 frames)
    const alive = (sc, pose, f0, f1, seed, amp = 1) => { for (let f = f0 + 7, n = 0; f < f1 - 3; f += 7, n++) sc.key(f, A.addPose(pose, { lean: .025 * amp * sin(n * 1.7 + seed), spine: .02 * amp * sin(n * 2.3 + seed), headYaw: .08 * amp * sin(n * 1.1 + seed * 2), hips: [0, 0, .012 * amp * sin(n * 2.9 + seed)] }), 'smooth'); return sc; };
    // the Chief: on his mark before Haldor, the lunge in two steps to the cut, the rebound and the recoil, stunned; the axe thrown out of his hand; he turns to Bors, is bashed
    const mC = SW.markPath([{ f: 0, ...back(CM, LINE_CH, 1.5), yaw: yC1 }, { f: F_CL - 14, ...back(CM, LINE_CH, 1.5), yaw: yC1 }, { f: F_CL - 3, ...CM, yaw: yC1, ease: 'in' },
      { f: F_CL + 2, ...CM, yaw: yC1 }, { f: F_CL + 12, ...back(CM, LINE_CH, 1.0), yaw: yC1, ease: 'out' }, { f: F_CL + 28, ...CMr, yaw: yC1, ease: 'smooth' }, { f: F_BEAT + 4, ...CMr, yaw: yC1 },
      { f: F_BASH - 8, ...CMr, yaw: yC2, ease: 'smooth' }, { f: F_BASH, ...CMr, yaw: yC2 }, { f: end, ...CMr, yaw: yC2 }], { t0: FA });
    const sway = A.addPose(held, { lean: -.07, headPitch: -.1 }), out = A.addPose(flung, { lean: -.04 });
    const sC = script(chief, FA, fa(end), 21).key(0, KC.guard); alive(sC, KC.guard, 0, F_CL - 10, 1.1, 1.2);
    sC.key(F_CL - 10, KC.guard).cut(cutC, F_CL, { from: KC.guard, then: held, rebound: true, hold: 2, settle: 6, wind: 6, top: 2 }).key(F_CL + 20, sway, 'smooth');
    alive(sC, sway, F_CL + 20, F_BEAT - 2, 2.3, 1.6);
    sC.key(F_BEAT - 1, held).key(F_BEAT + 3, flung, 'out', 'thrown aside').key(F_BEAT + 12, out, 'smooth'); alive(sC, out, F_BEAT + 12, F_BASH - 4, 3.1, 1.4);
    sC.key(F_BASH - 3, stunned, 'smooth').key(F_BASH, stunned).key(end, stunned);
    // Haldor: in from his run to his mark, his sword up (he was coming in to strike); the axe takes him at the belt: a jolt. The grin: he laughs in his body on "Ha!"
    // (shoulders and head thrown back twice) and lives through "Still undefeated!"; a step in and the beat on the axe; after the bash, beside Bors
    const runAt = (off, fb) => { const v = off?.track?.(FA); return v ? { x: v.x, z: v.z } : fb; }, hS = runAt(offH, back(HMk, [-LINE_CH[0], -LINE_CH[1]], .7)), nH = min(F_CL - 4, max(9, Math.round(hypot(hS.x - HMk.x, hS.z - HMk.z) / 3.2 * FPS)));
    const sp = (() => { const p = [-UB[1], UB[0]], sd = Math.sign((H2.x - BBm.x) * p[0] + (H2.z - BBm.z) * p[1]) || 1; return [p[0] * sd, p[1] * sd]; })();
    const BBf = { x: BBm.x + UB[0] * .5, z: BBm.z + UB[1] * .5 }, H3 = { x: BBf.x + sp[0] * 1.35 - UB[0] * .35, z: BBf.z + sp[1] * 1.35 - UB[1] * .35 };
    const mH2 = SW.markPath([{ f: 0, ...hS, yaw: yH }, { f: nH, ...HMk, yaw: yH, ease: 'out' }, { f: F_BEAT - 16, ...HMk, yaw: yH }, { f: F_BEAT - 1, ...H2, yaw: yH, ease: 'in' }, { f: F_BASH + 10, ...H2, yaw: yH },
      { f: F_BASH + 34, ...H3, yaw: facing(UB[0], UB[1]), ease: 'smooth' }, { f: end, ...H3, yaw: facing(UB[0], UB[1]) }], { t0: FA });
    const jolt = A.addPose(HIGH, { hips: [0, -.02, .07], lean: .08, spine: .05 }), laugh = A.addPose(HIGH, { spine: -.07, lean: -.1, headPitch: -.16 }), fW = nOf(E.WIN);
    const sH = script(haldor, FA, fa(end), 22).key(0, HIGH); alive(sH, HIGH, 0, F_CL - 2, .7);
    sH.key(F_CL, HIGH).key(F_CL + 2, jolt, 'out', 'the axe on his buckle').key(F_CL + 10, HIGH, 'smooth'); alive(sH, HIGH, F_CL + 10, fW, 1.9);
    sH.key(fW, HIGH).key(fW + 3, laugh, 'out').key(fW + 7, A.addPose(HIGH, { lean: -.03 }), 'smooth').key(fW + 10, laugh, 'out').key(fW + 15, HIGH, 'smooth'); alive(sH, HIGH, fW + 15, F_BEAT - 9, 4.2, 1.3);
    sH.key(F_BEAT - 9, HIGH).cut(cutH, F_BEAT, { from: HIGH, then: cutH.through ?? KH.guard, hold: 3, settle: 8, wind: 5 }).key(F_BEAT + 30, KH.guard, 'smooth'); alive(sH, KH.guard, F_BEAT + 30, end, 5.3);
    sH.key(end, KH.guard);
    // Bors: from where he lands to beside Haldor, then round him (never through him) and in on the bash; he follows it up half a step and stands braced
    const BW = at2(HM, -1.4, -1.6), bw = { x: BW[0], z: BW[1] };
    const bS = runAt(offB, bw), nB = max(9, Math.round(hypot(bS.x - bw.x, bS.z - bw.z) / 3.0 * FPS)), via = around(bw, BBm, H2, 1.1);
    const mB2 = SW.markPath([{ f: 0, ...bS, yaw: yB }, { f: nB, ...bw, yaw: yB, ease: 'out' }, { f: F_BASH - 18, ...bw, yaw: yB }, ...(via ? [{ f: F_BASH - 9, ...via, yaw: yB, ease: 'smooth' }] : []), { f: F_BASH - 1, ...BBm, yaw: yB, ease: 'in' },
      { f: F_BASH + 12, ...BBm, yaw: yB }, { f: F_BASH + 24, ...BBf, yaw: yB, ease: 'smooth' }, { f: end, ...BBf, yaw: yB }], { t0: FA });
    const sB = script(BORS, FA, fa(end), 23).key(0, KB.takes.braced); alive(sB, KB.takes.braced, 0, F_BASH - 8, 6.1);
    sB.key(F_BASH - 8, KB.takes.braced).blow(KB.blows.bash, F_BASH, { from: KB.takes.braced, then: KB.takes.braced, hold: 4, frames: { settle: 6 } }); alive(sB, KB.takes.braced, F_BASH + 14, end, 7.7);
    sB.key(end, KB.takes.braced);
    const C = sC.perf(mC), H = sH.perf(mH2), B = sB.perf(mB2);
    // thrown flat on his back (a bash throws a man: SW.throwDown), on a visible arc (10 frames in the air), lying until the flight shot, then up (S8) into a crouch of fear, and he runs
    const SCARED = A.addPose(A.posesFor(chief).ready, { lean: .2, headPitch: -.1, hips: [0, -.06, .05] });
    const lie = max(10, Math.round((S.flight + .3 - (E.BASH + 10 * FR)) * FPS));
    const thrown = SW.throwDown(chief, { kind: 'bash', on: 'body', weight: 2 }, { at: E.BASH, from: [CMr.x, CMr.z], dir: UB, dist: 1.9, apex: .45, air: 10, slide: .5, ground: GY, yaw: yC2, from0: C(E.BASH), lie, rise: { knees: 7, feet: 7, into: SCARED } });
    const SPOT = thrown.spot, CR = unit(SPOT, [80, 25]);
    // (round 02, B-05: his run is turned off the crags' line until it passes Bors and Haldor by 2 m or more over its first 8 m)
    const clearRun = d => { let m = 9; for (let k = 0; k <= 8; k += .5) { const p = { x: SPOT[0] + d[0] * k, z: SPOT[1] + d[1] * k }; for (const q of [BBf, H3]) m = min(m, hypot(p.x - q.x, p.z - q.z)); } return m; };
    let RUN_DIR = UB; for (const a of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) { const d = rot(CR, a); if (clearRun(d) >= 2.0) { RUN_DIR = d; break; } }
    const tUp = thrown.land + (lie + 14) * FR, t0r = max(tUp + .25, E.RUN - .2);
    const runC = route([[t0r, SPOT[0], SPOT[1], { yaw: yC2 }], [t0r + .9, SPOT[0] + RUN_DIR[0] * 4.0, SPOT[1] + RUN_DIR[1] * 4.0], [t0r + 13, SPOT[0] + RUN_DIR[0] * 71.8, SPOT[1] + RUN_DIR[1] * 71.8]], { leg: chief });
    return { C, H, B, thrown, runC, tUp, t0r, CM, CMr, HMk, BBm, BBf, H2, H3, RUN_DIR, clear: +clearRun(RUN_DIR).toFixed(2), via, st1: { lands: st1.lands, depth: +(st1.depth ?? 0).toFixed(3), point: st1.point }, st2: { lands: st2.lands, depth: +(st2.depth ?? 0).toFixed(3), plane: st2.plane, parry: st2.parry }, st3: { lands: st3.lands, depth: +(st3.depth ?? 0).toFixed(3), aim: st3.aim, off: st3.off }, nH, nB, UB, SPOT };
  } finally { place(true); } });
const CHIEF_WHO = A.groupRun(3, 91)[0];
// the axe thrown aside (round 02, B-06): a twin of it on cineActing.dropPath from the frame it leaves his hand, into the snow; the Chief is empty-handed after
const AXE_TWIN = chief.props.weapon ? chief.props.weapon.clone(true) : null; if (AXE_TWIN) { AXE_TWIN.name = 'the Chief\'s axe, thrown'; AXE_TWIN.visible = false; scene.add(AXE_TWIN); }
const DROP_AT = E.BEAT + 2 * FR;
let AXE_DROP = null;
function fightAt(t) { if (!FIGHT) return; const { C, H, B, thrown, runC, t0r } = FIGHT;
  if (t >= FA - 1e-6) { play(haldor, H(t), t); play(BORS, B(t), t); }
  if (chief.props.weapon) chief.props.weapon.visible = !(t >= DROP_AT && AXE_DROP);
  if (t < E.BASH) { play(chief, C(t), t); return; }
  if (t < t0r) { const p = thrown(t), { x, z, yaw, y, lie, airborne, fly, kneel, skid, ...rest } = p; act(chief, { x, z, yaw, y: y ?? GY }, t, { ...rest, ...(lie ? { lie } : {}), ...(fly !== undefined ? { fly } : {}), y: y ?? GY }); chief.visible = true; return; }
  const g = runC(t); if ((g.stride ?? 0) > .03) act(chief, { ...g, y: GY }, t, { ...A.runStyle(g, { who: CHIEF_WHO }), y: GY }); else play(chief, { ...A.posesFor(chief).ready, x: g.x, z: g.z, yaw: g.yaw }, t); chief.visible = true; }
function axeAt(t) { if (!AXE_TWIN) return; const p = AXE_DROP && t >= DROP_AT && t < S.rout ? AXE_DROP(t) : null; AXE_TWIN.visible = !!p; if (p) { AXE_TWIN.position.copy(p.pos); AXE_TWIN.quaternion.copy(p.quat); } }
// before the fight: the Chief among the broken raiders, his axe in his guard, watching the riders come in
const chiefWait = A.idle(93, { base: KC.guard, kinds: ['shiftFoot', 'glance'], energy: 1, alive: 1.6 });
function ownAt(t) {
  // the two horses and the men on them (the dismount: HORSE S14), the Chief, the two Bors rides down
  if (t < FA) { rideDraw(t, BH, BORS, mB, pathB, offB); rideDraw(t, HH, haldor, mH, pathH, t >= S.dismount - 2.4 ? offH : null); if (t < S.dismount - 1e-6) haldor.visible = HH.visible = false;   /* (he is there from the cut to his own shot; from 2.4 s before it he popped in beside Bors, 6.7 m from the lens) */ }
  else { for (const [h, p] of [[HH, pathH], [BH, pathB]]) if (h && p) { h.visible = true; h.pose(p.at(t)); } }
  if (t < FA && FIGHT) { const c = FIGHT.C(FA), p = { ...chiefWait(t), x: c.x, z: c.z, yaw: c.yaw }; play(chief, p, t); }
  fightAt(t);
  for (const v of VICTIMS) { v.f.visible = true; if (t < v.tb) play(v.f, { ...v.idle(t), x: v.w.x, z: v.w.z, yaw: v.yaw }, t); else { const p = v.fall(t), { x, z, yaw, y, lie, airborne, fly, skid, ...rest } = p; act(v.f, { x, z, yaw, y: y ?? GY }, t, { ...rest, ...(lie ? { lie } : {}), ...(fly !== undefined ? { fly } : {}), y: y ?? GY }); } }
}
// the copies the clip's own shots leave out: every man of the test who stands within reach of the riders' paths, the fight or the lenses' near ground during them
const ownKeep = () => { if (KEEP_X) return KEEP_X; KEEP_X = new Set(); const pts = [];
  for (let t = S.borsRide - .5; t <= S.flight + 4.6; t += .25) for (const p of [pathB, pathH]) if (p) { const s = p.sample(t); pts.push([s.x, s.z, 2.6]); }
  if (FIGHT) { pts.push([FIGHT.CM.x, FIGHT.CM.z, 5.5], [FIGHT.HMk.x, FIGHT.HMk.z, 4.5], [FIGHT.BBm.x, FIGHT.BBm.z, 4], [FIGHT.SPOT[0], FIGHT.SPOT[1], 4.5]); for (let k = 0; k <= 24; k += 1.5) pts.push([FIGHT.SPOT[0] + FIGHT.RUN_DIR[0] * k, FIGHT.SPOT[1] + FIGHT.RUN_DIR[1] * k, 2.6]); }
  for (const m of W.BATTLE.men ?? []) for (const u of [S.borsRide, S.dismount, S.clang, S.flight, S.flight + 4].map(t => W.WARP(mOf(t)))) { const w = W.BATTLE.state(m.idx, u); if (w && !w.hidden && pts.some(([x, z, r]) => hypot(w.x - x, w.z - z) < r)) { KEEP_X.add(m.id); break; } }
  return KEEP_X; };

// ---- the copies in the own shots (round 02, S-04/M-03, B-07: the test's world stands on a slow window there): on the clip's own clock, the Qi foot each brandish on
// his own beat (T S46's brandish) or breathe and look about; the broken raiders in view run for the crags as T S44's CS.fleeing has them (5.6-6.4 m/s, each his own heading
// and start, a third looking back once); T's rearing rider (S43) is out of the own shots, where he would hang in the air
const CRAGS = [80, 25];
function liveCopy(f, s, u, h1) {
  if (!OWN_NOW || s.dead) return; const c = NOW, h2 = ((Number(String(s.id).replace(/\D/g, '')) || 0) * 7919 % 101) / 101;
  if (/^qi/.test(u) && !/arch/i.test(u)) { const b = sin(c * (1.3 + .9 * h1) + h2 * 9);
    if (h2 < .4) { f.brandish = max(f.brandish ?? 0, clamp(b * 1.8 - .5)); f.expr = ['fierce', 'angry', 'stern'][Math.floor(h2 * 7.5) % 3]; }
    f.lean = (f.lean ?? 0) + .03 * sin(c * (.9 + .5 * h1) + h2 * 5); f.headYaw = (f.headYaw ?? 0) + .35 * sin(c * (.35 + .3 * h2) + h1 * 7); f.headPitch = (f.headPitch ?? 0) + .05 * sin(c * (1.1 + h1) + h2); return; }
  if (/^rd/.test(u)) { const t0 = S.borsRide - .4 + 1.8 * h2, k = c - t0; if (k <= 0) return;
    const C0 = S5, a = Math.atan2(f.z - C0[1], f.x - C0[0]), b = Math.atan2(CRAGS[1] - f.z, CRAGS[0] - f.x), hd = b + .6 * sin(a - b) + (h1 - .5) * .5, vmax = 5.6 + .8 * h1, v = vmax * min(1, k / .5);
    const run = runRound(toYan(f.x, f.z), [sin(hd), -cos(hd)], vmax * max(0, k - .25), h1, h2), dx = -run.dir[1], dz = run.dir[0];   // (2026-12-22: round Yan's castle, not through it)
    for (const n of ['armR', 'armRz', 'elbowR', 'armL', 'elbowL', 'wristR', 'wristL', 'attack', 'fighting', 'blowAt', 'crouch']) delete f[n];
    [f.x, f.z] = toTest(run.x, run.z); f.yaw = Math.atan2(-dx, -dz); f.speed = v; f.stride = strideOf(v); f.phase = h1 * 6.28 + PI * cadence(v) * k; f.guard = 0; f.lean = .12;
    f.expr = h2 < .4 ? 'fear' : h2 < .7 ? 'shock' : 'pain'; if (h2 < .33) f.headYaw = (h2 < .17 ? 1 : -1) * .9 * clamp(sin(c * (1.3 + h2) + h2 * 9) * 2.5 - 1.2); else f.headYaw = 0; }
}
// ================================================================== the bearers (the test's coordinates)
function groupAt(t, u) { BEARERS.forEach((f, i) => { const [x, z] = BEAR_AT[i]; act(f, { x, z, yaw: -PI / 2, y: GY }, u, { ...idle.bearers[i](t), y: GY }); f.visible = true; }); }

// ================================================================== faces (FACIAL S1 and S4; the lines lip-synced on the faces that say them)
const actors = { aaron, haldor, bors: BORS, chief, rv1, rv2, g0, g1, g2, g3, g4, g5 };
const AWE = { ...EMO.notice, mouthOpen: .12 }, BLAZE = { ...EMO.fury, lidU: 0, lidL: .05, mouthOpen: .05, teeth: .4 }, FURY_TALK = { ...EMO.fury, mouthOpen: .12, teeth: .6 };
const SET = { ...EMO.resolve, mouthOpen: 0, smile: -.2 }, GRIN = { ...EMO.joy, lidU: .06, lidL: .1, mouthOpen: .4, smile: 1, teeth: 1 }, GRIN_TALK = { ...EMO.joy, lidU: .06, lidL: .1, mouthOpen: .14, smile: 1, teeth: 1 };   // (round 02, B-03: the joy's eyes kept open under the helmet)
const SNARL = { ...EMO.fury, mouthOpen: .6, teeth: 1 }, STUNNED = { ...EMO.surprise, mouthOpen: .45 }, PAIN = { ...EMO.pain }, TERROR = { ...EMO.fear }, FEAR_TALK = { ...EMO.fear, mouthOpen: .15 };
const look = f => () => headOf(f);
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { aaron: AWE, haldor: SET, bors: SET, chief: SNARL, rv1: SNARL, rv2: { ...EMO.alarm } },
  beats: [
    { who: 'aaron', t: S.aaronSees, emotion: { ...EMO.calm, mouthOpen: 0 }, amount: .8, look: () => P(112, 3.2, -40) },
    { who: 'aaron', t: E.SEES, emotion: AWE, amount: 1, look: () => SEE_AT, snap: true, blink: false },                     // FACIAL S1's jolt: his eyes go to Qi's riders coming round (the eyes first)
    { who: 'aaron', t: E.SEES + .3, emotion: { ...EMO.alarm }, amount: .8, look: () => SEE_AT, tempo: 1 },                   // the brows and the mouth after them
    { who: 'aaron', t: E.SEES + .6, emotion: BLAZE, amount: 1, look: () => SEE_AT, tempo: 1, blink: false },                // then the face: his eyes blaze, wide open
    { who: 'aaron', t: S.sally, emotion: BLAZE, amount: 1, look: () => headOf(raiderB) },
    { who: 'rv1', t: S.borsRide, emotion: { ...EMO.alarm, mouthOpen: .5 }, amount: 1, look: look(BORS) },
    { who: 'rv2', t: S.borsRide, emotion: { ...EMO.fear }, amount: 1, look: look(BORS) },
    { who: 'haldor', t: S.dismount, emotion: SET, amount: 1, look: look(chief) },
    { who: 'chief', t: S.dismount, emotion: SNARL, amount: 1, look: look(haldor) },
    { who: 'chief', t: E.CLANG + .1, emotion: STUNNED, amount: 1, look: look(haldor), tempo: 1 },                          // stunned: the axe bounced
    { who: 'haldor', t: E.CLANG + .25, emotion: GRIN, amount: 1, look: look(chief), tempo: 1 },                            // the grin, wide
    { who: 'chief', t: E.BASH + .05, emotion: PAIN, amount: 1, look: look(BORS), tempo: 1 },
    { who: 'bors', t: E.BASH - .3, emotion: SNARL, amount: .9, look: look(chief) },
    { who: 'chief', t: S.flight + .2, emotion: TERROR, amount: 1, look: look(haldor), tempo: 1 },                          // up, terrified
    { who: 'haldor', t: S.flight, emotion: { ...GRIN, mouthOpen: .15 }, amount: .8, look: look(chief) },
    { who: 'chief', t: E.RUN + .05, emotion: TERROR, amount: 1, look: look(haldor), tempo: 1 },                              // he looks back once as he runs
    // (round 02, M-08: the garrison's battle cries, each man his own face, beat and look)
    ...garrison.map((g, i) => ({ who: 'g' + i, t: SALLY_T0[i] - .25, emotion: { ...EMO.fury, mouthOpen: .55 + .1 * (i % 3), browY: -.6 - .05 * i, lidU: .1 + .04 * (i % 2) }, amount: .8 + .04 * i, look: () => headOf(raiderB), tempo: 1 })),
    ...garrison.map((g, i) => ({ who: 'g' + i, t: SALLY_T0[i] + .9 + .1 * i, emotion: { ...(i % 2 ? EMO.fury : EMO.resolve), mouthOpen: [.25, .7, .15, .6, .35, .8][i], teeth: 1 }, amount: .9, look: () => P(112, 3.2, -40) })),
  ],
  lines: [{ ...LINES[0], who: 'aaron', emotion: FURY_TALK, amount: 1, look: () => POINT_AT }, { ...LINES[1], who: 'bors', emotion: FURY_TALK, amount: 1, look: () => P(140, 3, -36) },
    { ...LINES[2], who: 'haldor', emotion: GRIN_TALK, amount: 1, look: look(chief) }, { ...LINES[3], who: 'chief', emotion: FEAR_TALK, amount: 1, look: () => FIGHT ? mg.localToWorld(V(FIGHT.SPOT[0] + FIGHT.RUN_DIR[0] * 40, GY + 1.6, FIGHT.SPOT[1] + FIGHT.RUN_DIR[1] * 40)) : headOf(haldor) }] });   // (round 02, B-05: his shout forward, at the lens ahead of him)
const FACES = { aaronSees: ['aaron'], aaronPoint: ['aaron'], sally: ['aaron', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5'], borsRide: ['bors', 'rv1', 'rv2'], dismount: ['haldor', 'bors', 'chief'], clang: ['haldor', 'chief'], grin: ['haldor', 'chief'],
  throwOff: ['haldor', 'chief'], bash: ['bors', 'chief', 'haldor'], flight: ['chief', 'haldor', 'bors'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .4 }); }

// ================================================================== the directors: the test's at the test's second (mOf); the gate and the riders' own on the clip's clock
const FACED = [...W.ALL_FIGS, ...MINE, ...GROUP_MINE];
const directors = { battle: t => { NOW = t; const u = mOf(t), sid = CUT.findLast(s => t >= s.at - 1e-6)?.id; OWN_NOW = OWN_SHOTS.includes(sid); if (OWN_NOW) ownKeep();
  place(false); try { W.directors.battle(u); groupAt(t, u); if (t >= S.borsRide - 1e-6 && t < S.rout) ownAt(t); else for (const v of VICTIMS) v.f.visible = false;
    if (OWN_NOW) { const R0 = W.GEO.rear?.(); for (const o of [R0?.horse, R0?.rider]) if (o) o.visible = false; } } finally { place(true); }
  axeAt(t);
  gateAt(t);
  if (FACES[sid]) applyFaces(t, FACES[sid]);
  keepFaceSteps(FACED);   // (2026-12-24: the layers' watch put Haldor's whites, pupils and mouth behind his skin)
} };
const reset = t => { NOW = t; place(false); try { W.reset(mOf(t)); } finally { place(true); } };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); scene.updateMatrixWorld(true); };

// ================================================================== the light: the test's low sun at dawn (turned with the field)
let lastK = null;
const light = () => { if (lastK) return; lastK = 'dawn'; stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, LIGHT_DAWN, 'e3Yan'); };

// ================================================================== the lenses: the test's own through the group (testLens); the clip's own are the camera skill's calls
const testLens = id => t => { place(false); let c; try { c = W.CAMS[id](mOf(t)); } finally { place(true); } return camW(c); };
const HAZE = { start: 3.5, reach: 180 };
const GATE_DAWN = { sun: { ...SUN, shadow: .55 }, ambient: { sky: '#e6c2b4', ground: '#f2dcc6', intensity: .95 }, bounce: { color: '#ffcf9e', intensity: .55, az: 12, el: -12 }, exposure: 1.2 };
const lookOf = (id, subject) => T_SHOT[id] ? { haze: HAZE, air: { strength: .06 }, ...W.LOOK(subject, T_SHOT[id]), sun: SUN }
  : { name: 'natural', time: 'dusk', sun: SUN, subject, side: 'face', expose: true, haze: HAZE, air: { strength: .06 }, ...(GATE_SHOTS.includes(id) ? GATE_DAWN : {}) };
const held = (c, at, o = {}) => pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: at, rate: .05, arc: 1.2, ...o });
// ---- Aaron's two (clip 3's way: frameFor from the first side from which neither the gate, a guard nor his own arm is between the lens and his eyes)
const solidAt = p => { for (const [dx, dz] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) if (stage.world.getVoxel(Math.floor(p.x + dx), Math.floor(p.y), Math.floor(p.z + dz))) return true; return false; };
const RAY = new T.Raycaster(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const clearOf = (pos, targets, objs) => targets.every(q => { for (let k = 0; k <= .9; k += .045) if (solidAt(pos.clone().lerp(q, k))) return false;
  const d = q.clone().sub(pos), Ld = d.length(); RAY.set(pos, d.normalize()); RAY.far = max(.05, Ld - .1); return !RAY.intersectObjects(objs.filter(Boolean), true).some(h => !h.object.isPoints && !h.object.isSprite && shown(h.object)); });
const AARON_BLOCKS = [sets.gate, ...garrison];
const aaronLens = (base, opts, also = () => []) => { for (const o of opts) { const c = frameFor(aaron, { ...base, ...o }); if (clearOf(c.pos, [eyesOf(aaron), ...also()], AARON_BLOCKS)) return { ...c, side: JSON.stringify(o) }; } return { ...frameFor(aaron, { ...base, ...opts[0] }), side: 'none clear' }; };
const segDist = (h, a, b) => { const ab = b.clone().sub(a), k = clamp(h.clone().sub(a).dot(ab) / ab.lengthSq()); return a.clone().addScaledVector(ab, k).distanceTo(h); };
const PICK_WHY = [];
// (round 02, M-01/S-13: no lens from over his head, and one step wider: the hood stays in the frame)
const FACE_OPTS = ['eye', 'chest'].flatMap(height => [25, 15, 35, -15, -25, 45, -40].map(side => ({ side, height })));
poseAt(E.BLAZE); const seesC = aaronLens({ size: 1.55, fov: 26, tilt: 3 }, FACE_OPTS);
// ---- the point (round 02, S-02/B-07: ARM G3, the lens square to the point's line, chest-high, the pointing hand in the frame: the arm and the bow run out across it toward
// the raiders and his face is in three-quarter; side by side until neither the gate, a guard, nor the bow in his pointing hand is between the lens and his mouth)
const mouthOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .1, -.27)); };
const bowPts = () => { const h = aaron.handL.getWorldPosition(V(0, 0, 0)); return [-.6, -.3, 0, .3, .6].map(k => h.clone().add(V(0, k, 0))); };
const POINT_OPTS = [55, -55, 65, -65, 45, -45, 75, -75, 35, -35].map(side => ({ side, height: 'chest' }));
const headFwd = f => { const q = f.head.getWorldQuaternion(new T.Quaternion()); return V(0, 0, -1).applyQuaternion(q).setY(0).normalize(); };
const faceTo = (pos, f, m) => { const p = f.head.getWorldPosition(V(0, 0, 0)), d = pos.clone().sub(p).setY(0).normalize(); return d.dot(headFwd(f)) > m; };
// (round 02: he stands in the gate's inner lane among the garrison, so the lens is searched on rings round his head, 1.8-3.2 m out, every 10 degrees, chest- and
// mouth-high: never in the masonry, the gate not between it and his eyes and mouth, no man of the garrison within 0.3 m of those lines, his face's own side to it;
// before his face in three-quarter (G3's own lens is over the shoulder, the face away: the line needs the face); the most nearly square to the point's line wins, the bow in the pointing hand clear of his mouth by 0.15 m before any that is not)
poseAt(E.POINT + .6); const pointC = (() => { const W0 = o => o.getWorldPosition(V(0, 0, 0)), hd = W0(aaron.head), hn = W0(aaron.handL), sh = W0(aaron.chest), pd = hn.clone().sub(sh).setY(0).normalize();
  // (b9: the jab lifts the arm across his mouth after the first frame tried: every test is made on six frames of the point's hold and the line, 3.3-5.5)
  // (b10: the forearm's middle crossed his mouth: the whole arm, shoulder to hand, is sampled, and kept 0.2 m off the line to the mouth)
  const snaps = [.3, .6, 1.0, 1.5, 2.0, 2.5].map(k => { poseAt(E.POINT + k); return { ey: eyesOf(aaron), m: mouthOf(aaron), hd: W0(aaron.head), fw: headFwd(aaron),
    arm: (() => { const S0 = W0(aaron.armL ?? aaron.chest), E0 = W0(aaron.foreL ?? aaron.handL), H0 = W0(aaron.handL); return [...bowPts(), ...[0, .25, .5, .75, 1].flatMap(k => [S0.clone().lerp(E0, k), E0.clone().lerp(H0, k)])]; })(), gp: garrison.filter(g => g.visible !== false).flatMap(g => [g.head, g.chest, g.hips].map(W0)) }; });
  poseAt(E.POINT + .6); const why = { wall: 0, back: 0, gate: 0, man: 0, boards: 0 }; let best = null;
  for (const r of [2.2, 1.8, 2.7, 3.2]) for (let a = 0; a < 360; a += 10) for (const dy of [-.3, -.08, .25, .45]) { const dir = V(sin(a * PI / 180), 0, cos(a * PI / 180)), pos = hd.clone().addScaledVector(dir, r).add(V(0, dy, 0));
    if (solidAt(pos)) { why.wall++; continue; }
    if (snaps.some(n => pos.clone().sub(n.hd).setY(0).normalize().dot(n.fw) < .4)) { why.back++; continue; }
    if (snaps.some(n => !clearOf(pos, [n.ey, n.m], [sets.gate]))) { why.gate++; continue; }
    if (snaps.some(n => n.gp.some(q => segDist(q, pos, n.m) < .3 || segDist(q, pos, n.ey) < .3))) { why.man++; continue; }
    // (b11: a guard's board came across his mouth: the garrison's meshes, boards and arms and all, are cast against; a place they cross ranks after every clear one)
    const boards = snaps.every(n => clearOf(pos, [n.m], garrison)); if (!boards) why.boards++;
    const bow = snaps.every(n => n.arm.every(q => segDist(q, pos, n.m) > .2)), score = Math.abs(dir.dot(pd)) + (r < 2.2 ? .3 : .04 * (r - 2.2)) + (bow ? 0 : 1) + (boards ? 0 : 2) + .15 * Math.max(0, dy);
    if (!best || score < best.score) best = { pos, score, a, r, dy, bow }; }
  PICK_WHY.push('point ' + JSON.stringify(why) + (best ? ` a${best.a} r${best.r} dy${best.dy} sq${best.score.toFixed(2)} bow${best.bow}` : ' none'));
  if (!best) return { ...frameFor(aaron, { size: .9, fov: 34, side: 20, height: 'chest' }), side: 'none clear' };
  return { pos: best.pos, look: hd.clone().lerp(hn, .2), fov: 42, side: `ring a${best.a} r${best.r}` }; })();
// ---- the sally (round 02, S-03/B-08: ARCHERY S5's lens, waist-high before him and to his left, fov 44, roll .05, backing a little as he comes out to loose; at the loose it whips
// (CAMERA S11) along the arrow onto raiderB and lands on him as it goes in, narrowing to 20 degrees; CS.fewLens keeps five sharp: Aaron, then the struck man)
const SL = (a, p, y) => { const [x, z] = fireAt(a, p); return P(x, gyW(x, z) + y, z); };
const SALLY_L0 = SL(.9, -2.5, 1.15), SALLY_L1 = SL(1.4, -2.7, 1.12);
const sallyCam = t => { const k = sm(S.sally, E.LOOSE, t), pos = SALLY_L0.clone().lerp(SALLY_L1, k), g = aaronGo(min(t, E.LOOSE)), a = V(g.x, gyAt(g.x, g.z) + 1.35, g.z);
  const w = sm(E.LOOSE + .02, RB_HIT - .04, t), b = raiderB.chest.getWorldPosition(V(0, 0, 0)), o = sm(RB_HIT + 1.0, RB_HIT + 1.9, t); return { pos, look: a.lerp(b, w).add(V(0, -.25 * o, 0)), fov: 44 - 34 * w + 18 * o, roll: .05 * (1 - w) }; };
// ---- among the riders: framedShot on the posed figures (CAMERA S1/S5/S14/S18), impactCam on each blow
const W3 = p => p.toArray();
let IMPACTS = [];
const fs = (subject, keys, o = {}) => tryP('lens', () => framedShot({ pose: poseAt, subject, ease: true, keys, ...o }), null);
const EVERY = [...W.ALL_FIGS, ...(W.ALL_HORSES ?? []), ...GROUP_MINE, HH, BH].filter(Boolean), at0 = o => o.getWorldPosition(V(0, 0, 0));
const bodyPts = f => [f.head, f.chest, f.hips].filter(Boolean).map(at0);
const fwdOf = o => { const q = o.getWorldQuaternion(new T.Quaternion()); return V(0, 0, -1).applyQuaternion(q).setY(0).normalize(); };
const turnedTo = (pos, o, min = .25) => { const p = at0(o), d = pos.clone().sub(p).setY(0); return d.normalize().dot(fwdOf(o)) > min; };
const pickSide = (subject, key, sides, extra, faces = [], o = {}) => { let first = null; const why = [], times = o.times ?? [key.t], keysOf = o.keys ?? (side => [{ ...key, side }]);
  for (const side of sides) { const cam = fs(subject, keysOf(side)); if (!cam) continue; first ??= side; let bad = null;
    for (const t of times) { const c = cam(t); poseAt(t); if (!c?.pos) { bad = 'none'; break; } const others = EVERY.filter(x => !subject.includes(x) && (x.visible !== false));
      if (others.some(x => { const p = at0(x); return hypot(p.x - c.pos.x, p.z - c.pos.z) < (o.nearR ?? 2.2) && Math.abs(p.y - c.pos.y) < 2.5; })) { bad = `near@${t.toFixed(1)}`; break; }
      if (subject.flatMap(bodyPts).some(q => q.distanceTo(c.pos) < (o.close ?? 1.4))) { bad = `close@${t.toFixed(1)}`; break; }
      if (o.test && !o.test(c.pos)) { bad = `test@${t.toFixed(1)}`; break; }
      if (t === times[0] && !faces.every(([f, m]) => turnedTo(c.pos, f, m))) { bad = 'back'; break; }
      if (!clearOf(c.pos, [...subject.flatMap(bodyPts), ...extra()], others)) { bad = `hid@${t.toFixed(1)}`; break; } }
    why.push(`${side}:${bad ?? 'ok'}`); if (!bad) { PICK_WHY.push(why.join(' ')); return side; } }
  PICK_WHY.push(why.join(' ') + ' (none clear)'); return first ?? sides[0]; };
const bkAt = () => buckleMesh ? buckleMesh.getWorldPosition(V(0, 0, 0)) : headOf(haldor);
const lateral = pos => { const p = mg.worldToLocal(pos.clone()); return (p.x - B_STOP[0]) * L0[0] + (p.z - B_STOP[1]) * L0[1]; };
const PICK = {
  // (round 02, S-05/B-03: FACIAL S4 filmed as CAMERA S14, a tilted close-up from the front three-quarter, pushed in; no other man within 3 m of the lens)
  grin: pickSide([haldor], { t: S.grin + .6, size: 1.15, height: 'eye', fov: 32, tilt: 6 }, [-22, 22, -30, 30, -15, 15, -38, 38], () => [eyesOf(haldor), mouthOf(haldor)], [[haldor.head, .55]], { times: [S.grin + .1, S.grin + 1.2, S.grin + 2.4], nearR: 3.0 }),
  // (round 02, B-09/S-11: HORSE S12 `bowl8`'s lens, a low three-quarter from the front on Bors, on the side away from Haldor: his horse never crosses between the lens and Bors)
  ride: pickSide([BORS], { t: E.RIDE1 - .1, size: .56, height: 1.0, fov: 40, weapon: .3 }, [30, 38, 25, 45, 20, -30, -38], () => [], [[BORS.head, .45]],
    { keys: side => [0, 1.4, 2.8, 4.2].map(k => ({ t: S.borsRide + k, size: .56, height: 1.0, side, tilt: 0, fov: 40, weapon: .3 })), times: [S.borsRide + .3, E.RIDE1 - .1, E.RIDE2 - .1, S.dismount - .2], test: pos => lateral(pos) < -.5 }),
};
const rideC = fs([BORS], [0, 1.4, 2.8, 4.2].map(k => ({ t: S.borsRide + k, size: .56, height: 1.0, side: PICK.ride, tilt: 0, fov: 40, weapon: .3 })), { ease: false });   // (round 02, S-11: .42 -> .56, his face read at the gallop)
const offC = fs([haldor], [0, .9, 1.8, 2.8].map(k => ({ t: S.dismount + k, size: .34, height: 'waist', side: -80 + 18 * (k / 2.8), tilt: 0, fov: 40, weapon: .2 })), { ease: false });
const grinC = fs([haldor], [{ t: S.grin, size: 1.12, height: 'eye', side: PICK.grin, fov: 32, tilt: 6 }, { t: S.grin + 2.6, size: 1.42, height: 'eye', side: PICK.grin, fov: 32, tilt: 7 }]);
// ---- clang (round 02, S-01/B-02: CAMERA S18's lens, the blade across the board: behind the Chief, .72 rad off his line to Haldor, 3.2 m out, a little over the buckle's
// height. The bearing is tried from S18's own outward, on both sides, until neither man's head, chest, hips or arm is between the lens and the buckle (the axe's edge on it)
// by 0.3 m, nor the Chief's head before Haldor's eyes, on the lunge, the contact and the rebound, and no one stands within 2 m of the lens)
let CLANG_POS = null;
const CLANG_LENS = FIGHT && tryP('the clang lens', () => { const out = []; let best = null;
  search: for (const da of [.72, .9, 1.05, 1.2, 1.4, 1.6, 1.8, 2.0]) for (const sg of [1, -1]) { const b = rot([-LINE_CH[0], -LINE_CH[1]], sg * da), dirW = V(b[0], 0, b[1]).applyQuaternion(mg.quaternion); let worst = 9;
    for (const t of [S.clang + .05, E.CLANG - .3, E.CLANG - 2 * FR, E.CLANG, E.CLANG + 3 * FR, E.CLANG + 8 * FR]) { poseAt(t); const bk = bkAt(), pos = bk.clone().addScaledVector(dirW, 3.2); pos.y = bk.y + .22;
      const hc = at0(chief.handR), ch = at0(chief.chest); for (const q of [headOf(chief), ch, at0(chief.hips), hc, ch.clone().lerp(hc, .5), at0(haldor.handR)]) worst = min(worst, segDist(q, pos, bk));
      worst = min(worst, segDist(headOf(chief), pos, eyesOf(haldor)) + .05); if (hypot(ch.x - pos.x, ch.z - pos.z) < 1.3) worst = min(worst, 0);
      if (EVERY.some(x => x !== chief && x !== haldor && x.visible !== false && hypot(at0(x).x - pos.x, at0(x).z - pos.z) < 2.0)) worst = min(worst, 0); }
    out.push(`${(sg * da).toFixed(2)}:${worst.toFixed(2)}`); if (!best || worst > best.worst) best = { da: sg * da, worst }; if (worst >= .3) { best = { da: sg * da, worst }; break search; } }
  PICK_WHY.push('clang ' + out.join(' ')); return best; });
const clangCam = CLANG_LENS && (() => { const b = rot([-LINE_CH[0], -LINE_CH[1]], CLANG_LENS.da), dirW = V(b[0], 0, b[1]).applyQuaternion(mg.quaternion); poseAt(E.CLANG); const bk = bkAt(), pos = bk.clone().addScaledVector(dirW, 3.6); pos.y = bk.y + .3;
  CLANG_POS = pos.clone(); const lk = bk.clone().lerp(at0(chief.handR), .3).add(V(0, .3, 0)).lerp(eyesOf(haldor), .1); return pushIn(() => ({ pos: pos.clone(), look: lk.clone(), fov: 38 }), { from: S.clang, rate: .06, arc: 3 }); })();
// ---- the throw-off (round 02, S-07/B-06: CAMERA S15's three-quarter two-shot from Haldor's sword side, both sharp, a light impact) and the bash (S-12/B-04: square to the
// bash's line on the side away from Haldor, wide enough that the Chief's whole arc and landing are in the frame; both sharp, the full impact)
const groupPt = (x, y, z) => mg.localToWorld(V(x, y, z));
const BEAT_CAM = FIGHT && (() => { const { CMr, H2 } = FIGHT, hf = unit([H2.x, H2.z], [CMr.x, CMr.z]), rt = [-hf[1], hf[0]], m = [(H2.x + CMr.x) / 2, (H2.z + CMr.z) / 2];
  const pos = groupPt(m[0] + rt[0] * 3.1 + hf[0] * 1.0, GY + 1.3, m[1] + rt[1] * 3.1 + hf[1] * 1.0), look = groupPt(m[0], GY + 1.1, m[1]); return pushIn(() => ({ pos: pos.clone(), look: look.clone(), fov: 38 }), { from: S.throwOff, rate: .05, arc: 2 }); })();
const BASH_CAM = FIGHT && (() => { const { CMr, BBm, UB, H2, SPOT } = FIGHT, m = [(BBm.x + SPOT[0]) / 2, (BBm.z + SPOT[1]) / 2], pp = [-UB[1], UB[0]], sd = Math.sign((H2.x - m[0]) * pp[0] + (H2.z - m[1]) * pp[1]) || 1;
  return t => { const k = sm(S.bash, S.bash + 1.8, t), d = 6.4 - .5 * k; return { pos: groupPt(m[0] - pp[0] * sd * d, GY + 1.3, m[1] - pp[1] * sd * d), look: groupPt(m[0], GY + .85, m[1]), fov: 44 }; }; })();
// ---- the flight (round 02, S-06/B-05: SWORD S8's lens over the downed man as he climbs up, low before his face and never from his feet; then CROWD S8's lens ahead of him,
// low on his line, losing ground: he runs at it, both shouts on his face)
const FLIGHT_CAM = FIGHT && tryP('the flight lens', () => { const { runC, tUp, t0r } = FIGHT; poseAt(tUp + .3); const hp = headOf(chief), hd = fwdOf(chief.head), sd = V(-hd.z, 0, hd.x), gw = groupPt(0, GY, 0).y;
  const UP = hp.clone().add(V(0, -.05, 0)), tried = [];
  const freeAt = (p, t) => { COPY_REC = []; poseAt(t); const cp = COPY_REC; COPY_REC = null; const hd2 = headOf(chief), others = EVERY.filter(x => x !== chief && x.visible !== false);
    if (others.some(x => { const q = at0(x); return hypot(q.x - p.x, q.z - p.z) < 1.2; })) return 'fig'; for (let i = 0; i < cp.length; i += 2) { const q = mg.localToWorld(V(cp[i], GY, cp[i + 1])); if (hypot(q.x - p.x, q.z - p.z) < 1.2 || segDist(q.setY(hd2.y - .3), p, hd2) < .45) return 'copy'; }
    return clearOf(p, [hd2], others) ? null : 'hid'; };
  let RP = null; for (const dd of [2.4, 2.0, 2.9]) { for (const sv of [.7, -.7, 1.3, -1.3, 0, 1.9, -1.9]) { const p = hp.clone().addScaledVector(hd, dd).addScaledVector(sd, sv).setY(gw + .85); let bad = null; for (const t of [tUp - .7, tUp, tUp + .4, t0r]) if ((bad = freeAt(p, t))) break; tried.push(`${dd}/${sv}:${bad ?? 'ok'}`); if (!bad) { RP = p; break; } } if (RP) break; }
  PICK_WHY.push('flight ' + tried.join(' ')); RP ??= hp.clone().addScaledVector(hd, 2.4).addScaledVector(sd, .7).setY(gw + .85); poseAt(S.flight + .1); const low = chief.chest.getWorldPosition(V(0, 0, 0)).add(V(0, .25, 0));
  const run = travelCam(t => { const g = runC(t); return { x: g.x, z: g.z }; }, { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.45, ahead: 5.4, gain: -.8, fov: 40, aim: 1, from: t0r });
  return t => { const k = sm(tUp - .6, tUp + .2, t), r = { pos: RP.clone(), look: low.clone().lerp(UP, k), fov: 38 }; if (t < t0r - .15) return r;
    const c = camW(run(max(t, t0r))), w = sm(t0r - .15, t0r + .45, t); return { pos: r.pos.lerp(c.pos, w), look: r.look.lerp(c.look, w), fov: 38 + 2 * w }; }; });
const withImpacts = cam => cam && impactCam(cam, IMPACTS, {});
// (round 02, B-05: the Chief's run measured against every man in view, full figures and copies, and the travelling lens's near ground: for the probe)
if (FIGHT && FLIGHT_CAM) tryP('the run measured', () => { const out = [];
  for (let t = FIGHT.t0r; t < S.rout; t += .3) { COPY_REC = []; poseAt(t); const cp = COPY_REC; COPY_REC = null; const me = at0(chief.hips), c = FLIGHT_CAM(t).pos; let dm = 9, dl = 9;
    for (const x of EVERY) if (x !== chief && x.visible !== false) { const q = at0(x); dm = min(dm, hypot(q.x - me.x, q.z - me.z)); dl = min(dl, hypot(q.x - c.x, q.z - c.z)); }
    for (let i = 0; i < cp.length; i += 2) { const q = mg.localToWorld(V(cp[i], GY, cp[i + 1])); dm = min(dm, hypot(q.x - me.x, q.z - me.z)); dl = min(dl, hypot(q.x - c.x, q.z - c.z)); }
    out.push(`${t.toFixed(1)}:${dm.toFixed(1)}/${dl.toFixed(1)}`); }
  PICK_WHY.push('run(man/lens) ' + out.join(' ')); });
const LENS = {
  aaronSees: t => CS.fewLens(held(seesC, S.aaronSees)(t), headOf(aaron), { behind: 4 }),
  aaronPoint: t => { const c = held(pointC, S.aaronPoint, { rate: .03 })(t), w = sm(E.POINT + 3.3, E.POINT + 3.9, t); if (w > 0) c.look = c.look.clone().lerp(headOf(aaron), w); return CS.fewLens(c, headOf(aaron), { behind: 4, min: .22 + 7.8 * w }); },   // (and it is stopped down as he goes: his men's heads close to the lens were a blur with nothing sharp behind them)
    // (the lens turns after him as he goes)
  sally: t => CS.fewLens(sallyCam(t), t < E.LOOSE + .15 ? headOf(aaron) : raiderB.chest.getWorldPosition(V(0, 0, 0)), { behind: 4, min: t < E.LOOSE + .15 ? .22 : 11 }),   // (from the whip on the lens is stopped down: opened for one man 22 m off, every raider round him was a blur)
  borsRide: rideC ? t => CS.fewLens(rideC(t), headOf(BORS), { behind: 7 }) : testLens('pullUp'),
  dismount: offC ? t => CS.fewLens(offC(t), headOf(haldor), { behind: 7 }) : testLens('pullUp'),
  clang: null, grin: grinC ? t => CS.fewLens(grinC(t), headOf(haldor), { behind: 5 }) : testLens('pullUp'), throwOff: null, bash: null,
  flight: FLIGHT_CAM ? t => CS.fewLens(FLIGHT_CAM(t), headOf(chief), { behind: 6 }) : testLens('pullUp'),
};
for (const id of Object.keys(T_SHOT)) LENS[id] = testLens(T_SHOT[id]);
const SUBJ = { aaronSees: [aaron], aaronPoint: [aaron], sally: [aaron], borsRide: [BORS], dismount: [haldor], clang: [haldor, chief], grin: [haldor], throwOff: [haldor, chief], bash: [BORS, chief], flight: [chief],
  ...Object.fromEntries(Object.keys(T_SHOT).map(id => [id, W.SUBJECT[T_SHOT[id]] ?? null])) };

// ================================================================== the buckle's point, the sparks and the snow thrown up (the test's debris, cineBake); the blows for the camera and the sound
const SPARK = [0xfff2a8, 0xffca66, 0xffffff], SNOW = [0xf4f8ff, 0xe2eaf4, 0xcfd8e4];
const own = createBake({ duration: END, from: S.borsRide - .5 });
const wpt = v => v ? V(...(Array.isArray(v) ? v : v.toArray())) : null;
AXE_DROP = AXE_TWIN && FIGHT ? tryP('the axe dropped', () => { poseAt(DROP_AT - 3 * FR); const w = chief.props.weapon, p0 = w.getWorldPosition(V(0, 0, 0)); poseAt(DROP_AT); w.updateMatrixWorld(true); const p1 = w.getWorldPosition(V(0, 0, 0)), d = [p1.x - p0.x, p1.z - p0.z];
  if (hypot(...d) < .05) { const u = V(-LINE_CH[1], 0, LINE_CH[0]).applyQuaternion(mg.quaternion); d[0] = u.x; d[1] = u.z; }
  AXE_TWIN.scale.copy(w.getWorldScale(V(1, 1, 1))); return A.dropPath({ from: { pos: p1, quat: w.getWorldQuaternion(new T.Quaternion()) }, at: DROP_AT, ground: groupPt(0, GY, 0).y, dir: d, frames: 12, far: 1.4, fps: FPS }); }) : null;
const DROP_LAND = AXE_DROP ? DROP_AT + 12 * FR : null;
const BLOWS = tryP('the blows', () => { const out = [];
  poseAt(E.CLANG); const bk = bkAt(); out.push({ t: E.CLANG, kind: 'clang', at: bk.clone(), weight: 3 });
  poseAt(E.BEAT); const ax = chief.props.weapon ? chief.props.weapon.localToWorld(V(0, (chief.props.tip?.position.y ?? .8) * .8, 0)) : headOf(chief); out.push({ t: E.BEAT, kind: 'beat', at: ax.clone(), weight: 1 });
  poseAt(E.BASH); out.push({ t: E.BASH, kind: 'bash', at: chief.chest.getWorldPosition(V(0, 0, 0)), weight: 3 });
  if (FIGHT?.thrown?.land) { poseAt(FIGHT.thrown.land); out.push({ t: FIGHT.thrown.land, kind: 'land', at: chief.hips.getWorldPosition(V(0, 0, 0)), weight: 2 }); }
  for (const v of VICTIMS) { poseAt(v.tb); out.push({ t: v.tb, kind: 'bowl', at: v.f.chest.getWorldPosition(V(0, 0, 0)), weight: 2 }); if (v.fall.land) { poseAt(v.fall.land); out.push({ t: v.fall.land, kind: 'land', at: v.f.hips.getWorldPosition(V(0, 0, 0)), weight: 1 }); } }
  if (offH?.land) { poseAt(offH.land); out.push({ t: offH.land, kind: 'feet', at: haldor.hips.getWorldPosition(V(0, 0, 0)), weight: 1 }); }
  if (offB?.land) out.push({ t: offB.land, kind: 'feet', at: null, weight: 1 });
  if (SHOT?.list?.[0]) out.push({ t: SHOT.list[0].release, kind: 'loose', at: null, weight: 1 }, { t: SHOT.list[0].flight?.hit ?? RB_HIT, kind: 'arrow', at: null, weight: 1 });
  if (RB_FALL) out.push({ t: RB_HIT + .55, kind: 'fall', at: null, weight: 1 });   // (round 02, M-06: A.collapse has no .land; he is down 0.55 s after the arrow)
  return out; }, []) ?? [];
const gW = (x, z) => gyAt(x, z);
const toLens = CLANG_POS ? (() => { const bk = BLOWS.find(b => b.kind === 'clang')?.at; return bk ? CLANG_POS.clone().sub(bk).setY(0).normalize() : V(0, 0, 0); })() : V(0, 0, 0);
const SPARK_SIM = own.debris({ ground: gW, events: [
  // (round 02, B-02: the CLANG's sparks big enough to read, thrown out of the buckle toward the lens's side and up into the open air)
  ...BLOWS.filter(b => b.kind === 'clang' || b.kind === 'beat').map((b, i) => (b.kind === 'clang' ? { t: b.t, at: () => b.at.clone(), dir: [toLens.x * .75, .55, toLens.z * .75], count: 44, speed: [2.6, 6.4], spread: .8, up: .5, size: [.035, .065], colors: SPARK, life: .6, seed: 7 + i }
    : { t: b.t, at: () => b.at.clone(), dir: [0, .5, 0], count: 18, speed: [2.2, 5.4], spread: .9, up: .5, size: [.03, .05], colors: SPARK, life: .5, seed: 7 + i })),
] });
if (SPARK_SIM?.mesh) { SPARK_SIM.mesh.material = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); SPARK_SIM.mesh.castShadow = SPARK_SIM.mesh.receiveShadow = false; }
own.debris({ ground: gW, events: [
  ...BLOWS.filter(b => (b.kind === 'land' || b.kind === 'bowl' || b.kind === 'feet') && b.at).map((b, i) => ({ t: b.t, at: () => V(b.at.x, gW(b.at.x, b.at.z) + .05, b.at.z), dir: [0, .6, 0], count: b.kind === 'feet' ? 6 : 14, speed: [.8, 2.2], spread: 1.2, up: .6, size: [.04, .09], colors: SNOW, life: 1.0, seed: 41 + i })),
] });
IMPACTS = BLOWS.filter(b => ['clang', 'beat', 'bash'].includes(b.kind)).map(b => ({ t: b.t, weight: b.weight, by: 'x', at: W3(b.at), dir: [1, 0, 0], felt: b.kind !== 'beat', stop: 0 }));
LENS.clang = clangCam ? withImpacts(t => CS.fewLens(clangCam(t), bkAt(), { behind: 5 })) : testLens('pullUp');
LENS.throwOff = BEAT_CAM ? twoSharp(withImpacts(BEAT_CAM), haldor, chief) : testLens('pullUp');
LENS.bash = BASH_CAM ? twoSharp(withImpacts(BASH_CAM), BORS, chief) : testLens('pullUp');
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: lookOf(sh.id, SUBJ[sh.id] ?? null), ...(T_SHOT[sh.id] && W.SMEARS?.[T_SHOT[sh.id]] ? { smear: t => W.SMEARS[T_SHOT[sh.id]](mOf(t)) } : {}) })));
compactCast([...W.ALL_FIGS, ...W.ALL_HORSES, ...MINE, ...GROUP_MINE], { rig, skipHidden: true });

// ================================================================== mount: the test's physics on its clock (its meshes in the group) and the clip's own (the sparks on the buckle)
const physics = { sims: [], run() { W.PHYSICS.run(() => {}); for (const s of W.PHYSICS.sims) mg.add(s.mesh); own.run(() => {}); for (const s of own.sims) scene.add(s.mesh); },
  apply(t) { W.PHYSICS.apply(W.WARP(mOf(t))); own.apply(t); } };
const HITS = { blows: BLOWS.map(b => ({ t: +b.t.toFixed(3), kind: b.kind })), cutT: S.saddleCut + (43.63 - 43.10), bowlT: S.bowl + (44.67 - 44.60), drop: DROP_LAND && +DROP_LAND.toFixed(3) };
const SOUND = makeSound(HITS);
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...MINE, ...GROUP_MINE], fps: FPS, sound: SOUND, hits: HITS, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, marks: MARKS,
  debug: { W, D, mg, stage, sets, camW, F, FIGHT, field: window.__yanField, yanGround, LAMPS } });
// the builder's probe: the lens, the test's second, the fight's stands, the marks the next brief re-points to (the buckle, the sally, Haldor over the field), errors
window.pilot.probe = () => { const w = o => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)).toArray().map(v => +v.toFixed(2)); }, r2 = v => v && v.toArray().map(x => +x.toFixed(2));
  const id = CUT.findLast(s => NOW >= s.at - 1e-6)?.id, c = LENS[id]?.(NOW);
  return { id, u: +mOf(NOW).toFixed(3), cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov }, err: ERR, keep: KEEP_X?.size ?? null,
    vis: { rv1: rv1.visible && w(rv1.head), rv2: rv2.visible && w(rv2.head), HH: HH?.visible ?? null, BH: BH?.visible ?? null }, heads: { aaron: aaron.visible ? w(aaron.head) : null, haldor: haldor.visible ? w(haldor.head) : null, bors: BORS.visible ? w(BORS.head) : null, chief: chief.visible ? w(chief.head) : null },
    ...(NOW < .2 ? { geo: { S5, F0, H_STOP, B_STOP, HM, CM0 }, fight: FIGHT && { st1: FIGHT.st1, st2: FIGHT.st2, st3: FIGHT.st3, CM: FIGHT.CM, CMr: FIGHT.CMr, HMk: FIGHT.HMk, BBm: FIGHT.BBm, H2: FIGHT.H2, H3: FIGHT.H3, via: FIGHT.via, clear: FIGHT.clear, RUN: FIGHT.RUN_DIR, tUp: FIGHT.tUp, t0r: FIGHT.t0r, land: FIGHT.thrown?.land }, clangLens: CLANG_LENS, drop: DROP_LAND,
      off: { H: offH && { at: offH.at, release: offH.release, land: offH.land, speed: offH.speed }, B: offB && { at: offB.at, release: offB.release, land: offB.land, speed: offB.speed } },
      lens: { sees: seesC?.side, point: pointC?.side, pick: PICK, why: PICK_WHY }, vict: VICTIMS.map(v => ({ tb: v.tb, w: [+v.w.x.toFixed(2), +v.w.z.toFixed(2)], land: v.fall.land })), blows: HITS.blows, shot: SHOT?.list?.[0] && { release: SHOT.list[0].release, hit: SHOT.list[0].flight?.hit } } : {}) };
};
