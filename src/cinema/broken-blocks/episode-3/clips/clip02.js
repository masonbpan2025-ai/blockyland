import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { impactCam } from '../../../cineCamera.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as SW from '../../../cineSwordFight.js';
import * as SF from '../../../cineFigureSurface.js';
import { route } from '../../../cineGait.js';
import { frameFor, framedShot, pushIn, snapZoom } from '../../../cineShots.js';
import { archerShot, archerShotTimes } from '../../../cineArcherShot.js';
import { turningWide, deepLens } from '../../../cineCrowdShots.js';
import * as C1 from '../../../brokenCastGemini4.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle, ramKeys, HIT as HIT1, PUSH } from '../../episode-1/clips/clip16/gate.js';
import { CAST, buildEntry, buildClose } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit } from './yanBattle/kit.js';
import { makeField, GY } from './yanBattle/field.js';
import { GATE, RAM_HIT, LIGHT_BLIZZARD } from './clip02/sets.js';
import { gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { createMoves } from './clip02/archery.js';
import { CAP_AT, BOARD_AT, BOARD_BACK, OXA, OZA, WALL_LIFT, toA, yawA, CHAMP_X, archeryMarks, RANK_DX, yanArcher, closeRaider, twelveArchers, boardUp, armChampion, makeScroll } from './clip02/carry.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, sOf } from './clip02/timeline.js';
import { MIX, makeSound } from './clip02/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 2 (PLAN row 2, I.1 The Gate Breaks; B-10, 2026-12-18, the full order). The night at Yan's south gate is three tests in one place:
//  - the Yan battle's world (yanBattle/world.js, the hammer-and-anvil test's 475 men in ONE group on the snow before the gate, clip 3's): its raider host, all
//    234 (three blocks of 72 foot, the 12 riders and their champion), stands before the gate in the blizzard, the foot turned to the gate (clip 3's copy hook);
//    Qi is not yet on the field (the world's two hooks: its copies and riders not drawn, its named men hidden). The copies live on the clip's clock (breath,
//    glances, the roar when the gate goes and at the taunt), easing to clip 3's stillness by the end.
//  - the archery test (clip02/archery.js, generated from skillTests/archeryMoves.js) in a second group laid on the gate: its rank (twelve, six kneeling) is
//    Yan's garrison on the wall-walk over the gate (lifted 8 m onto it), its shield line the rammers' four board men (S4), its champion the raiders' champion
//    (S7-S9), its captain Aaron, who shoots the last arrow from the breach (S2's slow release). Its own clock: clip02/timeline.js `win`, `rate`, sOf.
//  - episode 1's ram and gate (clip16/gate.js: ramKeys, leafAngle, its pushers' straight arms) as clips 3-7 import them.
// Its end is clip 3's start: the Chief and his man in the broken gate, the two beside, the ram hauled back with its four, Aaron behind his three locked guards.
const F = await makeField({ also: gateLampBlocks });   // (2026-12-24: the gate's lamps, clip02/lamps.js: only this clip asks for them)
const { sets, stage, scene, OX, OZ, mg, place, camW } = F, LAMPS = hangGateLamps(sets, E.BLOWS);
const { PI, sin, cos, min, max, abs } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => F.at(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const NORTH = 0, SOUTH = PI;
const gy0 = sets.groundY, GW = {};
const gyW = (x, z) => GW[`${x},${z}`] ??= gy0(x, z);
const idOf = t => CUT.findLast(s => t >= s.at - 1e-6)?.id ?? CUT[0].id;

// ================================================================== the marks (Yan: x east, z south; the wall's outer face z -60, its walk at y 12, the passage x 95-98)
const AARON = [95.5, -63.8], LOCKS = [[96.4, -62.5], [97.4, -62.5], [95.6, -62.5]], WAIT = [[96.9, -65.0], [97.9, -63.8], [93.7, -63.7]];   // (clip 3's AARON, LOCKS)   // (round 03: g2 0.2 m east, his sword 0.1 m into the passage's west wall at 95.4)   // (round 03: g2 0.3 m further from the wall's inner face, which his shield touched at 15.6 s)
// (round 02: g2 waits 0.5 m further west, clear of Aaron's reach to his quiver (Gemini B-02); raiderB waits 3.7 m east of the champion's line, not beside it (M-06))
const CHIEF_AT = [102.0, -54.6], RAIDER_AT = [96.0, -55.3], RB_AT = [91.8, -54.8], RC_AT = [89.4, -55.8];                                     // (clip 3's)
const CHIEF_ORDER = [100.6, -48.8], RB_FROM = [93.2, -49.0], RB_VIA = [92.6, -52.6], RC_FROM = [85.6, -47.8], RC_VIA = [87.0, -54.4];   // (round the banner and the champion's body)
const RAM_Z = RAM_HIT + 7.0, CREW_X = [GATE.x - 2.15, GATE.x - 2.15, GATE.x + 2.15, GATE.x + 2.15], CREW_DZ = [.2, 1.9, .2, 1.9];          // (clip 3's)
const MARKS = archeryMarks();   // (clip02/carry.js: the marks clip 3 carries on)

// ================================================================== the people
const mk = (id, name) => K.makeFigure(id, { name });
// (the archers, the board men and the champion: clip02/carry.js)
const [board, raiderB, raiderC, g0, g1, g2, c0, c1, c2, c3, sentry] = await Promise.all([mk('raiderVindicator0', 'board'), mk('raiderVindicator0', 'raiderB'), mk('raiderPillager0', 'raiderC'),
  mk('yanScout1', 'g0'), mk('yanScout1', 'g1'), mk('yanScout1', 'g2'), mk('raiderVindicator0', 'crew0'), mk('raiderVindicator0', 'crew1'), mk('raiderVindicator0', 'crew2'), mk('raiderVindicator0', 'crew3'),
  mk('raiderVindicator0', 'sentry')]);
const [bm1, bm2, bm3, champ] = await Promise.all([closeRaider(11, 'bm1'), closeRaider(13, 'bm2'), closeRaider(15, 'bm3'), closeRaider(5, 'champion')]);
const archers = await twelveArchers();
const aaron = await (async () => { const entry = { ...CAST.find(e => e.id === 'aaronBarefoot') }; delete entry.archer; const { figure } = await buildEntry(entry); figure.name = 'aaron'; return figure; })();
for (const k of ['sword', 'weapon', 'spear', 'shield', 'bow']) if (aaron.props?.[k]) aaron.props[k].visible = false;
// (round 02, Gemini B-02) one quiver: the cast's own (parts on his chest, tilted .35 to the right shoulder blade) is hidden, the archer kit's is the one he draws from
for (const m of aaron.chest.children) if (m.isMesh && Math.abs(m.rotation.z + .35) < 1e-3 && Math.abs(m.position.z - .22) < 1e-3) m.visible = false;
// the boards: the realm's (clip 3's board raider's), the planks' face where the test's arrows go in (.185)
const BOARDS = [board, bm1, bm2, bm3];
for (const f of [...BOARDS, sentry]) boardUp(f);
{ const arrow = AR.makeWarArrow(), sh = board.props.shield;   // clip 3's arrow, standing in his board from before the clip (the board's north face), its shaft out to the north
  const d = V(.06, 1, -.08).normalize(); arrow.quaternion.setFromUnitVectors(V(0, 0, -1), d); arrow.position.set(-.1, -.185, .1).addScaledVector(d, -(.49 - .035)); sh.add(arrow); }
// the champion: the biggest of the raid, his axe in his fist (the test's champion: its weapon is what leaves his hand)
armChampion(champ);
sentry.visible = false;
const guards = [g0, g1, g2], crew = [c0, c1, c2, c3];
const kits = guards.map(g => SW.swordKit(g, { hand: 'R', shield: true }));   // (solved before any group is turned: COMMON, kits in the wrong frame)
const ARCH_FIGS = [aaron, ...archers, sentry, ...BOARDS, champ];
const YAN_FIGS = [...guards, ...crew, raiderB, raiderC];
const RANK = new Set(archers);

// ================================================================== the Yan battle's world: the raider host before the gate (Qi not yet on the field)
const story = { id: 'broken-blocks-3-clip02', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Night at the Gate', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.comes + .8, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const U0 = .25;   // (the world's second all clip long: the test's standing, clip 3's first)
const yanGround = stage.groundAt;
stage.groundAt = () => GY;
// the copies: the raider foot face the gate they storm (clip 3's turn); they breathe and glance on the clip's own clock, roar with weapons up as the gate goes
// and as the Chief laughs, each his own beat; all of it eases out by the end (clip 3 starts on them standing)
// (B-11 sweep, 2026-12-18) the host is never a still parade: every man breathes, shifts his weight and looks about on his own beat. Its arms move only where the
// story says "axes up": the roar as the gate goes (seen behind the axeman in `comes`) and the jeer behind the Chief from his stride up to the gate to his taunt's
// end, each man starting on his own beat, at his own height. The answer to the Chief's order is a shout (chins up, mouths open), no arms. All of it eases to
// clip 3's stillness by the end.
const ROARS = [[E.ROAR0, 15.9], [S.chiefIn + .5, E.TAUNT - .2], [E.TAUNT + 4.5, E.TAUNT + 6.6], [S.tauntB + .8, S.tauntB + 4.6]], SHOUT = [E.ORDER + .25, E.ORDER + 1.9];
let FALL_T = null, FALL_AT = null;   // (the champion's fall, film time and Yan's (x, z): set once the archery test is made)
const copy = (f, s, u, t, row, col, h1) => {
  if (!/^rd/.test(u)) { f.skip = true; return; }
  if (s.kind === 'horse' || s.dead) return;
  f.yaw = (f.yaw ?? 0) + PI;
  // the column behind the ram stands half a metre further back (made room for it): at the end of the haul its four stand where the front rank stood
  { const X = 96.5 + f.z, Z = -26 - f.x; if (X > 94.9 && X < 99.1 && Z > -46.8 && Z < -37) f.x -= .55; }
  const fade = 1 - sm(END - 1.6, END - .4, NOW), ph = h1 * 17.3 + row * .7 + col * 1.3, h2 = ((row * 13 + col * 7) % 17) / 17;
  f.lean = (f.lean ?? 0) + (.03 * sin(NOW * (.9 + .5 * h1) + ph)) * fade; f.headYaw = (f.headYaw ?? 0) + .3 * sin(NOW * (.33 + .3 * h2) + ph) * fade;
  f.headPitch = (f.headPitch ?? 0) + .06 * sin(NOW * (1.0 + h1) + ph * 1.7) * fade;
  { const d = SHOUT[0] + .6 * h1 + .25 * h2, e = SHOUT[1] + .4 * h1, on = sm(d, d + .25, NOW) * (1 - sm(e, e + .5, NOW)); if (on > 0) { f.headPitch -= .16 * on; f.expr = ['fierce', 'angry', 'fierce', 'grim'][(row + col) % 4]; } }
  for (const [a, b] of ROARS) { const d = a + .6 * h1 + .25 * h2, e = b + .4 * h1, on = sm(d, d + .25, NOW) * (1 - sm(e, e + .5, NOW)); if (on > 0) { f.brandish = Math.max(f.brandish ?? 0, on * (.55 + .45 * abs(sin(NOW * (2.1 + h1) + col)))); f.expr = ['fierce', 'angry', 'fierce', 'grim'][(row + col) % 4]; } }
  // (round 02, Opus F7, Gemini m-02, the lead's answer 4) the nearest men answer their champion's fall, each his own way and on his own beat: thrown back a
  // little, axes up, a shout with the chin up, or the head turned down to him; then still again
  if (FALL_T !== null) { const X = 96.5 + f.z, Z = -26 - f.x, dd = Math.hypot(X - FALL_AT[0], Z - FALL_AT[1]);
    if (dd < 20) { const d = FALL_T + .1 + .45 * h1 + .02 * dd, e = d + .55 + .6 * h2, on = sm(d, d + .18, NOW) * (1 - sm(e, e + .6, NOW)), kind = (row * 5 + col * 3) % 4;
      if (on > 0) { if (kind === 0) { f.lean -= .16 * on; f.headPitch -= .12 * on; } else if (kind === 1) { f.brandish = Math.max(f.brandish ?? 0, .85 * on); f.expr = 'angry'; }
        else if (kind === 2) { f.headPitch -= .2 * on; f.expr = ['fierce', 'angry'][col % 2]; } else { f.headYaw += (h2 > .5 ? .55 : -.55) * on; f.headPitch += .18 * on; } } } }
};
const W = await createYanBattle({ kit: createKit(), stage: F.stage2, group: mg, root: scene, copy, skipCopy: true, skipRider: side => side === 'qiRiders', early: () => false,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...ARCH_FIGS, ...YAN_FIGS], audioDir: K.AUDIO_DIR }); return D; } });
for (const a of W.ALL_FIGS) mg.add(a);
place(true);
const { chief } = W;
const KEEP = new Set([chief]);
const hideQi = () => { for (const f of W.ALL_FIGS) if (!KEEP.has(f)) f.visible = false; for (const h of [W.HALDOR_H, W.JH?.q]) if (h) h.visible = false; chief.visible = true; };
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const CHIEF_CARRY = { armR: [.12, .5, 0], elbowR: .3 }, AXE_CARRY = { armR: [.42, .1, 0], elbowR: 1.25 };   // (clip 3's carries)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ---- the Chief (the world's own figure, posed in its group): the order to the ram (ARMY S2, the test's orderMan, copied: the axe up from low in 16 frames,
// held 13, down to his side; armyRushBattleFilm.js:604), then the stride up to the breach, then clip 3's stand
function orderMan(fig, at, { side = 'R', seed = 1, axe = false, hold = 13, keep = false, out = .08 } = {}) {
  const Pf = A.posesFor(fig), stand = A.idle(seed, { base: Pf.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: side });
  const up = { ...Pf.commandRaise, ...A.reach(fig, Pf.commandRaise, { side, toward: [out, 1, .12], extend: 1, blade: axe ? [.05, 1, .3] : 'arm', ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const low = { ...Pf.commandSlouch, ...A.reach(fig, Pf.commandSlouch, { side, toward: [.2, -1, .3], extend: .95, blade: axe ? [.2, -.3, .9] : [.3, -.4, .85], ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const down = { ...Pf.heroStand, ...A.reach(fig, Pf.heroStand, { side, toward: [.35, -1, .25], extend: .97, blade: axe ? [.2, -.3, .9] : [.4, -.35, .85] }) };
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: axe ? 16 : 8, top: 2, strike: axe ? 6 : 3, hold, settle: 18, over: .04, then: keep ? up : down, show: false, give: .15 }] });
}
const chiefOrder = orderMan(chief, E.ORDER, { seed: 7, axe: true });
const inT = (X, Z) => F.inTest(X, Z), TEST_NORTH = NORTH - PI / 2;
const CO = inT(...CHIEF_ORDER), CA = inT(...CHIEF_AT);
const chiefWalk = route([[E.CHIEF0, CO.x, CO.z, { yaw: TEST_NORTH }], [E.CHIEF1, CA.x, CA.z, { yaw: TEST_NORTH }]], { leg: chief });
// (round 02, the lead's answer 2, Opus m4, Gemini M-02) the Chief carries his axe as his order leaves it (orderMan's `down`: at his side, the head low), not straight
// out sideways; through his stride up to the breach (26.0-29.5) he drags it, the head trailing at the snow, and lifts it to the carry under the cut to tauntA
const PCH = A.posesFor(chief), CH_DOWN = { ...PCH.heroStand, ...A.reach(chief, PCH.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.2, -.3, .9] }) };
const CH_DRAG = A.reach(chief, PCH.heroStand, { side: 'R', toward: [.3, -1, -.22], extend: .97, blade: [.1, -.5, -.86] });
const idleChief = live(12, CH_DOWN, .02);
const dragOf = t => sm(E.CHIEF0 + .1, E.CHIEF0 + .6, t) * (1 - sm(S.tauntA - .05, S.tauntA + .3, t));
// (lead look, 2026-12-19) `tauntB`: "your gate is kindling, | and nobody under heaven | is coming!" (the voice: 40.2-41.9, 41.95-42.75, 42.9-43.65 s) acted
// with the trunk and the head, his arms as they are: he leans in on "your gate is kindling" (commandSlouch's trunk), tosses his head back on "nobody under
// heaven" (cheer's trunk and head, from a dip), and leans in harder on "is coming!" (commandDip's trunk), then settles; the body-acting test's beats
const trunkOf = (p, k, extra = {}) => ({ lean: p.lean * k, spine: (p.spine ?? 0) * k, twist: (p.twist ?? 0) * k * .3, tilt: (p.tilt ?? 0) * k, ...extra });
const chiefWith = (t, d) => { const b = idleChief(t); return { ...b, ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, (b[k] ?? 0) + v])) }; };
const LEAN_IN = trunkOf(A.POSES.commandSlouch, .6, { headPitch: -.06 }), TOSS = trunkOf(A.POSES.cheer, 1, { twist: .05, headPitch: A.POSES.cheer.headPitch * 1.4, headRoll: .16, headYaw: -.22 });
const LEAN_HARD = trunkOf(A.POSES.commandDip, .55, { headPitch: -.04, headYaw: .06 });
const chiefTaunt = A.act(chief, { base: idleChief, parts: ['torso', 'head'], beats: [
  // (round 02, Opus F2, Gemini M-03) the laugh (the take's 4.7-6.1 s: 34.5-35.9) with the head thrown back and shaking, then "Look around" leaning in, the
  // head turning to the burnt wall and back to Aaron, held, settling before tauntB's lean; trunk and head only (no arm move is named)
  { name: 'the laugh: the head thrown back', at: E.TAUNT + 4.6, wind: chiefWith(E.TAUNT + 4.45, { ...LEAN_IN, headPitch: -.12 }), hit: chiefWith(E.TAUNT + 4.6, TOSS), anticipation: 4, top: 2, strike: 6, chain: true },
  { name: 'the laugh: the head shakes', at: E.TAUNT + 5.25, hit: chiefWith(E.TAUNT + 5.25, { ...TOSS, headYaw: .2, headRoll: -.08, lean: TOSS.lean * .7 }), anticipation: 2, top: 0, strike: 9, chain: true },
  { name: 'Look around: leans in, his head to the wall', at: E.TAUNT + 6.25, hit: chiefWith(E.TAUNT + 6.25, { ...LEAN_IN, headYaw: -.42, headPitch: -.1 }), anticipation: 4, top: 0, strike: 12, chain: true },
  { name: 'your wall is ash: back to Aaron', at: E.TAUNT + 7.2, hit: chiefWith(E.TAUNT + 7.2, LEAN_IN), anticipation: 3, top: 0, strike: 10, hold: 60, settle: 30 },
  { name: 'leans in: your gate is kindling', at: S.tauntB + .55, hit: chiefWith(S.tauntB + .55, LEAN_IN), anticipation: 4, top: 0, strike: 12, chain: true },
  { name: 'tosses his head: nobody under heaven', at: 42.2, wind: chiefWith(42.0, { ...LEAN_IN, headPitch: -.2, lean: LEAN_IN.lean + .05 }), hit: chiefWith(42.2, TOSS), anticipation: 5, top: 1, strike: 4, chain: true },
  { name: 'leans in harder: is coming!', at: 43.15, hit: chiefWith(43.15, LEAN_HARD), anticipation: 3, top: 0, strike: 8, hold: 30, settle: 24 },
] });
const withDrag = (p, w) => w <= 0 ? p : A.blendPose(p, { ...p, ...CH_DRAG }, w, chief);
function chiefAt(t) {
  if (t < E.CHIEF0) { act(chief, { x: CO.x, z: CO.z, yaw: TEST_NORTH, y: GY }, U0, { ...upper(chiefOrder(t)), y: GY }); return; }
  const g = chiefWalk(t), k = sm(E.CHIEF0, E.CHIEF0 + .5, t);
  act(chief, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, y: GY }, U0, { ...withDrag(A.blendPose(upper(chiefOrder(t)), chiefTaunt(t), k), dragOf(t)), y: GY });
}

// ================================================================== the archery test's world, laid on the gate (clip02/archery.js)
const ag = new T.Group(); ag.name = 'the archery test on Yan\'s gate'; scene.add(ag);
for (const f of ARCH_FIGS) ag.add(f);
const AQ = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2), AAT = P(OXA, 1, OZA), MA = new T.Matrix4().compose(AAT, AQ, V(1, 1, 1));
const placeA = on => { if (on) { ag.position.copy(AAT); ag.quaternion.copy(AQ); } else { ag.position.set(0, 0, 0); ag.quaternion.identity(); } ag.updateMatrixWorld(true); };
const toWA = p => p.clone().applyMatrix4(MA), camA = (c, lift = 0) => c && ({ ...c, pos: toWA(c.pos).add(V(0, lift, 0)), look: toWA(c.look).add(V(0, lift, 0)) });
// (round 03, the lead's answer to Gemini B-01: the rank re-laid, one archer to a crenel, shooting out through it; the second rank behind the merlons:
// clip02/carry.js archeryMarks says how. RANK_DX is shared with clip 3)
const RANK_IX = new Map(archers.map((a, i) => [a, i])), RANK_DZ = () => 0;
const poseA = (fig, w, t, q) => { const i = RANK_IX.get(fig); if (i === undefined) { D.act(fig, w, t, q); return; } D.act(fig, { ...w, x: w.x + RANK_DX(i), z: w.z + RANK_DZ(i) }, t, { ...q, y: (q.y ?? GY) + WALL_LIFT }); };
placeA(false);
const MV = createMoves({ wei: aaron, archers, sentry, shields: BOARDS, gor: champ }, { GY, pose: poseA, root: ag, all: true, marks: MARKS });
placeA(true);
stage.groundAt = yanGround;
const dust = A.createDust(ag, { color: 0xe8eef4 });
for (const e of MV.events) dust.burst(e, e.n);
for (const i of MV.impacts) if (i.to === 'the ground') dust.burst({ t: i.t, kind: 'skid', at: [i.at[0], GY, i.at[2]], dir: [1, 0], strength: .35, n: 4, low: .2, back: .2, size: .3 }, 4);
const KW = MV.kits.wei, T5 = MV.times, AXE_LAND = T5.T_FALL + T5.AXE_AIR;
// ---- Aaron's own (the clip's clock): his bow carried; ARCH S1 `again`, the next arrow from the quiver onto the string with the bow low (Act I's never-loosed
// arrow, at the clip's E.NOCK); walked up the passage and back
const capBody = { ...toA(...CAP_AT), yaw: yawA(SOUTH) }, AW = toA(...AARON), AC = capBody;
const B1 = { take: 6, grasp: 3, nock: 10, set: 12, hold: 10, follow: 40, recover: 12 }, NEXT_SET = Math.round((1e3 - E.NOCK) * 30) - (B1.hold + AR.SHOT.draw - AR.SHOT.overlap + AR.SHOT.raise + B1.nock + B1.grasp + B1.take);   // (Act I's B1, its formula)
const seqNext = KW.archer.shots([{ release: 1e3, target: [capBody.x + 20, GY + 1.3, capBody.z], bodyAt: () => ({ x: AW.x, z: AW.z, yaw: capBody.yaw, y: GY }), beats: { ...B1, set: NEXT_SET }, name: 'the next arrow (not loosed in this clip)', unseen: true }]);
AR.solveShots([seqNext]);
const aaronUp = route([[E.AARON0, AW.x, AW.z, { yaw: yawA(SOUTH) }], [E.AARON1, AC.x, AC.z, { yaw: yawA(SOUTH) }]], { leg: aaron });
const aaronBack = route([[E.BACK0, AC.x, AC.z, { back: true }], [E.BACK1, AW.x, AW.z, { yaw: yawA(SOUTH) }]], { leg: aaron });
const idleAaron = live(11, A.addPose(REST, { lean: .04 }), .02), BOWARM = { armL: [.3, -.3], elbowL: 1.55 };
// (lead look, 2026-12-19) `burst`: as the gate flies in his string hand goes to the quiver (the archery test's own reach, ARCH S1's `take`), the bow low at
// the ready; from the cut into `burst` to the cut out of it (he is not seen again until he stands at the cap as the test's captain)
const QUIVER0 = E.BLOWS[2] + .3, GATE_A = toA(GATE.x, GATE.z), LOOK_GATE = V(GATE_A.x, GY + 1.6, GATE_A.z);
const AIM_GATE = (() => { const d = V(GATE_A.x - AW.x, 0, GATE_A.z - AW.z).normalize(); return V(d.x, -.35, d.z).normalize(); })();
function aaronAt(t, s) {
  const id = idOf(t), partB = t >= S.comes && t < S.chiefIn;
  if (partB && t >= E.AARON1) return;   // (the test's captain: posed by direct.champion at his mark)
  const g = t < E.AARON0 ? { ...AW, yaw: yawA(SOUTH), phase: 0, stride: 0 } : t < E.AARON1 ? aaronUp(t) : t < E.BACK0 ? { ...AC, phase: 0, stride: 0 } : aaronBack(t);
  const body = { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, back: g.back, y: GY };
  KW.t = t;
  if (t >= E.NOCK - 1.6) { seqNext.at(t, { ...body, ...upper(idleAaron(t)) }); return; }
  if (t >= S.burst && t < S.comes) { KW.archer.apply({ ...idleAaron(t), ...body }, { aim: AIM_GATE, look: LOOK_GATE, raise: 0, draw: 0, quiver: sm(QUIVER0, QUIVER0 + .35, t), arrow: null, after: null }); return; }
  KW.archer.carry({ ...idleAaron(t), ...BOWARM, ...body }, { tilt: .35 });
}
// ---- (round 02, Opus F3, Gemini M-07) Aaron's last arrow (S9's) made as the archery skill makes S2: cineArcherShot.archerShot played by the kit's own shooter
// (archeryMoves.js 266/302), its times fitted to the plan's cuts (draw 20.5, the release again in slow motion from 21.5, the cut to the fall at 23.3): the lens
// going in on the draw, the slow wide with the rack to the arrow, the pull-out to the champion. The champion is read where he stands when it lands (the test's
// clock at the cut); the test's own Act V arrow (seqW5) is hidden while this one flies and lands from the cut on, as before
placeA(false);
const S9 = (() => { const sHit = sOf(S.falls - 1e-3); KW.t = sHit; for (const k of MV.kits.archers) k.t = sHit; MV.direct.champion(sHit); champ.updateMatrixWorld(true);
  const depth = champ.spec?.torso?.size?.[2] ?? .3, aim = champ.chest.localToWorld(V(.04, .3, -depth / 2 - .03)), body = s => MV.seqW5.list[0].bodyAt(s), cap = body(sHit), dist = Math.hypot(aim.x - cap.x, aim.z - cap.z);
  let tm = null, best = 9;
  // (a 7.5 m flight is 0.14 s: the kit's slow stretch takes at most 55% of it, so the slow motion's rate is what is fitted, the test's 52 m/s kept if it can be)
  for (let sp = 52; sp >= 44 && !tm; sp -= .5) for (let k = 12; k <= 30 && !tm; k += .5) for (let pull = 18; pull >= 6 && !tm; pull--) {
    const c = archerShotTimes({ at: S.draw, distance: dist, speed: sp, lead: 2, draw: 15, hold: 8, after: 5, slow: 53, rate: [1 / k, 1.5 / k], pull, cutBefore: 2, stay: 28 }), e = Math.abs(c.cutToHit - S.falls);
    if (Math.abs(c.cut - S.slow) < 1e-4 && e < 1e-4) tm = c; else if (e < best) best = e; }
  if (!tm) throw new Error(`clip 2: no archerShot times fit the cuts (${best.toFixed(3)} s off)`);
  const seq = archerShot({ archer: aaron, base: { x: cap.x, z: cap.z }, target: champ, aim, times: tm, side: 1, shooter: KW.archer.shooter({ body, sink: .14, clear: .3 }) });
  return { seq, tm, dist };
})();
placeA(true);
// ---- the board men outside the test's Act III: braced as the test leaves them (shieldBrace into shieldCrush, idle over it); then the three withdraw to the host
// and the Chief's man walks to his mark by the gate (clip 3's raider, his board braced)
const PB = BOARDS.map(f => A.posesFor(f));
const braced = BOARDS.map((f, j) => A.idle(61 + 7 * j, { base: A.blendPose(PB[j].shieldBrace, PB[j].shieldCrush, .5 + .1 * (j % 2)), kinds: ['shiftFoot', 'glance'], period: 1.4 + .15 * j }));
const BW0 = S.comes + 2.6, BW1 = S.comes + 6.0;   // (the three withdraw while the champion comes on: out of the Chief's way before he strides up)
const boardRoutes = BOARDS.map((f, j) => { const a = toA(...BOARD_AT[j]);
  if (j === 0) { const b = toA(...RAIDER_AT); return route([[E.CHIEF0 + .3, a.x, a.z, { yaw: yawA(NORTH) }], [E.CHIEF1 - .2, b.x, b.z, { yaw: yawA(NORTH) }]], { leg: f }); }
  const b = toA(...BOARD_BACK[j]); return route([[BW0 + .3 * j, a.x, a.z, { yaw: yawA(NORTH) }], [BW1 + .3 * j, b.x, b.z, { yaw: yawA(NORTH) }]], { leg: f }); });
const idleBoard = live(13, A.addPose(REST, { lean: .06, ...AXE_CARRY }));
// (round 02, Gemini M-04) the three back at their marks do not hold the brace for 17 s: each straightens, his board lowered before him, on his own beat
const STOOD = BOARDS.map((f, j) => { const lv = live(70 + 3 * j, A.addPose(REST, { lean: .04 + .02 * j, ...AXE_CARRY })); return t => A.blendPose(lv(t), PB[j].shieldBrace, .4 + .08 * j, f); });
function boardsAt(t) {
  BOARDS.forEach((f, j) => { const g = boardRoutes[j](t), moving = (g.stride ?? 0) > .02;
    const up = j > 0 ? sm(BW1 + .3 * j + .4 + .35 * j, BW1 + .3 * j + 1.3 + .35 * j, t) : 0;
    const base = j === 0 && t >= E.CHIEF1 - .2 ? A.blendPose(idleBoard(t), A.posesFor(board).shieldBrace, .85, board) : up > 0 ? A.blendPose(braced[j](t), STOOD[j](t), up, f) : braced[j](t);
    poseA(f, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0 }, t, { ...upper(base), y: GY }); });
}
// ---- the champion before his walk (Part A): he stands before the host, his axe low at his side
const G0 = MV.marks.G_FROM, idleChamp = live(15, A.addPose(A.POSES.heroStand, AXE_CARRY), .03);
const champStand = t => poseA(champ, { x: G0[0], z: G0[1], yaw: PI / 2, phase: 0, stride: 0 }, t, { ...idleChamp(t), y: GY });   // (the test's WEST: facing the gate)

// ================================================================== Yan's own people (Yan's coordinates): the guards, the ram's four, the Chief's two
const guardPose = i => { const kt = kits[i]; return { ...kt.guard, ...Object.fromEntries(['armL', 'elbowL', 'wristL'].filter(n => kt.takes.braced[n] !== undefined).map(n => [n, kt.takes.braced[n]])) }; };
const GUARD_UP = guards.map((g, i) => guardPose(i)), GUARD_READY = guards.map((g, i) => kits[i].guard);
const guardRoutes = guards.map((g, i) => { const [ax, az] = WAIT[i], [bx, bz] = LOCKS[i], a = P(ax, 0, az), b = P(bx, 0, bz);
  return route([[E.LOCK0 + .25 * i, a.x, a.z, { yaw: SOUTH }], [E.LOCK1 + .2 * i - .4, b.x, b.z, { yaw: SOUTH }]], { leg: g }); });
const idleG = guards.map((_, i) => live(30 + i, REST, .02));
const baseG = guards.map((g, i) => t => { const up = sm(E.BOARDS + .12 * i, E.BOARDS + .12 * i + .35, t), base = A.blendPose(upper(GUARD_READY[i]), upper(GUARD_UP[i]), up, g), lv = idleG[i](t);
  for (const n of ['headYaw', 'headPitch']) if (typeof lv[n] === 'number') base[n] = (base[n] ?? 0) + lv[n];
  return base; });
// (lead look, 2026-12-19) `burst`: the third BOOM (E.BLOWS[2]) throws the gate in a few metres before them, and each answers it his own way, on his own beat
// (the body-acting test's `answer` beats: nothing moves before the blow lands, fastest on the frame after it):
//   g0 (the nearest back) flinches, the trunk thrown back (recoil's trunk) and the head turned away from the splinters;
//   g1 steps back 1 m, walked backwards and a little aside (clear of g0 in the lens), and walks up to his mark again at 17.6-18.4 s, out of every lens;
//   g2 snaps his board up high over his head against the splinters (the body-acting test's shieldHigh: its board arm, its trunk, the head tucked under it),
//   and lowers it at 15.1 s, after the cut;   Aaron's hand goes to his quiver (aaronAt).
const B3 = E.BLOWS[2], pick = (p, ks) => Object.fromEntries(ks.filter(k => p[k] !== undefined).map(k => [k, p[k]]));
const FLINCH = (() => { const b = baseG[0](B3); return A.blendPose(b, { ...b, ...pick(A.POSES.recoil, ['lean', 'spine', 'twist', 'tilt', 'headRoll']), headYaw: .85, headPitch: -.25 }, .85, g0); })();
const SNAP = (() => { const b = baseG[2](B3), u = { ...b, ...pick(A.POSES.shieldHigh, ['armL', 'elbowL', 'wristL']), headPitch: -.18 }; for (const [k, v] of Object.entries(pick(A.POSES.shieldHigh, ['lean', 'twist', 'tilt']))) u[k] = (b[k] ?? 0) + .7 * (v - (b[k] ?? 0)); return u; })();   // (the board high over the head: from behind it shows above him; his sword arm as it is)
const guardAct = [
  A.act(g0, { base: baseG[0], parts: ['torso', 'head'], beats: [{ name: 'flinches from the splinters', answer: true, at: B3, react: 3, hit: FLINCH, hold: 12, settle: 22 }] }),
  baseG[1],
  A.act(g2, { base: baseG[2], parts: ['torso', 'arm', 'fore', 'wrist', 'head'], beats: [{ name: 'snaps his board up', answer: true, at: B3 + .07, react: 5, hit: SNAP, hold: 66, settle: 24 }] }),
];
const G1_STEP = [B3 + .2, B3 + .95], G1_RET = [17.6, 18.5], g1a = P(WAIT[1][0], 0, WAIT[1][1]), g1b = P(98.4, 0, -64.7);
const g1Back = route([[G1_STEP[0], g1a.x, g1a.z, { back: true }], [G1_STEP[1], g1b.x, g1b.z, { yaw: SOUTH }]], { leg: g1 });
const g1Up = route([[G1_RET[0], g1b.x, g1b.z, { yaw: SOUTH }], [G1_RET[1], g1a.x, g1a.z, { yaw: SOUTH }]], { leg: g1 });
const g1At = t => t < G1_STEP[0] || t >= G1_RET[1] ? null : t < G1_STEP[1] ? g1Back(t) : t < G1_RET[0] ? { x: g1b.x, z: g1b.z, yaw: SOUTH, phase: 0, stride: 0 } : g1Up(t);
function guardsAt(t) {
  guards.forEach((g, i) => { const r = (i === 1 ? g1At(t) : null) ?? guardRoutes[i](t), y = gyW(...(t < E.LOCK0 ? WAIT[i] : LOCKS[i]));
    act(g, { x: r.x, z: r.z, yaw: r.yaw ?? SOUTH, phase: r.phase ?? 0, stride: r.stride ?? 0, back: r.back, y }, t, { ...guardAct[i](t), y }); });
}
// the ram: episode 1's keys (rolled in before the clip, three blows, through the gap), hauled back 9 m to clip 3's mark walked backwards, the four then to its sides
// (B-11 sweep: episode 1's ram rolls 2.2 m through its gap; here its roof (3.24 m wide, 3.8 m high) would go into Yan's 3 x 3 m passage: it went 0.8 m,
//  0.6 m since the lead's look (2026-12-19: moving props are solids): the roof's front edge 0.07 m short of the leaves' hinge line, the iron head
//  between the leaves, clear of them at every angle of their swing (R/work/leaf-ram.mjs: 0.03 m at the closest, as the leaves start to move))
const RK = ramKeys(E.TOUCH, E.BLOWS, { from: HIT1 + 3, roll: .8 }).map(([t, z, o]) => [t, t > E.BLOWS[2] + 1e-3 ? Math.max(z - HIT1 + RAM_HIT, RAM_HIT - .6) : z - HIT1 + RAM_HIT, o]);
const zLast = RK[RK.length - 1][1];
RK.push([E.HAUL0, zLast, { back: true }], [E.HAUL1, RAM_Z]);
// each of the four pushes at his own place on the ram's rear (crew i at PUSH[SLOT[i]]): the two west men end west of it, the two east men east, nobody crossing
const SLOT = [2, 0, 3, 1];
const pushRoutes = crew.map((c, i) => { const [x, dz] = PUSH[SLOT[i]]; return route(RK.map(([t, z, o]) => { const w = P(GATE.x + x, 0, z + dz); return [t, w.x, w.z, o ?? {}]; }), { leg: c, accel: .45 }); });
const ramZ = t => t >= E.HAUL1 ? RAM_Z : pushRoutes[1](min(t, E.HAUL1)).z - OZ - PUSH[0][1];
// from behind the ram to its sides: first a step out past its rear wheels, then along its side (the wheels' outer faces at x 95.0 and 98.0)
const CREW_VIA = [[94.25, -46.9], [94.6, -45.95], [98.75, -46.9], [98.4, -45.95]];
const crewSide = crew.map((c, i) => { const [px, pdz] = PUSH[SLOT[i]], pts = [[GATE.x + px, RAM_Z + pdz], CREW_VIA[i], [CREW_X[i], RAM_Z + CREW_DZ[i]]];
  const L1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), L2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]), t0 = E.CREW0 + .2 * i, t1 = E.CREW1 + .2 * i;
  return route(pts.map((p, k) => { const w = P(p[0], 0, p[1]); return [k === 0 ? t0 : k === 1 ? t0 + (t1 - t0) * L1 / (L1 + L2) : t1, w.x, w.z, k === 1 ? {} : { yaw: NORTH }]; }), { leg: c }); });
const idleCrew = crew.map((_, i) => live(20 + i, A.addPose(REST, AXE_CARRY)));
let wheelTurn = 0, lastRamZ = null;
function ramAt(t) {
  const z = ramZ(t), v = (ramZ(t + .05) - ramZ(t - .05)) / .1, gyR = gyW(GATE.x, RAM_HIT);
  sets.ram.frame.position.set(...sets.at(GATE.x, gyR, z)); sets.ram.trunk.position.z = 0;
  for (const w of sets.ram.wheels) w.rotation.x = -(z - RAM_HIT) / .62;
  crew.forEach((c, i) => { const [, , hx, hz] = PUSH[SLOT[i]], y = gyR;
    if (t < E.CREW0 + .2 * i) { const r = pushRoutes[i](min(t, E.HAUL1)), hy = SLOT[i] < 2 ? 1.45 : 1.35, back = v > .2, still = t >= E.HAUL1;
      const q = still ? { ...idleCrew[i](t), y } : { y, lean: back ? .02 : .32 + .1 * clamp(-v / 4), headPitch: .1, ikL: P(GATE.x + hx - .12, y + hy, z + hz), ikR: P(GATE.x + hx + .12, y + hy, z + hz), poleL: [-.5, -.8, .1], poleR: [.5, -.8, .1] };
      act(c, { x: r.x, z: r.z, yaw: still ? NORTH : r.yaw, phase: still ? 0 : ((r.phase ?? 0) + [0, .5, .27, .73][i]) % 1, stride: still ? 0 : r.stride, back: r.back, y }, t, q); return; }   // (round 02, Gemini M-09: each pusher on his own step)
    const r = crewSide[i](t); act(c, { x: r.x, z: r.z, yaw: r.yaw ?? NORTH, phase: r.phase ?? 0, stride: r.stride ?? 0, y }, t, { ...idleCrew[i](t), y }); });
}
// raiderB and raiderC walk up with the Chief to clip 3's marks beside the gate
const SIDES = [[raiderB, [RB_FROM, RB_VIA, RB_AT], E.CHIEF0 + .4, E.CHIEF1 + .2], [raiderC, [RC_FROM, RC_VIA, RC_AT], E.SIDE_C0, E.SIDE_C1]];
const sideRoutes = SIDES.map(([f, pts, t0, t1]) => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = L[0] + L[1];
  const keys = pts.map((p, i) => { const w = P(p[0], 0, p[1]); return [t0 + (t1 - t0) * (i === 0 ? 0 : i === 1 ? L[0] / tot : 1), w.x, w.z, i === 1 ? {} : { yaw: NORTH }]; });
  return { f, a: pts[0], b: pts[2], t0, r: route(keys, { leg: f }) }; });
const idleSide = [live(14, A.addPose(REST, AXE_CARRY)), live(15, REST)];
// (round 02, Gemini m-02) raiderB, nearest the champion, starts back as he crashes down and looks down at him (torso and head: no arm move is named)
const rbFlinch = A.act(raiderB, { base: idleSide[0], parts: ['torso', 'head'], beats: [{ name: 'starts back at the fall', answer: true, at: 23.75, react: 4, hit: { ...idleSide[0](23.75), ...pick(A.POSES.recoil, ['lean', 'spine', 'tilt']), headPitch: .32, headYaw: -.3 }, hold: 26, settle: 30 }] });
const sideIdle = [t => rbFlinch(t), idleSide[1]];
function sidesAt(t) { sideRoutes.forEach(({ f, a, b, t0, r }, n) => { const g = r(t), y = gyW(...(t < t0 ? a : b)); act(f, { x: g.x, z: g.z, yaw: g.yaw ?? NORTH, phase: g.phase ?? 0, stride: g.stride ?? 0, y }, t, { ...sideIdle[n](t), y }); }); }
// the scroll: rolled paper and its cord, half unrolled and trodden flat, the words up
const scroll = makeScroll(scene, sets.at, gyW);

// ================================================================== faces
// (round 02) faces whose mouths the voice can open (Gemini B-04: fury's own mouthOpen .95 held his mouth open through the whole line): the brows and lids of
// fury, the mouth shut; grim for Aaron (resolve's smirk read as a smile); FACE S2's mocking WRY (facialActingFilm.js 102)
const STERN = { lidU: .2, lidL: .2, browY: -.75, browTilt: 26, mouthW: 2.3, smile: -.5, headPitch: -.1, stare: 1, body: -1 }, SNARL = { ...STERN, smile: -.6, browTilt: 24 };
const GRIM = { lidU: .2, lidL: .25, browY: -.8, browTilt: 22, gazeY: .2, smile: -.2, smirk: 0, mouthW: 2.1, headPitch: -.18, stare: 1, body: -.8 };
const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 };
const actors = { aaron, chief, board, champ, raiderB, raiderC, g0, g1, g2 };
const AARON_FACE = () => headOf(aaron), CHIEF_FACE = () => headOf(chief), CHAMP_FACE = () => headOf(champ);
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { aaron: 'resolve', chief: 'fury', board: 'fury', champ: 'fury', raiderB: 'fury', raiderC: 'fury', g0: 'fury', g1: 'fear', g2: 'fury' },
  beats: [
    { who: 'chief', t: S.chief + .1, emotion: { ...EMOTIONS.fury, mouthOpen: .3, blinks: 0 }, amount: .9, look: () => P(GATE.x, 6, GATE.z) },   // (round 02, Gemini M-01: no blink through the order)
    { who: 'chief', t: E.ORDER + .5, emotion: { ...EMOTIONS.shout, blinks: 0 }, amount: .8, look: () => P(GATE.x, 6, GATE.z) },
    { who: 'aaron', t: S.burst + .2, emotion: 'alarm', amount: .7, look: () => P(GATE.x, 5.6, GATE.z) },
    { who: 'g1', t: E.BLOWS[2] + .1, emotion: 'fear', amount: .9, look: () => P(GATE.x, 5.4, GATE.z) },
    { who: 'champ', t: S.comes, emotion: 'fury', amount: 1, look: () => P(95, 12.5, -60.5) },
    { who: 'champ', t: S.knee + .4, emotion: 'pain', amount: 1 },
    { who: 'champ', t: S.knee + 1.0, emotion: 'fury', amount: .9, look: () => P(96, 5.5, -61) },
    { who: 'aaron', t: S.draw, emotion: { ...GRIM, blinks: 0 }, amount: 1, look: CHAMP_FACE, blink: false },   // (round 02, Gemini M-07: grim, not resolve's smirk; no blink in the slow motion)
    { who: 'aaron', t: S.falls + .2, emotion: GRIM, amount: .9, look: CHAMP_FACE },
    { who: 'champ', t: S.falls + .1, emotion: 'pain', amount: 1 },
    { who: 'aaron', t: S.chiefIn + .3, emotion: GRIM, amount: .85, look: CHIEF_FACE },
    { who: 'chief', t: S.chiefIn, emotion: 'contempt', amount: .7, look: AARON_FACE },
    // (round 02, Opus F4, Gemini M-03) FACE S2's own beats on "Still waiting on your Emperor, little lord?": the mocking WRY looking aside, the eyes to Aaron,
    // then the brows drop on "little lord?" (facialActingFilm.js 137-139); the laugh as before; "Look around": his eyes go to the burnt wall and back
    { who: 'chief', t: E.TAUNT + .05, emotion: WRY, look: () => P(104.5, 6.4, -51.5), snap: true },
    { who: 'chief', t: E.TAUNT + 1.3, emotion: WRY, look: AARON_FACE, blink: false },
    { who: 'chief', t: E.TAUNT + 2.55, emotion: SNARL, amount: .95, look: AARON_FACE, blink: false },
    { who: 'chief', t: E.TAUNT + 6.3, emotion: 'contempt', amount: .9, look: () => P(92.5, 10.5, -60.2) },
    { who: 'chief', t: E.TAUNT + 7.2, emotion: 'contempt', amount: .9, look: AARON_FACE },
    { who: 'chief', t: E.TAUNT + 4.5, emotion: 'joy', amount: .9, look: AARON_FACE },
    { who: 'aaron', t: S.react + .35, emotion: { ...STERN, browY: -.95, browTilt: 28 }, amount: 1, look: CHIEF_FACE },   // (FACE S3b: the jaw set, the brows down, as the cut lands on him)
    { who: 'chief', t: S.tauntB - .1, emotion: SNARL, amount: .9, look: AARON_FACE },   // (lead look) the face through "your gate is kindling, and nobody under heaven is coming!": (round 02: a snarl whose mouth the voice opens)
    { who: 'chief', t: 41.85, emotion: 'joy', amount: .9, look: AARON_FACE },              //  a snarl, a gloat on "nobody under heaven", a shout on "is coming!"
    { who: 'chief', t: 42.85, emotion: 'shout', amount: .5, look: AARON_FACE },
    { who: 'chief', t: E.STAND, emotion: 'contempt', amount: .6, look: AARON_FACE },
    ...['g0', 'g1', 'g2'].map((who, i) => ({ who, t: S.stand + .3 * i, emotion: i === 1 ? 'fear' : 'fury', amount: i === 1 ? .6 : .45, look: () => P(GATE.x, 5.5, GATE.z + 4) })),   // (grim, one afraid: 'resolve' reads as a smile on these faces)
    { who: 'chief', t: END - 1.0, emotion: 'contempt', amount: .55, look: () => P(96.5, 5.6, -62) },
  ],
  lines: [{ ...LINES[0], emotion: 'contempt', amount: .9, after: 'contempt', look: AARON_FACE }, { ...LINES[1], emotion: STERN, amount: 1, after: GRIM, look: CHIEF_FACE }] });
const FACES = { chief: ['chief'], burst: ['aaron', 'g0', 'g1', 'g2'], comes: ['champ'], through: ['champ'], knee: ['champ'], draw: ['aaron'], slow: ['aaron'], falls: ['champ'], after: ['champ'],
  chiefIn: ['chief', 'board'], tauntA: ['chief'], react: ['aaron', 'chief'], over: ['chief', 'aaron'], tauntB: ['chief', 'board', 'raiderB'], stand: ['aaron', 'g0', 'g1', 'g2'], lock: ['aaron', 'g0', 'g1', 'g2'], end: ['chief', 'board', 'raiderB', 'raiderC'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .5 }); }

// ================================================================== the directors: the world at its standing second, the archery test at the clip's second of it, Yan's own people
const directors = { battle: t => { NOW = t; const s = sOf(t), id = idOf(t);
  place(false); try { W.directors.battle(U0); chiefAt(t); } finally { place(true); }
  hideQi();
  placeA(false);
  try {
    KW.t = s; for (const k of MV.kits.archers) k.t = s;
    if (t < S.comes) { MV.direct.volley(s); champStand(t); aaronAt(t, s); }
    else { boardsAt(t); MV.direct.champion(s); aaronAt(t, s); }
    if (t >= S.draw && t < S.falls) { MV.seqW5.hideArrows(); KW.t = t; S9.seq.directAt(t); } else { S9.seq.arrow.visible = false; if (S9.seq.streak) S9.seq.streak.visible = false; }
    MV.seqW.hideArrows(); if (MV.SEQ2?.arrow) MV.SEQ2.arrow.visible = false; if (MV.SEQ2?.streak) MV.SEQ2.streak.visible = false;
    if (t < E.NOCK - 1.6) seqNext.hideArrows();   // (round 02, Gemini B-03: aaronAt's seqNext.at shows the nocked arrow; this line hid it again every frame)
    dust.update(s);
  } finally { placeA(true); }
  guardsAt(t); ramAt(t); sidesAt(t);
  const B = E.BLOWS;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(t, B, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(t, B, 1);
  sets.burstAt(t); sets.dustAt(t); sets.flurryAt(t); LAMPS.at(t);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  if (FACES[id]) applyFaces(t, FACES[id]);
} };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); ag.updateMatrixWorld(true); };
const reset = t => { NOW = t; MV.hideArrows(); place(false); try { W.reset(U0); } finally { place(true); } };

// ================================================================== the light: clip 3's blizzard before dawn (LIGHT_BLIZZARD), the game's fog drawn in; the big views see further
const PREDAWN_SKY_SUN = [.82, -.16, .36];
const light = () => { stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, LIGHT_BLIZZARD, 'e3Yan'); stage.lightSun = PREDAWN_SKY_SUN; };   // (round 02, B-05: the game's sky (gameLook) is aimed at stage.lightSun: the sun 9 degrees under the east horizon, the dark before dawn)
// (round 02, Gemini B-05: the lead's correction of its answer 3) the dark before dawn in a blizzard, one time in every shot: natural at night, its sky the storm's
// slate (no stars, no disc), the haze the snow-filled air's grey-blue, the first grey light low in the east under the storm, and the keep's fire behind the
// breach (sets.lightSources, never wired before); clip 3 opens on the dawn, so the cut reads as the night ending
const STORM_SUN = { dir: [.82, .2, .36], color: '#aebcdc', intensity: 1.3, shadow: .6, soft: .12 };
const PREDAWN = { sky: { zenith: '#141b2b', mid: '#212b40', horizon: '#3b475f', glow: '#4b5771', anti: '#1f293c', glowWide: .25, clouds: .8, cloud: '#2d374e', disc: 0 }, ambient: { sky: '#66739a', ground: '#4c5466', intensity: 1.35 } };
const storm = (subject, far = false) => ({ name: 'natural', time: 'night', sun: STORM_SUN, sources: sets.lightSources, subject, exposure: 1.3, ...PREDAWN, fill: { intensity: far ? .45 : .7 }, haze: { color: '#4d5b75', ...(far ? { start: 6, reach: 70 } : { start: 1.5, reach: 30 }) }, air: { strength: far ? .1 : .16 }, ...(subject ? { side: 'face' } : {}) });   // (the snow gives back a little light: the fill)
const FAR = new Set(['host', 'chief', 'comes', 'after', 'tauntB']);
const FOG = id => (id === 'host' ? { near: 30, far: 140 } : FAR.has(id) ? { near: 22, far: 95 } : { near: 14, far: 58 });

// ================================================================== the lenses (Yan's x east, z south; the test's through its group's matrix)
const tAt = s => { for (const c of CUT) { const len = (CUT[CUT.indexOf(c) + 1]?.at ?? END) - c.at; if (s >= c.win - 1e-6 && s <= c.win + len * c.rate + 1e-6) return c.at + (s - c.win) / (c.rate || 1); } return null; };
const impactsT = pred => MV.impacts.filter(pred).map(i => ({ ...i, t: tAt(i.t) })).filter(i => i.t !== null);
const testLens = (id, lift = 0) => t => camA(MV.cams[id](sOf(t)), lift);
const still = (pos, look, fov, drift = [0, 0, 0], at = 0, len = 1) => t => { const k = clamp((t - at) / len); return { pos: P(...pos).add(V(...drift).multiplyScalar(k)), look: P(...look), fov, roll: 0 }; };
const blowImp = (b, w = 2) => [{ t: b, weight: w, stop: 0, at: P(GATE.x, 5, GATE.z).toArray(), dir: [0, 0, -1], by: 'ram', to: 'gate', res: 'hit' }];
const STOP = (() => { const g = MV.marks.gorAt(T5.T_FALL); return [OXA - MV.marks.GZ, OZA + g.x]; })();
FALL_T = tAt(T5.T_FALL); FALL_AT = STOP;   // (the copies' answer to the fall)
// (round 02, Opus F6) the lenses the skills make where the plan names them; each shot keeps its side and its time
// host: CROWD S4's turningWide, deep (deepLens): over the host's backs to the gate, turning 24 degrees in its 3 s (it turned 6)
const HOST_C = P(95, 6, -52), hostTurn = turningWide({ at: S.host, len: 3.0, centre: [HOST_C.x, HOST_C.y, HOST_C.z], az: [30, 6], r: [40, 37.5], h: [14, 12.5], drift: [0, -2], fov: 48 });
const hostCam = t => deepLens(hostTurn(t), 40);
// ram: from high on its east side, the side the grey light is on, over the board men: the ram run at the oak, its head meeting it, the four at its rear (Gemini M-09)
// (round 03, the lead's look: from high on the east the roof hid the crew and the blows did not read. Its east side is the board men's and its west
// side is in shadow (the grey light is from the east: a black silhouette, q5), so the lens is behind the pushers at head height, on their lit side:
// their backs at the push, the ram under its roof running to the oak, the head striking it at the end)
const ramCam = impactCam(still([98.4, 6.3, -48.4], [96.4, 5.3, -59.2], 44, [-.1, 0, -.2], S.ram, 2.4), blowImp(E.BLOWS[1]));   // (over the pushers' heads, under the eave: the head on the oak at the end)
// sky: ARCH S4's `sky`: low among the boards, looking up the wall at the kneeling rank as it looses, the lens going up with the volley for 0.7 s, west of the ram's roof
const skyCam = t => { const k = sm(S.sky + .15, S.sky + .85, t); return { pos: P(90.4, 4.6, -53.8), look: P(93.6 + .5 * k, 11.9 + 1.4 * k, -60.4 + 1.6 * k), fov: 54, roll: 0 }; };   // (west of the ram's roof)
// rain: the test's impactCam on each arrow into a board, at half weight (Opus m8: the shake is for the BOOMs)
const rainCam = impactCam(still([99.3, 5.2, -57.6], [101.4, 5.0, -54.8], 46, [.2, 0, .15], S.rain, 1.8), impactsT(i => BOARDS.some(f => f.name === i.to)).map(i => ({ ...i, weight: .5 * Math.min(i.weight, 1) })));
// peek: ARCH S4's `peek`: his face over the rim, from his face's side (Opus F5, Gemini M-05: the test's lens through the group saw the back of his head)
const peekCam = pushIn(framedShot({ pose: poseAt, subject: bm1, keys: [{ t: S.peek + .9, size: 1.1, height: 'eye', side: 'front', fov: 30 }] }), { from: S.peek, rate: .04 });
// chief: ARMY S2's leader lens (before him and low, the host a soft band behind), framed by frameFor so the axe at the top of the order is whole (Gemini M-01)
// (round 03, the lead's look: one key at the axe's top left him at the bottom edge under 60% sky before and after it; frameFor's keys now follow
// him and the axe through the order, with normal headroom)
const chiefPush = pushIn(framedShot({ pose: poseAt, subject: chief, keys: [S.chief + .1, E.ORDER - .1, E.ORDER + .25, E.ORDER + 1.15, S.chief + 2.3].map(t => ({ t, size: 1.05, height: 'waist', side: 25, fov: 30, weapon: 1, headroom: .1 })) }), { from: S.chief, rate: .04 });
const chiefCam = t => { const c = chiefPush(t); return { ...c, lens: { fstop: 1.6, focus: c.pos.distanceTo(headOf(chief)) } }; };
// burst: over the backs, a metre higher and between g0's head and Aaron's, the passage clear; the gate sharp, the backs soft (Opus F1, Gemini M-09)
const BURST_AT = P(96.5, 5.4, -59.9), burstStill = still([96.2, 7.3, -67.9], [96.5, 5.4, -59.9], 44, [0, 0, .2], S.burst, 2.6);
const burstCam = impactCam(t => { const c = burstStill(t); return { ...c, lens: { fstop: 4, focus: c.pos.distanceTo(BURST_AT) } }; }, blowImp(E.BLOWS[2], 3));
// draw, slow: the archerShot's own lenses (S9 above), through the group's matrix
// draw: the archerShot's own draw lens stands on his chest side, which here is inside the wall; so the test's S9 `last` lens, restaged on his line of fire (3.8 m
// out along it, now 1.45 m to the chest side so the bow fist clears his face: Gemini M-07), going in as he draws; slow: the archerShot's own `cams.loose`
const AIM = (() => { const dx = STOP[0] - CAP_AT[0], dz = STOP[1] - CAP_AT[1], n = Math.hypot(dx, dz); return { d: [dx / n, dz / n], f: [-dz / n, dx / n] }; })();
const fromCap = (along, side, y) => P(CAP_AT[0] + AIM.d[0] * along + AIM.f[0] * side, y, CAP_AT[1] + AIM.d[1] * along + AIM.f[1] * side);
const lastCam = t => { const u = t - S.draw; return { pos: fromCap(3.8 - .25 * u, 1.45, 5.55), look: fromCap(.1, 0, 5.58), fov: 30, roll: 0 }; };
const drawCam = pushIn(lastCam, { from: S.draw, rate: .14 }), slowCam = t => camA(S9.seq.cams.loose(t));
// chiefIn: CAM S11 as cameraShotsFilm.js makes it: snapZoom(pushIn(framedShot(... at the knee ...))), keys along his stride, from his front-right: the side his
// man does not cross (Opus F6, Gemini M-02) (the keys end at 28.5 s: later ones put the lens in the tower's foot, and he walks his last metre in the held frame)
const chiefInFr = framedShot({ pose: poseAt, subject: chief, ease: false, keys: [0, .5, 1.0, 1.5, 2.0].map(d => ({ t: S.chiefIn + d, size: .6, height: 'knee', side: 'frontRight', fov: 40, ...(d === 2.0 ? { headroom: .34 } : {}) })) });
const chiefInCam = snapZoom(pushIn(chiefInFr, { from: S.chiefIn, rate: .05, arc: 4 }), { at: S.chiefIn + 10 / 30, by: .15, frames: 2 });
// tauntA: FACE S2: the lens low (at his chest, looking up), the Dutch angle 12 degrees (roll .21), a slow push (Opus F4, Gemini M-03)
const tauntAFr = framedShot({ pose: poseAt, subject: chief, keys: [{ t: S.tauntA + .3, size: 1.2, height: 'chest', side: -22, fov: 28, headroom: .16 }] });
const tauntACam = pushIn(t => ({ ...tauntAFr(t), roll: .21 }), { from: S.tauntA, rate: .03 });
// react: FACE S3b: Aaron hears it, close, from the Chief's side of the line (tauntA's side), a slight push (the lead's answer 1)
const reactBase = (() => { poseAt(S.react + .3); const a = headOf(aaron), h = headOf(chief), d = V(h.x - a.x, 0, h.z - a.z).normalize(), c = cos(.44), s_ = sin(.44), r = V(d.x * c + d.z * s_, 0, -d.x * s_ + d.z * c);
  return { pos: a.clone().addScaledVector(r, 2.3).add(V(0, -.1, 0)), look: a.clone().add(V(0, -.14, 0)) }; })();
const reactCam = t => { const k = clamp((t - S.react) / 1.4); return { pos: reactBase.pos.clone().lerp(reactBase.look, .06 * k), look: reactBase.look.clone(), fov: 30, roll: 0 }; };
// over: FACE S3a over Aaron's hood, tighter (his head about 13% of the picture, Opus F2: fov 24 at 8.8 m), the hood a sliver at the edge (0.95 m aside); one place, read mid-shot, a slow push
const overBase = (() => { poseAt(S.over + 2.5); const a = headOf(aaron), h = headOf(chief), d = V(h.x - a.x, 0, h.z - a.z).normalize(), left = V(d.z, 0, -d.x);
  const p = a.clone().addScaledVector(d, -1.6).addScaledVector(left, .95).add(V(0, .2, 0)); p.x = Math.max(p.x, OX + 95.2); return { pos: p, look: h.clone().add(V(0, -.25, 0)) }; })();
// (round 03, the lead's look: a slow push over the 5.7 s. The lens is 1.6 m behind Aaron and passes 0.6 m from his middle, so the dolly may close only
// 0.9 m (rate .02, as before: at .05 it went into him by 39.5 s, q4/d4); the lens narrows 24 to 22 degrees with it, and he grows about 22% over the shot)
const overCam = pushIn(t => ({ pos: overBase.pos.clone(), look: overBase.look.clone(), fov: 24 - 2 * Math.min(1, Math.max(0, (t - S.over) / 5.7)), roll: 0 }), { from: S.over, rate: .02 });
// tauntB: the Chief before his host from his front-left (CAMERA_SHOTS 11: frameFor), a slow push
const tauntBCam = pushIn(framedShot({ pose: poseAt, subject: chief, keys: [{ t: S.tauntB + .3, size: .85, height: 'chest', side: -35, fov: 34 }] }), { from: S.tauntB, rate: .03 });
// stand: FACE S3c and ARCH S1 again: Aaron from the waist, the hood whole (Gemini B-04: the hood was cut), a slow push
const standCam = pushIn(framedShot({ pose: poseAt, subject: aaron, keys: [{ t: S.stand + .4, size: 1.45, height: 'chest', side: -12, fov: 30, headroom: .14 }] }), { from: S.stand, rate: .03 });
// lock: tilted down 4 degrees so the scroll clears the subtitles (Opus m5, Gemini m-04)
const lockCam = still([97.1, 5.0, -56.4], [96.0, 4.7, -62.4], 46, [-.15, 0, .2], S.lock, 3.2);
// end: behind the Chief's shoulder to the breach, the boards in focus, a real push (Opus m2, Gemini M-08)
const endCam = pushIn(still([102.5, 5.9, -51.4], [96.6, 5.2, -61.4], 32, [-.12, 0, -.1], S.end, 2.2), { from: S.end, rate: .06 });
// line: the test's own `line` (archeryMoves.js 279), lifted onto the wall-walk with the rank (Gemini B-01)
const lineCam = testLens('line', WALL_LIFT);
const LENS = {
  host: hostCam, ram: ramCam, sky: skyCam, rain: rainCam, peek: peekCam, chief: chiefCam, burst: burstCam,
  comes: testLens('comes'), line: lineCam, through: testLens('through'), knee: testLens('knee'),
  draw: drawCam, slow: slowCam, falls: testLens('falls'), after: testLens('after'),
  chiefIn: chiefInCam, tauntA: tauntACam, react: reactCam, over: overCam, tauntB: tauntBCam, stand: standCam, lock: lockCam, end: endCam,
};
const SUBJ = { ram: crew, sky: archers.slice(0, 6), rain: BOARDS.slice(0, 2), peek: [bm1], chief: [chief], burst: [aaron], comes: [champ], line: [archers[5], archers[4], archers[3]], through: [champ], knee: [champ],
  draw: [aaron], slow: [aaron], falls: [champ], after: [champ], chiefIn: [chief], tauntA: [chief], react: [aaron], over: [chief], tauntB: [chief], stand: [aaron], lock: [aaron], end: guards };
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: storm(SUBJ[sh.id] ?? null, FAR.has(sh.id) || sh.id === 'host') })));

// ================================================================== mount
const physics = createBake({ duration: END, from: 0 });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 202, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
{ const before = scene.onBeforeRender; scene.onBeforeRender = (...a) => { before?.(...a); if (!scene.fog) return; const f = FOG(idOf(NOW)); scene.fog.near = f.near; scene.fog.far = f.far; }; }
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...ARCH_FIGS, ...YAN_FIGS], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT,
  debug: { W, D, MV, mg, ag, stage, sets, camW, F, LAMPS } });
// the builder's probe: the lens, whether it is in a block, the marks of the people that matter, the wall's top, the copies nearest the gate
window.pilot.probe = () => { const w = o => { o.updateMatrixWorld(true); const p = o.getWorldPosition(V(0, 0, 0)); return [+(p.x - OX).toFixed(2), +p.y.toFixed(2), +(p.z - OZ).toFixed(2)]; }, r2 = v => v && [+(v.x - OX).toFixed(2), +v.y.toFixed(2), +(v.z - OZ).toFixed(2)];
  const id = idOf(NOW), c = LENS[id]?.(NOW), solid = p => !!stage.world.getVoxel(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
  const out = { id, s: +sOf(NOW).toFixed(2), cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov }, inBlock: c ? solid(c.pos) : null,
    aaron: w(aaron), champ: w(champ), chief: w(chief), board: w(board), archers: [0, 5, 6, 11].map(i => w(archers[i])), ramZ: +ramZ(NOW).toFixed(2), crew: crew.map(w).map(p => [p[0], p[2]]) };
  if (NOW < .5) out.act3 = impactsT(i => i.t < T5.V0).map(i => ({ t: +i.t.toFixed(3), by: i.by, to: i.to, at: i.at.map(v => +v.toFixed(2)) }));   // (round 03: the volley's hits in film time, for the sound)
  if (NOW < .5) { const vy = (x, y, z) => { const [wx, , wz] = sets.at(x, 0, z); return stage.world.getVoxel(Math.floor(wx), y, Math.floor(wz)) ? 1 : 0; };
    out.merlons = [-61, -60, -62].map(z => [z, Array.from({ length: 24 }, (_, i) => vy(85 + i, 12, z + .5)).join(''), Array.from({ length: 24 }, (_, i) => vy(85 + i, 11, z + .5)).join('')]);
    out.walls = [11, 12, 13].map(y => [y, ...Array.from({ length: 15 }, (_, k) => { const z = -70 + k; return z + ':' + Array.from({ length: 18 }, (_, i) => vy(83 + i, y, z + .5)).join(''); })]);
    out.passage = [4, 5, 6, 7].map(y => [y, Array.from({ length: 6 }, (_, i) => vy(93.5 + i, y, -60.5)).join(''), Array.from({ length: 6 }, (_, i) => vy(93.5 + i, y, -61.5)).join('')]);
    const B = W.BATTLE, near = []; for (const m of B.men) { if (m.kind === 'horse' || !/^rd/.test(String(m.unit))) continue; const st = B.state(m.idx, U0), X = 96.5 + st.z, Z = -26 - st.x; if (X > 86 && X < 108 && Z < -40) near.push([+X.toFixed(1), +Z.toFixed(1)]); }
    near.sort((a, b) => a[1] - b[1]); out.nearGate = near.slice(0, 14); }
  // (round 02) who has a part inside a block (each mesh's middle and its six faces' middles, 80% out), bm1's face direction, the archerShot's fitted times
  const inSolid = fig => { const bad = []; fig.traverse(m => { if (!m.isMesh || !m.visible || bad.length > 3 || !m.geometry) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(V(0, 0, 0));
    for (const [sx, sy, sz] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const q = m.localToWorld(V(c.x + sx * (bb.max.x - c.x) * .8, c.y + sy * (bb.max.y - c.y) * .8, c.z + sz * (bb.max.z - c.z) * .8)); if (solid(q)) { bad.push(`${(m.name || m.parent?.name || '?').slice(0, 10)}@${(q.x - OX).toFixed(1)},${q.y.toFixed(1)},${(q.z - OZ).toFixed(1)}`); break; } } }); return bad.length ? bad : 0; };
  out.solid = Object.fromEntries([...archers.map((a, i) => ['a' + i, a]), ['aaron', aaron], ['g0', g0], ['g1', g1], ['g2', g2], ['board', board], ['bm1', bm1], ['champ', champ], ['raiderB', raiderB], ...crew.map((c, i) => ['c' + i, c])].map(([n, f]) => [n, f.visible ? inSolid(f) : 0]).filter(([, v]) => v !== 0));
  const hd = bm1.head.getWorldDirection(V(0, 0, 0)); out.bm1Head = [+hd.x.toFixed(2), +hd.z.toFixed(2)];
  out.S9 = { dist: +S9.dist.toFixed(2), slow: S9.tm.slowFrames, pull: S9.tm.pullFrames, speed: S9.tm.speed, hit: +S9.tm.hit.toFixed(3) };
  return out; };
