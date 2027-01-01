import '../../../cineCanvas.js';
import * as T from 'three';
import { carriedBanner } from './banner.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import { framedShot, frameFor, pushIn, rackFocus, shotKind } from '../../../cineShots.js';
import * as CS from '../../../cineCrowdShots.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle } from '../../episode-1/clips/clip16/gate.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit, emptyHands } from './yanBattle/kit.js';
import { makeField, mixLight, LIGHT_BLIZZARD, LIGHT_DAWN, SUN, GY } from './yanBattle/field.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { DAWN, gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { keepFaceSteps } from './faceSteps.js';
import { E as E2, END as END2, sOf as sOf2 } from './clip02/timeline.js';
import { createMoves } from './clip02/archery.js';
import { BOARD_BACK, OXA, OZA, WALL_LIFT, toA, yawA, archeryMarks, RANK_DX, closeRaider, twelveArchers, boardUp, armChampion, makeScroll } from './clip02/carry.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, mOf, T_SHOT } from './clip03/timeline.js';
import { MIX, makeSound } from './clip03/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 3 (PLAN row 3, I.2 The Dawn Host; B-07, 2026-12-18, the full order). The battle of Yan is the hammer-and-anvil test's own battle (its 475 men: Qi 241, the
// raiders 234): its whole world (yanBattle/world.js, generated from skillTests/hammerAnvilFilm.js) in ONE group laid on the snow before Yan's south gate, turned
// -90 degrees (yanBattle/field.js): Qi south, attacking north; the raiders' backs to the gate; the hammer on the east wing; the test's sun turned with it. The
// test's four shots (S01 plan, S02 haldorFace, S03 order, S04 chief) are its own lenses at its own seconds; the clip's own shots (the freeze at the breach, the
// host turning about, the dawn, Aaron, Haldor low, the PING, the Chief, the axe-wall) stand in the test's standing seconds (clip03/timeline.js `win`, `rate`).
// Every shot is marked (clip03/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField({ also: gateLampBlocks });   // (2026-12-24: clip 2's lamps at the gate, as it leaves them; clip02/lamps.js)
let LAMPS = null;   // (hung after the lenses are solved: the ram's lantern is a part of its frame, which the freeze's lens is tested against)
const { sets, stage, scene, OX, OZ, mg, place, camW } = F;
const { PI, sin, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => F.at(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const NORTH = 0, SOUTH = PI;
const gy0 = sets.groundY;                       // (Yan's own ground, read before the stage's ground becomes the test's for the director)
const GW = {};                                   // the ground under each of the clip's own marks in Yan, read once
const gyW = (x, z) => GW[`${x},${z}`] ??= gy0(x, z);

// ================================================================== clip 2's breach as clip 2 leaves it (its marks, its end): the gate burst, the ram hauled back, the guards locked behind their boards, Aaron behind them
const AARON = [95.5, -63.8], LOCKS = [[96.4, -62.5], [97.4, -62.5], [95.6, -62.5]];   // (round 03: g2 0.2 m east, his sword 0.1 m into the passage's west wall at 95.4)
const CHIEF_AT = [102.0, -54.6], RAIDER_AT = [96.0, -55.3], RB_AT = [91.8, -54.8], RC_AT = [89.4, -55.8];
const RAM_Z = RAM_HIT + 7.0, CREW_X = [GATE.x - 2.15, GATE.x - 2.15, GATE.x + 2.15, GATE.x + 2.15], CREW_DZ = [.2, 1.9, .2, 1.9];
for (const p of [AARON, ...LOCKS, CHIEF_AT, RAIDER_AT, RB_AT, RC_AT, ...CREW_X.map((x, i) => [x, RAM_Z + CREW_DZ[i]]), [GATE.x, RAM_Z]]) gyW(...p);
const mk = (id, name) => K.makeFigure(id, { name });
const [raider, raiderB, raiderC, g0, g1, g2, c0, c1, c2, c3, bear1, bear2] = await Promise.all([mk('raiderVindicator0', 'board'), mk('raiderVindicator0', 'raiderB'), mk('raiderPillager0', 'raiderC'),
  mk('yanScout1', 'g0'), mk('yanScout1', 'g1'), mk('yanScout1', 'g2'), mk('raiderVindicator0', 'crew0'), mk('raiderVindicator0', 'crew1'), mk('raiderVindicator0', 'crew2'), mk('raiderVindicator0', 'crew3'),
  mk('qiSwordsman0', 'bear1'), mk('qiSwordsman0', 'bear2')]);
const aaron = await (async () => { const entry = { ...CAST.find(e => e.id === 'aaronBarefoot') }; delete entry.archer; const { figure } = await buildEntry(entry); figure.name = 'aaron'; return figure; })();   // (clip 2's: the archery kit's bow, carried)
for (const k of ['sword', 'weapon', 'spear', 'shield', 'bow']) if (aaron.props?.[k]) aaron.props[k].visible = false;
EC.realmShield(raider, { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52' });
{ const arrow = AR.makeWarArrow(), sh = raider.props.shield;   // clip 2's arrow, standing in the board where it went in (the board's north face, (-.1, -.185, .1)), its shaft out to the north
  const d = V(.06, 1, -.08).normalize(); arrow.quaternion.setFromUnitVectors(V(0, 0, -1), d); arrow.position.set(-.1, -.185, .1).addScaledVector(d, -(.49 - .035)); sh.add(arrow); }
const guards = [g0, g1, g2], crew = [c0, c1, c2, c3], GATE_PARTY = [raider, raiderB, raiderC, ...crew], BEARERS = [bear1, bear2];
const kits = guards.map(g => SW.swordKit(g, { hand: 'R', shield: true }));
// the two bearers behind Haldor: Qi's anchor banner (azure) and the Emperor's crimson standard, held upright in the right fist (clip 8's banners, its grip: INVENTIONS I-11)
for (const f of BEARERS) emptyHands(f);
const banner = (hand, cloth, trim) => carriedBanner(hand, cloth, trim, { turn: PI / 4 });      // (the shared banner.js: bar and cloth beside the pole, B-27)
banner(bear1.handR, 0x1e5fbf, 0xd8b040); banner(bear2.handR, 0xb02020, 0xd8b040);
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = BEARERS.map(upOf);
// (the test's coordinates, behind Haldor's mark (-27.5, 0), either side; they face the raiders as he does. Round 02 (the critics' F-10, S-03): set apart and back so
// neither pole stands behind his head nor behind QF1 in S02, S03 and the low hero shot)
const BEAR_AT = [[-30.0, -4.0], [-31.5, 4.0]];   // (round-02/work/bearers.py: each banner's cloth 3 head-widths or more off Haldor's head and the guards' in S02, S03)
const MINE = [aaron, ...guards, ...GATE_PARTY];
// ---- clip 2's end carried on (B-14, 2026-12-19; the user's B-10 question, the lead's plan): the garrison of twelve on the wall-walk, the champion where he fell
// with his axe and the arrows round him, the three other board men before the host, built as clip 2 builds them (clip02/carry.js) and posed by the archery
// test's own end state (clip02/archery.js) at clip 2's END, its clock running on so they breathe; the board men turn about at the horn with the host
const wei = await (async () => { const entry = { ...CAST.find(e => e.id === 'aaronBarefoot') }; delete entry.archer; const { figure } = await buildEntry(entry); figure.name = 'wei (clip 2\'s captain: not shown)'; return figure; })();
const [carryArchers, [bm1, bm2, bm3, champ], [sentry, board0]] = await Promise.all([twelveArchers(), Promise.all([closeRaider(11, 'bm1'), closeRaider(13, 'bm2'), closeRaider(15, 'bm3'), closeRaider(5, 'champion')]),
  Promise.all([mk('raiderVindicator0', 'sentry'), mk('raiderVindicator0', 'board0')])]);
armChampion(champ);
const CBOARDS = [board0, bm1, bm2, bm3]; for (const f of [...CBOARDS, sentry]) boardUp(f);
const CARRY = [wei, ...carryArchers, sentry, ...CBOARDS, champ], CARRY_HIDDEN = [wei, sentry, board0];   // (board0: the test's first shield, the Chief's man, who is clip 3's own `raider`)

// ================================================================== the test's world, with the episode's people (yanBattle/kit.js), in the group
const story = { id: 'broken-blocks-3-clip03', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Dawn Host', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.dawn + 2.6, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const yanGround = stage.groundAt;
stage.groundAt = () => GY;   // (the director's ground is the test's, in the group's coordinates: flat at 3; the clip's own people in Yan are always given their y)
// the raiders' about-face (the `turn` shot): before it the host faces the gate it was storming; at the horn each man turns round to the field in his own time, half a
// turn over 0.75 s with his feet stepping (the copy's own walk at a slow pace), the front ranks first
const turnK = (row, h1) => { const d = E.TURN0 + .95 * h1 + .14 * row; return sm(d, d + .75, NOW); };
const copy = (f, s, u, t, row, col, h1) => {
  if (!/^rd/.test(u) || s.dead || s.kind === 'horse' || NOW > E.TURN0 + 3.2) return;
  const k = turnK(row, h1); if (k >= 1) return;
  f.yaw = (f.yaw ?? 0) + (h1 > .5 ? 1 : -1) * PI * (1 - k);
  if (k > 0) { f.phase = ((NOW - E.TURN0) * 1.9 + h1) % 1; f.stride = .45 * sin(PI * k); f.speed = Math.max(f.speed ?? 0, .9 * sin(PI * k)); }
};
const kit = createKit();
// round 02 (Gemini F-07): the shots that show Haldor or the Chief before the test's own shot of him have his four standing by him (the world's env.early)
const EARLY = { haldor: false, chief: false };
const W = await createYanBattle({ testLens: () => null, kit, stage: F.stage2, group: mg, root: scene, copy, early: who => EARLY[who], makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE, ...BEARERS, ...CARRY], audioDir: K.AUDIO_DIR }); return D; } });
// (clip 2's archery test laid on the gate as clip 2 lays it: test (x, z) -> Yan (OXA - z, OZA + x), its rank lifted onto the wall-walk)
const ag = new T.Group(); ag.name = 'clip 2\'s archery test, as it ends'; scene.add(ag);
for (const f of CARRY) ag.add(f);
const AQ = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2), AAT = P(OXA, 1, OZA);
const placeA = on => { if (on) { ag.position.copy(AAT); ag.quaternion.copy(AQ); } else { ag.position.set(0, 0, 0); ag.quaternion.identity(); } ag.updateMatrixWorld(true); };
// (touch-up 2026-12-19: the garrison stands where clip 2's round 03 leaves it: one archer to a crenel, the second rank behind the merlons, clip02/carry.js)
const RANK_IX = new Map(carryArchers.map((a, i) => [a, i]));   // (RANK_DX: clip02/carry.js, as clip 2's round 03 lays the rank)
const poseA = (fig, w, t, q) => { const i = RANK_IX.get(fig); if (i === undefined) { D.act(fig, w, t, q); return; } D.act(fig, { ...w, x: w.x + RANK_DX(i) }, t, { ...q, y: (q.y ?? GY) + WALL_LIFT }); };
placeA(false);
const MV = createMoves({ wei, archers: carryArchers, sentry, shields: CBOARDS, gor: champ }, { GY, pose: poseA, root: ag, all: true, marks: archeryMarks() });
placeA(true);
for (const f of CARRY_HIDDEN) f.visible = false;
stage.groundAt = yanGround;   // (the director keeps the test's ground; the set's own pieces (the splinters, the flakes) read Yan's again)
for (const a of [...W.ALL_FIGS, ...BEARERS]) mg.add(a);   // (the director takes the cast into the scene: the test's people and the bearers go back into the group)
place(true);
const { haldor, chief } = W;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
// (touch-up 2026-12-19, the lead's answer 2: the Chief carries his axe as on his cast page, low at his side, as clip 2 now ends on: clip 2's CH_DOWN)
const PCH = A.posesFor(chief), CH_DOWN = { ...PCH.heroStand, ...A.reach(chief, PCH.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.2, -.3, .9] }) };
const CHIEF_CARRY = { armR: [.12, .5, 0], elbowR: .3 }, AXE_CARRY = { armR: [.42, .1, 0], elbowR: 1.25 };   // (clip 2's carries: the axe held out at his side; at the hip)
const BOWARM = { armL: [.3, -.3], elbowL: 1.55 };
const idle = { aaron: live(11, A.addPose(REST, { lean: .04 }), .02), chief: live(12, CH_DOWN, .02), raider: live(13, A.addPose(REST, { lean: .06, ...AXE_CARRY })),
  raiders: [live(14, A.addPose(REST, AXE_CARRY)), live(15, REST)], crew: crew.map((_, i) => live(20 + i, A.addPose(REST, AXE_CARRY))), guards: guards.map((_, i) => live(30 + i, REST, .02)),
  bearers: BEARERS.map((_, i) => { const l = live(40 + i, REST, .015); return t => ({ ...l(t), ...UPS[i] }); }) };   // (the raised arm's keys as SW.armed gives them, never added to the rest's: clip 8's way)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ---- Aaron: clip 2's archer, his bow carried; ARM G5, his right hand flat at his brow, the elbow out and up, held through the line
const gAaron = gyW(...AARON), aw = P(AARON[0], 0, AARON[1]);
let tNow = 0, lastQA = null;
const archer = AR.createArcher(aaron, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(aaron, { x, z, yaw, phase, stride, run, back, y: gAaron }, tNow, rest); } });
const SHADE_AT = P(97.6, 5.6, -10);   // (where he looks: the banners over Qi's centre)
const pA = G.perform(aaron);
pA.add(E.SHADE, G.shade(aaron, { side: 'R', at: SHADE_AT, hold: E.SHADE_HOLD, scan: .12 }));
// ---- the guards: locked in the breach behind their boards, facing the field (clip 2's last pose)
const guardPose = i => { const kt = kits[i]; return { ...kt.guard, ...Object.fromEntries(['armL', 'elbowL', 'wristL'].filter(n => kt.takes.braced[n] !== undefined).map(n => [n, kt.takes.braced[n]])) }; };
const GUARD_UP = guards.map((g, i) => guardPose(i));

// the three board men where clip 2 leaves them (BOARD_BACK, braced as clip 2's `boardsAt` has them), turning about at the horn each in his own time, his feet stepping
const PBC = CBOARDS.map(f => A.posesFor(f));
const bracedC = CBOARDS.map((f, j) => A.idle(61 + 7 * j, { base: A.blendPose(PBC[j].shieldBrace, PBC[j].shieldCrush, .5 + .1 * (j % 2)), kinds: ['shiftFoot', 'glance'], period: 1.4 + .15 * j }));
const S2END = sOf2(END2 - 1e-3);
function carryAt(t) {
  placeA(false);
  try {
    for (let j = 1; j < 4; j++) { const f = CBOARDS[j], b = toA(...BOARD_BACK[j]), d = E.TURN0 + .3 + [0, .6, .2, .9][j], k = sm(d, d + .75, t);
      poseA(f, { x: b.x, z: b.z, yaw: yawA(NORTH + (j % 2 ? 1 : -1) * PI * k), phase: k > 0 && k < 1 ? (((t - d) * 1.9 + .3 * j) % 1 + 1) % 1 : 0, stride: .45 * sin(PI * k) }, t, { ...upper(bracedC[j](t)), y: GY }); }
    const s = S2END + t; MV.kits.wei.t = s; for (const k of MV.kits.archers) k.t = s;
    MV.direct.champion(s);
    MV.seqW.hideArrows(); if (MV.SEQ2?.arrow) MV.SEQ2.arrow.visible = false; if (MV.SEQ2?.streak) MV.SEQ2.streak.visible = false;
  } finally { placeA(true); }
}
const scroll = makeScroll(scene, sets.at, gyW);   // (clip 2's scroll, where it lies in the gate's mouth)
const aboutFace = (i, t) => { const d = E.TURN0 + .3 + [.1, .45, .7, .25, .55, .35, .8][i], k = sm(d, d + .75, t);
  return { yaw: NORTH + (i % 2 ? -1 : 1) * PI * k, phase: k > 0 && k < 1 ? (((t - d) * 1.9 + .3 * i) % 1 + 1) % 1 : 0, stride: .45 * sin(PI * k) }; };
function gateAt(t) {
  tNow = t;
  guards.forEach((g, i) => { const [x, z] = LOCKS[i], y = gyW(x, z), lv = idle.guards[i](t), br = { ...upper(GUARD_UP[i]), y }; for (const n of ['headYaw', 'headPitch']) if (typeof lv[n] === 'number') br[n] = (br[n] ?? 0) + lv[n];
    const w = P(x, 0, z); act(g, { x: w.x, z: w.z, yaw: SOUTH, y }, t, br); });
  // round 02 (Opus F-03, Gemini F-16): the breach party and the ram's crew turn about with the host at the horn, each in his own time, his feet stepping (the copies' way)
  { const w = P(...RAIDER_AT.slice(0, 1), 0, RAIDER_AT[1]), y = gyW(...RAIDER_AT), base = A.blendPose(idle.raider(t), A.posesFor(raider).shieldBrace, .85, raider); act(raider, { x: w.x, z: w.z, y, ...aboutFace(0, t) }, t, { ...upper(base), y }); }
  [[raiderB, RB_AT, idle.raiders[0]], [raiderC, RC_AT, idle.raiders[1]]].forEach(([f, p, i], n) => { const w = P(p[0], 0, p[1]), y = gyW(...p); act(f, { x: w.x, z: w.z, y, ...aboutFace(1 + n, t) }, t, { ...i(t), y }); });
  crew.forEach((c, i) => { const x = CREW_X[i], z = RAM_Z + CREW_DZ[i], w = P(x, 0, z), y = gyW(x, z); act(c, { x: w.x, z: w.z, y, ...aboutFace(3 + i, t) }, t, { ...idle.crew[i](t), y }); });
  // Aaron, his bow carried, his right hand to his brow (G5)
  const base = { ...idle.aaron(t), ...BOWARM, y: gAaron }, mark = { x: aw.x, z: aw.z, yaw: SOUTH, y: gAaron }, q = pA.pose(t, mark, base); lastQA = q;
  archer.carry({ ...q, x: aw.x, z: aw.z, yaw: SOUTH, y: gAaron }, { tilt: .35 });
  // the ram hauled back, the gate burst (clip 2's end), the flakes
  sets.ram.frame.position.set(...F.sets.at(GATE.x, gyW(GATE.x, RAM_Z), RAM_Z)); sets.ram.trunk.position.z = 0;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(END2, E2.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(END2, E2.BLOWS, 1);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  sets.burstAt(END2 + t); sets.flurryAt(END2 + t); LAMPS?.at(t);
}
// ---- inside the group (the test's coordinates): the bearers behind Haldor; the Chief at the breach in the first two shots (clip 2 left him there), hidden while he runs to his block (the dawn)
const CHIEF_T = F.inTest(...CHIEF_AT), TEST_NORTH = NORTH - PI / 2;
const toHorn = () => P(118, 6, 6);   // (the first horn: out of the snow south-east of the breach, behind the freeze's lens)
function groupAt(t, u) {
  BEARERS.forEach((f, i) => { const [x, z] = BEAR_AT[i]; act(f, { x, z, yaw: -PI / 2, y: GY }, u, { ...idle.bearers[i](t), y: GY }); });
  if (t < S.dawn) { chief.visible = true; act(chief, { x: CHIEF_T.x, z: CHIEF_T.z, yaw: TEST_NORTH, y: GY }, u, { ...idle.chief(t), y: GY }); }
  else if (t < S.plan) chief.visible = false;
}

// ================================================================== faces: the test's script runs inside the world; this one is the clip's (the freeze, Aaron, the Chief's line)
const actors = { aaron, chief, board: raider, raiderB, raiderC, haldor };
// round 02 (B-08): Aaron's awe: facial-acting's start (EMOTIONS.surprise) held wide, the mouth open; lidU -0.14 cancels the ruler's bearing (cast.js: rulers' lids
// sit 0.14 lower under every expression), so the eyes are wide and not heavy-lidded
const AWE = { lidU: -.14, lidL: 0, browY: .9, mouthOpen: .32, mouthW: 1.5, headPitch: .12, blinkIn: true, stare: 1.2, body: .6 };
// round 02 (Gemini F-08): Haldor's resolve with the same bearing cancelled, so his eyes read sharp and level in the low hero shot and S02's close-up, not heavy-lidded
const SHARP = { lidU: -.06, lidL: .18, browY: -.5, browTilt: 18, gazeY: .12, smile: .12, smirk: .45, mouthW: 2.0, headPitch: -.14, stare: 1.15, body: -.6 };
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { aaron: 'resolve', chief: 'contempt', board: 'fury', raiderB: 'fury', raiderC: 'fury', haldor: 'resolve' },
  beats: [
    { who: 'chief', t: .05, emotion: 'contempt', amount: .5, look: () => P(96.5, 5.6, -62) },
    // round 02 (Opus S-02): FACIAL S1 as the test plays it: notice (the eyes first, no blink, slow), then alarm; his man the same, a beat later
    { who: 'chief', t: E.FREEZE, emotion: 'notice', amount: .95, look: toHorn, blink: false, tempo: .7 },
    { who: 'chief', t: E.FREEZE + .5, emotion: 'alarm', amount: .9, look: toHorn },
    { who: 'board', t: E.FREEZE_B, emotion: 'notice', amount: .95, look: toHorn, blink: false, tempo: .7 },
    { who: 'board', t: E.FREEZE_B + .4, emotion: 'alarm', amount: .85, look: toHorn },
    { who: 'raiderB', t: E.FREEZE_B + .3, emotion: 'fear', amount: .5, look: toHorn },
    { who: 'aaron', t: S.aaronShade, emotion: AWE, amount: .9, look: () => SHADE_AT },
    { who: 'haldor', t: S.heroLow, emotion: SHARP, amount: .85, look: () => headOf(chief) },
    { who: 'haldor', t: S.haldorFace, emotion: SHARP, amount: 1, look: () => headOf(chief) },
    // (2026-12-19, the share: T S02's moves on the Chief, armyRush's plan S02 `haldorFace`: the shot opens on a look at one end of the line, at 0.40 s the eyes,
    //  then the head travel 25 degrees along it, at 0.63 s the brows come down with the head in about 5 frames. Here: alarm on the cut, his eyes going along
    //  Qi's line west to east through "Impossible!", and the fury landing on its last syllable. Round 02 had the alarm on the cut and the eyes on Haldor)
    { who: 'chief', t: S.chiefShock - .05, emotion: 'alarm', amount: .9, look: () => P(84, 6.2, 1.5), snap: true },
    { who: 'chief', t: S.chiefShock + .4, emotion: 'alarm', amount: .9, look: () => P(109, 6.2, 1.5), blink: false },
    { who: 'chief', t: S.chiefShock + .63, emotion: 'fury', amount: .95, look: () => P(109, 6.2, 1.5), blink: false },
  ],
  lines: [{ ...LINES[0], emotion: AWE, amount: 1, after: 'joy', look: () => SHADE_AT }, { ...LINES[1], emotion: 'alarm', amount: .9, after: 'fury', look: () => P(84, 6.2, 1.5) }] });
const FACES = { freeze: ['chief', 'board', 'raiderB', 'raiderC'], turn: ['chief', 'board'], aaronShade: ['aaron'], aaronFace: ['aaron'], heroLow: ['haldor'], haldorFace: ['haldor'], chiefShock: ['chief'], chief: ['chief'], axeWall: ['chief'] };
function applyFaces(t, names, share) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: share }); }

// ================================================================== the PING: the low sun on the dent of Haldor's buckle, a point of light for 9 frames (INVENTIONS, clip 3)
const rim = haldor.getObjectByName('arrow dent rim') ?? haldor.props?.buckle ?? haldor.torso;
const SEGS = [haldor.pelvis, haldor.hips, haldor.torso, haldor.chest].filter(Boolean);
let BSEG = rim; for (let o = rim; o; o = o.parent) if (SEGS.includes(o)) { BSEG = o; break; }
haldor.updateMatrixWorld(true);
const BLOCAL = BSEG.worldToLocal(rim.getWorldPosition(V(0, 0, 0)));
const buckleAt = () => { haldor.updateMatrixWorld(true); return BSEG.localToWorld(BLOCAL.clone()); };
const glint = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(.18, 'rgba(255,230,160,.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,220,.9)'; g.fillRect(62, 4, 4, 120); g.fillRect(4, 62, 120, 4);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); s.renderOrder = 10; s.name = 'the PING'; s.visible = false; scene.add(s); return s; })();
const PING_DIR = V(0, 0, -1);   // (toward the insert's lens: set with it below)
function pingAt(t) { const k = t - E.PING; if (k < -.02 || k > .32) { glint.visible = false; return; } const a = sm(-.02, .05, k) * (1 - sm(.12, .32, k)); glint.visible = a > .01; const b = buckleAt(); glint.position.copy(b).addScaledVector(PING_DIR, .05); glint.scale.setScalar(.05 + .13 * a); glint.material.opacity = a; }

// ================================================================== the directors: the test's at the test's second; the clip's people after it
// round 02 (Opus F-07, Gemini F-15): no flake or ember within 2.4 m of the lens (a near one is a flat square over a face)
const PTS = scene.children.filter(o => o.isPoints && [900, 70].includes(o.geometry?.attributes?.position?.count));
let LENS_REF = null;
function clearNearLens(t, id) { const c = LENS_REF?.[id]?.(t); if (!c?.pos) return; const q = c.pos;
  for (const o of PTS) { const a = o.geometry.attributes.position, p = a.array; for (let i = 0; i < a.count; i++) { const dx = p[3 * i] - q.x, dy = p[3 * i + 1] - q.y, dz = p[3 * i + 2] - q.z; if (dx * dx + dy * dy + dz * dz < 5.8) p[3 * i + 1] = -500; } a.needsUpdate = true; } }
const FACED = [...W.ALL_FIGS, ...MINE, ...BEARERS, ...CARRY];
const directors = { battle: t => { NOW = t; const u = mOf(t), id = CUT.findLast(s => t >= s.at - 1e-6)?.id;
  EARLY.haldor = id === 'heroLow'; EARLY.chief = id === 'chiefShock';
  place(false); try { W.directors.battle(u); groupAt(t, u); } finally { place(true); }
  gateAt(t); carryAt(t); pingAt(t); clearNearLens(t, id);
  if (FACES[id]) applyFaces(t, FACES[id], id === 'freeze' || id === 'turn' ? .75 : .4);
  keepFaceSteps(FACED);   // (2026-12-24: the layers' watch puts a face's pieces behind its skin: faceSteps.js)
} };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(mOf(t)); } finally { place(true); } };

// ================================================================== the light: clip 2's blizzard to the dawn shot, the test's low sun after it (turned with the field: bearing 78, 22 degrees up)
let lastK = -1;
const light = (site, t) => { const k = Math.round(sm(E.DAWN0, E.DAWN1, t) * 40) / 40; if (k === lastK) return; lastK = k; stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, mixLight(LIGHT_BLIZZARD, LIGHT_DAWN, k), 'e3Yan'); };
const STORM_SUN = { dir: [.82, .2, .36], color: '#c4d0e6', intensity: 1.2, shadow: .7, soft: .1 };   // (clip 2's)
const HAZE0 = { start: 1.5, reach: 30 }, HAZE1 = { start: 3.5, reach: 180 };
const storm = subject => ({ name: 'natural', time: 'day', sun: STORM_SUN, subject, exposure: 1.3, haze: HAZE0, air: { strength: .22 } });
const dawnLook = subject => t => { const k = sm(E.DAWN0, E.DAWN1, t), c = new T.Color(STORM_SUN.color).lerp(new T.Color(SUN.color), k), d = V(...STORM_SUN.dir).lerp(V(...SUN.dir), k).normalize();
  return { name: 'natural', time: 'dusk', sun: { dir: d.toArray(), color: '#' + c.getHexString(), intensity: lerp(1.2, SUN.intensity, k) }, subject, exposure: lerp(1.3, .95, k),
    haze: { start: lerp(HAZE0.start, HAZE1.start, k), reach: lerp(HAZE0.reach, HAZE1.reach, k) }, air: { strength: lerp(.22, .06, k) } }; };
const HOODED = new Set(['haldorFace', 'order', 'chief', 'chiefShock', 'heroLow', 'ping']);
const day = (subject, id, big = false) => ({ name: 'natural', time: 'dusk', sun: SUN, subject, ...(big ? {} : { side: 'face' }), ...(HOODED.has(id) ? { expose: true } : {}), haze: HAZE1, air: { strength: .06 } });

// ================================================================== the lenses: the test's four through the group's matrix; the clip's own in Yan (x east, z south)
const testLens = id => t => { place(false); let c; try { c = W.CAMS[id](mOf(t)); } finally { place(true); } return camW(c); };
// round 02 (the critics' S-01..S-06, F-01, F-02): every lens of the clip's own is the camera skill's call, solved on the posed figures (cineShots.frameFor, framedShot,
// pushIn, rackFocus) or the crowd skill's move (cineCrowdShots.turningWide, passAndRise; deepLens on the big views, fewLens on the few), as their tests call them.
// A lens solved on a pose is checked clear of Yan's blocks and of the guards' heads before it is taken (solidAt, clearLens: the next side is tried).
const V0 = (p, y = 0) => P(p[0], y, p[1]);
const solidAt = p => { for (const [dx, dz] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) if (stage.world.getVoxel(Math.floor(p.x + dx), Math.floor(p.y), Math.floor(p.z + dz))) return true; return false; };
const segDist = (h, a, b) => { const ab = b.clone().sub(a), k = clamp(h.clone().sub(a).dot(ab) / ab.lengthSq()); return a.clone().addScaledVector(ab, k).distanceTo(h); };
const clearLens = (pos, aim, heads = [], room = .38) => { for (let k = 0; k <= .86; k += .043) if (solidAt(pos.clone().lerp(aim, k))) return false; return heads.every(h => segDist(h, pos, aim) > room); };
// (a lens is clear of a thing when no block is on the way to each target and no mesh of the things named (the gate's leaves, the ram, the guards, the man himself) is hit)
const RAY = new T.Raycaster(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const clearOf = (pos, targets, objs) => targets.every(q => { for (let k = 0; k <= .9; k += .045) if (solidAt(pos.clone().lerp(q, k))) return false;
  const d = q.clone().sub(pos), L = d.length(); RAY.set(pos, d.normalize()); RAY.far = Math.max(.05, L - .1); return !RAY.intersectObjects(objs.filter(Boolean), true).some(h => !h.object.isPoints && !h.object.isSprite && shown(h.object)); });
const firstClear = (make, opts, targets, objs) => { let first = null; for (const o of opts) { const c = make(o); first ??= { ...c, side: 'none clear' }; if (clearOf(c.pos, targets(), objs)) return { ...c, side: JSON.stringify(o) }; } return first; };
const eyesOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .27, -.27)); };
const ndcOf = (c, q) => { const f = c.look.clone().sub(c.pos).normalize(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(), u = V(0, 0, 0).crossVectors(r, f), v = q.clone().sub(c.pos), z = v.dot(f), th = Math.tan(c.fov * PI / 360);
  return { x: v.dot(r) / z / th / (16 / 9), y: v.dot(u) / z / th, z }; };
const held = (c, at, o = {}) => pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: at, rate: .08, arc: 2, ...o });
const GROUND = P(96.5, 0, -40).y + gy0(96.5, -40);   // (the field's top in the world)
// S-02, F-02 (FACIAL S1 with CAMERA S1, cameraShotsFilm.js's two-shot and its rack): the Chief near, the man with clip 2's arrow in his board beyond him; the focus is
// pulled to the man 4 frames before he hears it; the lens then settles on him
const RACK_AT = E.FREEZE_B - 16 / 30;
// (from their right front, the Chief near, his man with the board 6 m beyond him; the first horn is south-east, on the lens's side: at it each man's eyes go to it, then
// his head turns over his right shoulder toward it, his face into the lens (FACIAL S1); the ram and its crew kept off the line to either face; the lens at their
// eye height (S1's): more of the storm's snow behind them, less of the sky)
const freezeCam = (() => { const sides = [65, 75, 55, 85]; let cam = null, used = null;
  for (const side of sides) { const c = framedShot({ pose: poseAt, subject: [chief, raider], keys: [{ t: S.freeze + .05, ...shotKind('twoShot'), height: 'eye', size: 1.1, fov: 48, side }, { t: S.freeze + 2.35, ...shotKind('twoShot'), height: 'eye', size: 1.2, fov: 48, side }] });
    poseAt(S.freeze + 1.2); const ok = c.keys.every(k => clearOf(k.c.pos, [headOf(chief), headOf(raider)], [sets.ram.frame, ...crew, raiderB, raiderC, sets.gate])); cam ??= c; if (ok) { cam = c; used = side; break; } }
  return Object.assign(rackFocus(cam, { from: chief, to: raider, at: RACK_AT, frames: 12, fstop: 1.2 }), { side: used }); })();
// S-01, F-01 `turn` (CROWD S4, T's turningWide in deepLens): high over the gate's side, turning round the host as it turns about; the field beyond is lost in the snow
const HOST_C = P(97, GROUND + 1.2, -41);
const turnCam = CS.turningWide({ at: S.turn, len: 2.8, centre: HOST_C.toArray(), az: [202, 178], r: [18, 17], h: [13, 12], drift: [0, 1.0], fov: 55 });
// S-01 `dawn` (CROWD S1 passAndRise, crowdShotsFilm.js's standArc): low along the raider centre's back rank as the light comes, out and up over it to Qi's whole host
const RANK = [V0([92.5, -46.2]), V0([87.5, -46.2])].map(v => [v.x, v.z]), QI_MID = V0([96.5, 6]);   // (east to west: away from the ram and its crew)
const dawnFly = CS.passAndRise({ at: S.dawn, rank: RANK, out: [0, -1], ground: GROUND, centre: [QI_MID.x, QI_MID.z], wide: [[RANK[1][0] - 1, 7.5, RANK[1][1] - 6.5], [RANK[1][0] - .5, 9.5, RANK[1][1] - 7.5], [RANK[1][0], 10.5, RANK[1][1] - 8]], len: 3.2, lookUp: 2.2, fov: [46, 42], clear: 7 });
// S-05 `chiefShock` (T's S02 lens, R1, on the Chief): a chest close-up from the sun's side of his face, a push of 8 % a second with an arc; the few lens behind him
poseAt(S.chiefShock + .3);
const shockC = frameFor(chief, { size: 2.3, height: 'chest', side: -15, tilt: 6, fov: 30, x: .08 });   // (15 degrees to his left, the sun's side: his face, not his hood)
// S-03, F-02 `heroLow` (CAMERA S4 lowHero with its keys, cameraShotsFilm.js's hero; the keys over the shot's 60 frames): from below on his left front, the few lens on him
const HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]];
poseAt(S.heroLow + .5);
const HERO_GROUND = (() => { const p = haldor.getWorldPosition(V(0, 0, 0)); return V(p.x, GROUND, p.z); })();   // (the field under him: the subject is the man on his horse, hooves to helmet)
const HERO_SIDE = (() => { poseAt(S.heroLow + 1); const blocks = [W.QF[1], W.QF[2], W.QF[3], W.QF[4], bear1, bear2, W.HALDOR_H];
  let best = -40, score = -1;
  for (const side of [-40, -25, -55, -70, -10, 40, 25, 55, 70, 10]) { const c = frameFor([haldor, HERO_GROUND], { ...shotKind('lowHero'), side, x: .2, fov: 56, size: 1.1, weapon: 0 }); if (!clearOf(c.pos, [eyesOf(haldor), headOf(haldor).add(V(0, -.6, 0))], blocks)) continue;
    const dir = q => q.clone().sub(c.pos).normalize(), h = dir(headOf(haldor)), gap = Math.min(...[1, 2, 3, 4].map(k => Math.acos(Math.min(1, dir(headOf(W.QF[k])).dot(h)))));
    const tops = BEARERS.map(f => { const b = f.handR.getObjectByName('banner'); return b ? ndcOf(c, b.children[1].getWorldPosition(V(0, 0, 0))) : null; }), hn = ndcOf(c, headOf(haldor));
    const flags = tops.every(q => q && q.z > 0 && Math.abs(q.x) < .92 && Math.abs(q.y) < .92 && Math.abs(q.x - hn.x) > .14);
    if (gap + (flags ? 10 : 0) > score) { score = gap + (flags ? 10 : 0); best = side; } }
  return best; })();
const heroCam = framedShot({ pose: poseAt, subject: [haldor, HERO_GROUND], ease: false, keys: HERO_KEYS.map(([n, size]) => ({ t: S.heroLow + n * 1.5 / 30, ...shotKind('lowHero'), side: HERO_SIDE, x: HERO_SIDE < 0 ? .2 : -.2, fov: 56, size: size * 1.05, weapon: 0 })) });
// S-04 (ARM G5's own lens, armActingMoves.js's shade: 35 degrees off his left front at the chest, 3.2 m, looking a little up, the hand flat over the far brow; here 47
// degrees, through the gap between two of the guards' helmets, the close-up on a longer lens from the same place), each pushed in, the few lens on him
const guardHeads = () => guards.map(headOf);
poseAt(S.aaronShade + .8);
const AARON_BLOCKS = [sets.gate, ...guards, aaron];
// (the shade at the waist, the close-up at the face with the hand kept in: each from the first side, at his eyes' height first, from which neither the gate, a guard
// nor his own arm is between the lens and his eyes, and nothing but his own arm between it and his hand)
const handA = () => aaron.handR.getWorldPosition(V(0, 0, 0));
const aaronLens = (base, opts) => { for (const o of opts) { const c = frameFor(aaron, { ...base, ...o }); if (clearOf(c.pos, [eyesOf(aaron)], AARON_BLOCKS) && clearOf(c.pos, [handA()], [sets.gate, ...guards])) return { ...c, side: JSON.stringify(o) }; }
  return { ...frameFor(aaron, { ...base, ...opts[0] }), side: 'none clear' }; };
// (the shade wider and from further round his right (G5's lens is 35-40 deg off the front), the close-up nearer his front: two angles, not one lens twice; the gate's
// passage is narrow, so the shade's lens stands no further out than 1.15 of him: a wider one is in its wall)
const SHADE_OPTS = ['over', 'eye', 'chest'].flatMap(height => [-40, -50, -32, -60, -25].map(side => ({ side, height })));
const FACE_OPTS = ['eye', 'over', 'chest'].flatMap(height => [-15, -5, -25, 10, 25, -35, 40].map(side => ({ side, height })));
const shadeC = aaronLens({ size: 1.15, fov: 30 }, SHADE_OPTS);
poseAt(S.aaronFace + 1.5);
const faceC = aaronLens({ size: 2.0, tilt: 4, fov: 24, also: [handA()] }, FACE_OPTS);
// S-06 `ping` (an insert on the buckle): the side and height round the buckle from which no hand, arm, rein or horse is between the lens and the dent, through the
// shot's frames (a ray to the dent and four round it, against Haldor and his horse); his right front first (the rein hand is his left)
const pingC = (() => { const ray = new T.Raycaster(), hit = [haldor, W.HALDOR_H].filter(Boolean), at = [E.PING - .1, E.PING + .15, E.PING + .45];
  const front = () => { haldor.updateMatrixWorld(true); const d = haldor.getWorldDirection(V(0, 0, 0)).negate(); d.y = 0; return d.normalize(); };
  const dirOf = (az, el) => { const f = front(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(); const a = az * PI / 180, e = el * PI / 180; return f.multiplyScalar(Math.cos(a)).addScaledVector(r, Math.sin(a)).multiplyScalar(Math.cos(e)).add(V(0, Math.sin(e), 0)).normalize(); };
  const limbs = () => { const pt = o => o?.getWorldPosition(V(0, 0, 0)); const hL = pt(haldor.handL), hR = pt(haldor.handR), eL = pt(haldor.elbowL), eR = pt(haldor.elbowR);
    const along = (e, h) => e && h ? [.25, .5, .75, 1.25].map(k => e.clone().lerp(h, k)) : [];
    return [hL, hR, ...along(eL, hL), ...along(eR, hR)].filter(Boolean); };
  const inFrame = (pos, b, q) => { const f = b.clone().sub(pos).normalize(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(), u = V(0, 0, 0).crossVectors(r, f), v = q.clone().sub(pos), z = v.dot(f), th = Math.tan(10 * PI / 180);
    return z > .05 && Math.abs(v.dot(r) / z / th / (16 / 9)) < 1.1 && Math.abs(v.dot(u) / z / th) < 1.1; };
  const clear = (b, pos) => { if (limbs().some(q => inFrame(pos, b, q))) return false; for (const o of [[0, 0, 0], [.04, 0, 0], [-.04, 0, 0], [0, .04, 0], [0, -.04, 0]]) { const tgt = b.clone().add(V(...o)), d = tgt.clone().sub(pos), L = d.length(); ray.set(pos, d.normalize()); ray.far = L - .07;
    if (ray.intersectObjects(hit, true).some(h => h.object.visible !== false && h.object.name !== 'the PING')) return false; } return true; };
  for (const el of [-6, 4, -14, 12, -22, 20]) for (const az of [25, 35, 15, 45, 55, 5, -10, 65, 75, -25]) { let ok = true;
    for (const tt of at) { poseAt(tt); const b = buckleAt(), pos = b.clone().addScaledVector(dirOf(az, el), .7); if (!clear(b, pos)) { ok = false; break; } }
    if (ok) { poseAt(E.PING); return { az, el, dir: dirOf(az, el) }; } }
  poseAt(E.PING); return { az: 25, el: -6, dir: dirOf(25, -6), none: true }; })();
PING_DIR.copy(pingC.dir);
// S-01 `axeWall` (CROWD S4 turningWide, deepLens): from over Qi's centre, turning round the Chief and his four before the axe-wall, they in the frame's middle
const WALL_C = P(97, GROUND + 1, -33);
const wallCam = CS.turningWide({ at: S.axeWall, len: 1.4, centre: WALL_C.toArray(), az: [-12, 2], r: [25, 24], h: [10.5, 9.5], drift: [0, -1.5], fov: 52 });
const LENS = {
  freeze: t => freezeCam(t),
  turn: t => CS.deepLens(turnCam(t), HOST_C, 9),
  dawn: Object.assign(t => CS.deepLens(dawnFly(t), V(QI_MID.x, GROUND + 1, QI_MID.z), t < dawnFly.pass[1] ? 4 : 9), { smear: dawnFly.smear }),
  aaronShade: t => CS.fewLens(held(shadeC, S.aaronShade)(t), headOf(aaron), { behind: 4 }),
  aaronFace: t => CS.fewLens(held(faceC, S.aaronFace)(t), headOf(aaron), { behind: 4 }),
  heroLow: t => CS.fewLens(heroCam(t), headOf(haldor), { behind: 9 }),
  ping: t => { const b = buckleAt(), k = clamp((t - S.ping) / .8); return CS.fewLens({ pos: b.clone().addScaledVector(pingC.dir, .7 - .05 * k), look: b, fov: 20 }, b, { behind: 2 }); },
  chiefShock: t => CS.fewLens(held(shockC, S.chiefShock)(t), headOf(chief), { behind: 9 }),
  axeWall: t => CS.deepLens(wallCam(t), WALL_C, 9),
};
for (const id of Object.keys(T_SHOT)) LENS[id] = testLens(T_SHOT[id]);
LENS_REF = LENS;
// clip 2's lamps, still burning as the day comes: turned low (DAWN), and no light of theirs on a face; the ram's lantern hangs still
LAMPS = hangGateLamps(sets, [], { level: DAWN, people: [] });
const SUBJ = { freeze: [chief, raider], aaronShade: [aaron], aaronFace: [aaron], heroLow: [haldor], ping: [haldor], chiefShock: [chief], haldorFace: W.SUBJECT.haldorFace, order: W.SUBJECT.order, chief: W.SUBJECT.chief };
const BIG = new Set(['turn', 'dawn', 'plan', 'axeWall']);
// round 02 (B-08): Aaron's two shots in the field's dawn, not night-blue: the same sun (its bearing, colour and strength), its shade in the breach filled by the
// sunlit snow beyond the gate (a warm bounce from the south, a warm sky and ground) and opened up; the high view of both hosts without the white wash (below)
const GATE_DAWN = { sun: { ...SUN, shadow: .55 }, ambient: { sky: '#e6c2b4', ground: '#f2dcc6', intensity: .95 }, bounce: { color: '#ffcf9e', intensity: .55, az: 12, el: -12 },
  exposure: 1.2, grade: { saturation: 1.1, contrast: 1.05, lift: [.016, .01, .004], gain: [1.03, 1, .96], grain: .012 } };
const PLAN_CLEAR = { exposure: .9, haze: { start: 6, reach: 400 }, air: { strength: 0 }, grade: { saturation: 1.12, contrast: 1.1, lift: [0, 0, .006], gain: [1, 1, 1], grain: .012 } };
const lookOf = id => id === 'freeze' || id === 'turn' ? storm(SUBJ[id] ?? null) : id === 'dawn' ? dawnLook(null)
  : id === 'aaronShade' || id === 'aaronFace' ? { ...day(SUBJ[id] ?? null, id, false), ...GATE_DAWN } : id === 'plan' ? { ...day(null, id, true), ...PLAN_CLEAR } : day(SUBJ[id] ?? null, id, BIG.has(id));
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: lookOf(sh.id), ...(LENS[sh.id].smear ? { smear: LENS[sh.id].smear } : {}) })));
compactCast([...W.ALL_FIGS, ...W.ALL_HORSES, ...MINE, ...BEARERS], { rig, skipHidden: true });

// ================================================================== mount
const physics = createBake({ duration: END, from: 0 });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 303, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
// round 02 (Opus F-01, Gemini F-04): in the blizzard the field beyond about 45 m is lost in the snow (the game's fog drawn in to 14-58 m), and it lifts with the light
// (E.DAWN0-DAWN1) to the game's own; the high view of both hosts without the white wash
const FOG0 = { near: 14, far: 58 };
{ const before = scene.onBeforeRender; scene.onBeforeRender = (...a) => { before?.(...a); if (!scene.fog) return; if (CUT.findLast(s => NOW >= s.at - 1e-6)?.id === 'plan') { scene.fog.far = Math.max(scene.fog.far, 250); scene.fog.near = 218; }   // (2026-12-23: 60 m further than the game's own, which cut Yan's castle in half)
  if (NOW < E.DAWN1) { const k = sm(E.DAWN0, E.DAWN1, NOW); scene.fog.near = lerp(FOG0.near, scene.fog.near, k); scene.fog.far = lerp(FOG0.far, scene.fog.far, k); } }; }
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...MINE, ...BEARERS, ...CARRY], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT,
  debug: { W, D, mg, stage, sets, camW, F, field: window.__yanField, yanGround, LAMPS } });
// the builder's probe (round 02): the lens of the frame (where it is, whether it is in a block), the sides the solved lenses took, the heads and the banners (to set the
// bearers' marks), the faces' state
window.pilot.probe = () => { const w = o => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)).toArray().map(v => +v.toFixed(2)); }, r2 = v => v && v.toArray().map(x => +x.toFixed(2));
  const id = CUT.findLast(s => NOW >= s.at - 1e-6)?.id, c = LENS[id]?.(NOW);
  const top = f => { const b = f.handR.getObjectByName('banner'); if (!b) return null; return w(b.children[1]); };
  const ft = n => { const x = face.tracks?.[n]?.(NOW); return x && { emotion: typeof x.emotion === 'string' ? x.emotion : 'pose', lidU: +(x.lidU ?? 0).toFixed(2), browY: +(x.browY ?? 0).toFixed(2), mouthOpen: +(x.mouthOpen ?? 0).toFixed(2) }; };
  return { id, cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov, lens: c.lens && { fstop: c.lens.fstop, focus: typeof c.lens.focus === 'number' ? +c.lens.focus.toFixed(2) : r2(c.lens.focus) } }, inBlock: c ? solidAt(c.pos) : null,
    solved: { freeze: freezeCam.side, shade: shadeC.side, face: faceC.side, hero: HERO_SIDE, ping: { az: pingC.az, el: pingC.el, none: !!pingC.none }, GROUND: +GROUND.toFixed(2) }, OX, OZ,
    carry: { champ: [w(champ), w(champ.head)], bm: [bm1, bm2, bm3].map(f => w(f)), axe: champ.props.weapon ? w(champ.props.weapon) : null },   // (round 03: where clip 2's fallen champion and board men are)
    heads: { haldor: w(haldor.head), chief: w(chief.head), aaron: w(aaron.head), QF: [1, 2, 3, 4].map(k => W.QF[k].visible ? w(W.QF[k].head) : null), RF: [1, 2, 3, 4].map(k => W.RF[k].visible ? w(W.RF[k].head) : null) },
    bearers: BEARERS.map(f => ({ at: w(f), top: top(f) })), faces: { haldor: ft('haldor'), chief: ft('chief'), board: ft('board'), aaron: ft('aaron') }, fog: scene.fog && [+scene.fog.near.toFixed(1), +scene.fog.far.toFixed(1)] };
};
