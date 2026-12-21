import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { gaitFor, legOf, route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, rackFocus, subjectPoints, twoSharp } from '../../../cineShots.js';
import * as AB from '../../../cineArmyBattle.js';
import { fightTier, impactCam } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as G from '../../../cineGesture.js';
import * as SF from '../../../cineSwordFight.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { CUP_PARTS, CUP_RIM } from '../../../skillTests/armActingMoves.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { BED, CUP_BLOCK, makeSets, MARKS, PLAIN, WALK } from './clip16/sets.js';
import { HIT, leafLines, MEN, PUSH, ramKeys } from './clip16/gate.js';
import { BURST, E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip16/timeline.js';
import { MIX, SOUND } from './clip16/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX, SOUND };

// Clip 16, round 01 (B-44, B-45): VII.12-VII.15. Every moment is its skill test's own scene and calls (BUILD.md, "The
// skills' inventory"; ANNOTATED_STORY.md, the shots).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math, F = 1 / FPS;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (realm, x, y, z) => V(...at(realm, x, y, z));
const W = (realm, x, z) => { const [wx, , wz] = at(realm, x, 0, z); return [wx, wz]; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const yawOf = deg => Math.atan2(-Math.sin(deg * PI / 180), Math.cos(deg * PI / 180)); // a bearing (from north, clockwise) as a figure's yaw
const BEAR = Object.fromEntries(Object.entries(sets.far).map(([k, f]) => [k, f.bearing]));
const GYW = WALK, GYP = PLAIN;

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [ignis, florin, aaron, george, tusker, vira, guardA, walkA, sergeant, ...more] = await Promise.all([
  fig('ignis', 'ignis'), fig('florinNight', 'florin'), fig('aaron', 'aaron'), fig('george', 'george'), fig('tusker', 'tusker'), fig('vira', 'vira'),
  fig('guardSword', 'guardA'), fig('endWalker', 'walkA'), fig('guardSword', 'sergeant'),
  ...[0, 1, 2, 3].map(i => fig('guardSword', 'man' + i, i + 1)), ...[0, 1, 2, 3].map(i => fig('witherCultist', 'pusher' + i)),
]);
const men = [...more.slice(0, 4), sergeant], pushers = more.slice(4, 8);
const [tplWalker] = await Promise.all([fig('endWalker', 'tplWalker')]); // (the horde's model figure; never posed)
const cast = [ignis, florin, aaron, george, tusker, vira, guardA, walkA, ...men, ...pushers];
const story = { id: 'broken-blocks-1-clip16', title: '烽火无应', englishTitle: 'No Banner Answers',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 44.3, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, w, t, q);

// the props as cast.html holds them (CONTINUITY §4.2): Vira's potion out of sight; the pushers' staffs put away (clip 15)
if (vira.props.potion) vira.props.potion.visible = false;
// (round 04, M9: her staff stood in the hand that takes the cup, its head at her lips as she drank: what her right hand holds is put away for the drink, as Aaron's)
const inHand = (prop, hand) => { for (let o = prop?.parent; o; o = o.parent) if (o === hand) return true; return false; };
for (const prop of Object.values(vira.props ?? {})) if (prop?.isObject3D && (inHand(prop, vira.handR) || inHand(prop, vira.handL))) prop.visible = false;
for (const c of pushers) if (c.props.staff) c.props.staff.visible = false;
// the duel (sword-fight act III, as clip 15 arms it): the Praetorian's own sword and board; the End-Walker's black blade in his left hand
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
// (round 04, G16-03/m6: the dress hangs his sword 'upright' for the carry; in the fight the kit owns it, so the carry is taken off it.
// Measured: this did not move grips-through's 7.6 cm in the duel; that is the kit's braced take's wrist, KG.takes.braced)
{ const w = guardA.props.sword; guardA.props.weapon = w; guardA.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); delete w.userData.hold; wristFists(guardA); }
if (walkA.props.sword) { walkA.props.sword.parent?.remove(walkA.props.sword); delete walkA.props.sword; }
{ const w = await createMinecraftSword(walkA.handL, 'netherite_sword', { length: 1.12, depth: .068, ...STEEL }); walkA.props.weapon = w; walkA.props.tip = tipOf(w, 1.12); A.gripAtGuard?.(w); wristFists(walkA); }

// ================================================================== VII.12 Qin: the look, the contempt, the turn and the walk (body-acting's route)
const QIN = MARKS.qin.at, yawE = yawOf(BEAR.qin), yawWest = PI / 2;
const ignisRoute = route([[0, ...W('qin', QIN[0], QIN[2]), { yaw: yawE }], [E.TURN, ...W('qin', QIN[0], QIN[2]), { yaw: yawWest }],
  [E.TURN + .62, ...W('qin', QIN[0], QIN[2])], [E.TURN + 3.2, ...W('qin', QIN[0] - 4.6, QIN[2] - .1)]], { leg: ignis, turnTime: .55 });
function qin(t) { act(ignis, ignisRoute(t), t, { y: QIN[1] }); applyFaces(t, ['ignis']); }

// ================================================================== VII.12 Qi: Florin propped on his pillows (facial S1's groggy, propped back), the cower (arm G16)
const QI = MARKS.qi.at, [fx, , fz] = at('qi', ...QI), pF = G.perform(florin);
const cowerG = pF.add(E.COWER, G.cower(florin, { hold: 60, peek: 0, tremble: .35 })); // (round 02, B-47: under his line, after "Fool me three times..."; held to the cut)
const PROPPED = { sitFloor: 1, sitKnee: .12, lean: -.84, spine: .3, headPitch: -.28, twist: .04, armL: [.12, -.12], elbowL: .25, armR: [.12, .12], elbowR: .25 };
function qi(t) {
  const w = { x: fx, z: fz, yaw: PI / 2, stride: 0, phase: 0 }, q = pF.pose(t, w, { y: QI[1], ...PROPPED, lean: PROPPED.lean + .44 * ease(E.COWER, E.COWER + .25, t), headPitch: PROPPED.headPitch + .1 * ease(E.COWER, E.COWER + .3, t) });
  act(florin, w, t, q); applyFaces(t, ['florin']);
}

// ================================================================== VII.12 Yan, Jin: still bodies that live (body-acting S1's idles), the faces act
const living = (seed, base, o = {}) => A.idle(seed, { base, kinds: ['shiftFoot'], period: 3.4, energy: .35, arms: .4, ...o });
// (round 02, grips: his bow's limb passed 10 cm into his forearm as he stood; clip 10, his last scene, hides what his hands hold: so here)
for (const prop of Object.values(aaron.props ?? {})) if (prop?.parent === aaron.handL || prop?.parent === aaron.handR) prop.visible = false;
// (round 02, grips-upright: George's staff was carried head down in Jin's yard; ironFigure's 'upright' hold stands it in his fist)
if (george.props?.staff) george.props.staff.userData.hold = 'upright';
const PA = A.posesFor(aaron), PG = A.posesFor(george), PT = A.posesFor(tusker);
const aaronBase = living(31, PA.restStand, { energy: .2 }), georgeBase = living(43, PG.restStand), tuskerBase = living(57, PT.restStand, { energy: .3 }); // (round 04, m3: no raised fist the story does not name)
const YAN = MARKS.yan.at, JIN = MARKS.jin.at, yawJ = yawOf(BEAR.jin);
const GEO = { x: W('jin', JIN[0] - 1.0, JIN[2])[0], z: W('jin', JIN[0] - 1.0, JIN[2])[1] }, TUS = { x: W('jin', JIN[0] + 1.05, JIN[2])[0], z: W('jin', JIN[0] + 1.05, JIN[2])[1] };
const play = (f, mark, pose, t, extra = {}) => { const r = A.resolve(f, mark, pose); act(f, r, t, { ...r.q, ...extra }); return r; };
function yan(t) { const [x, z] = W('yan', YAN[0], YAN[2]); play(aaron, { x, z, yaw: yawOf(BEAR.yan), y: YAN[1] }, aaronBase(t), t); applyFaces(t, ['aaron']); }
function jin(t) {
  // (round 02, grips-upright: George's idle's wrist let go, so the 'upright' hold stands his staff in his fist)
  play(george, { ...GEO, yaw: yawJ, y: JIN[1] }, georgeBase(t), t, { wristR: undefined }); play(tusker, { ...TUS, yaw: yawJ, y: JIN[1] }, tuskerBase(t), t);
  applyFaces(t, ['george', 'tusker']);
}

// ================================================================== VII.12 Chu: the cup taken from the little table, the sip (arm G8-G9, armActingMoves.js 122-127)
const CHU = MARKS.chu.at, yawC = yawOf(BEAR.chu), [vx, vz] = W('chu', CHU[0], CHU[2]);
const fwdC = [-Math.sin(yawC), -Math.cos(yawC)], rightC = [-fwdC[1], fwdC[0]];
const CUP0 = V(vx + fwdC[0] * .72 + rightC[0] * .28, CHU[1] + 1 + .12, vz + fwdC[1] * .72 + rightC[1] * .28); // (the test's cup: 0.72 ahead, 0.28 to the right, on a top 1 m up)
const cup = new T.Group(); scene.add(cup);
{ const mats = { clay: new T.MeshStandardMaterial({ color: 0x9c6a4a, roughness: .8 }), drink: new T.MeshStandardMaterial({ color: 0x5a3e1c, roughness: .3 }) };
  for (const [size, pos, m] of CUP_PARTS) { const b = new T.Mesh(new T.BoxGeometry(...size), mats[m]); b.position.set(...pos); b.castShadow = true; cup.add(b); } }
const pV = G.perform(vira), drinkG = G.drink(vira, { side: 'R', cup: CUP0, rim: CUP_RIM, pause: 70, sip: 12 }); // (round 04, M9: a shorter sip, so the line follows it in chuFace)
pV.add(E.DRINK, drinkG);
const cupTable = { position: CUP0, quaternion: new T.Quaternion().setFromEuler(new T.Euler(0, yawC, 0)) };
const SQUARE = { footL: [-.1, .01, 0], footR: [.1, -.01, 0], hips: [0, 0, .01], lean: .02, armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };
const viraBase = A.idle(61, { base: SQUARE, kinds: ['glance', 'shiftFoot'], period: 3.1, energy: .4, arms: .6 });
function chu(t) {
  const r = A.resolve(vira, { x: vx, z: vz, yaw: yawC, y: CHU[1] }, viraBase(t)), q = pV.pose(t, r, r.q);
  act(vira, r, t, q); vira.updateMatrixWorld(true);
  G.cupPose(cup, vira, 'R', drinkG, t, cupTable); cup.visible = true;
  applyFaces(t, ['vira']);
}

// ================================================================== VII.13 the horde at the walls (round 04, M6 and the user's B-52 on clip 17: none on the spot)
// army-rush-battle's rule, "the mass never stands": 20 End-Walkers (was 64), each at his own phase, run in along the moat's edge from the
// flanks, strike or brandish at the wall 1.4-2.6 s, then run on along the edge to the next place; nobody walks in place. Near a lens the
// nearest five are kept and any within 6 m culled (hordeItems' eye); behind them the rest are silhouettes on the move.
const NH = 20, EW = createSurfacedArmy(scene, createModelArmy, { n: NH, figures: [() => tplWalker], faceSets: EXPRESSIONS, weapon: null }).army;
const RUN_CYCLE = tplWalker.height * (tplWalker.baseScale ?? 1), EDGE_Z = 84.6;
const spotX = (j, k) => { const h = hash(j, 20 + k); return j % 2 ? 36 + 16 * h : 7 + 16 * h; }; // (clear of the ram's lane, x 24-35)
const HORDE = Array.from({ length: NH }, (_, j) => {
  const legs = []; let t = S.city - 2 - 4 * hash(j, 1), dist = 0, k = 0, p = [spotX(j, 0) + (j % 2 ? 1 : -1) * (14 + 10 * hash(j, 2)), EDGE_Z + 1.5 + 4 * hash(j, 3)];
  while (t < END + 1) {
    const q = [spotX(j, k + 1), EDGE_Z + .2 + 3.2 * hash(j, 40 + k)], d = Math.hypot(q[0] - p[0], q[1] - p[1]), v = 4.8 + hash(j, 60 + k);
    legs.push({ run: true, t0: t, t1: t + d / v, a: p, b: q, d0: dist, v }); t += d / v; dist += d; p = q;
    const hold = 1.4 + 1.2 * hash(j, 80 + k); legs.push({ run: false, t0: t, t1: t + hold, a: p, kind: (j + k) % 3 ? 'strike' : 'brandish' }); t += hold; k++;
  }
  return legs;
});
function hordeAt(j, t) {
  const legs = HORDE[j], g = legs.find(l => t < l.t1) ?? legs[legs.length - 1], h = hash(j, 7);
  if (g.run) { const u = clamp((t - g.t0) / (g.t1 - g.t0)), dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], d = g.d0 + Math.hypot(dx, dz) * u;
    return { x: g.a[0] + dx * u, z: g.a[1] + dz * u, yaw: Math.atan2(-dx, -dz), phase: d / RUN_CYCLE * 2 * PI + h * 6, stride: 1, speed: g.v, attack: 0, expr: 'stern' }; }
  const w = t - g.t0, base = { x: g.a[0], z: g.a[1], yaw: .25 * (h - .5), stride: 0, speed: 0, expr: 'stern' }; // (yaw 0: facing the wall)
  return g.kind === 'strike' ? { ...base, phase: h * 6, attack: ((w * 1.15 + h) % 1) || .01, blowAt: g.t0 + Math.floor(w * 1.15 + h) / 1.15, fighting: true }
    : { ...base, phase: w * 5 + h * 6, brandish: .6 + .4 * Math.abs(Math.sin(w * 2.4 + h * 5)) };
}
function hordeItems(t, eye = null) {
  let list = HORDE.map((_, j) => { const st = AB.copyPose(hordeAt(j, t), { i: j, t }), [wx, wz] = W('citadel', st.x, st.z); return { ...st, key: j, x: wx, y: GYP, z: wz }; });
  if (eye) { const d = it => Math.hypot(it.x - eye.x, it.z - eye.z); let near = 0; list = list.filter(it => d(it) > 6).sort((a, b) => d(a) - d(b)).filter(it => d(it) > 22 || ++near <= 5); }
  return list;
}

// ================================================================== VII.13 the fight on the wall (sword-fight act III, as clip 15 puts it on the walk), the glance (arm-gestures look)
// (round 03, B-51: the test's act III replayed on a guard and a taller End-Walker and pushed apart by hand to 1.6 m brought the End-Walker's
//  blade over and behind the guard's head; every blow is now the kit's own, solved for THESE two bodies by standCut, as swordFightMoves.js S6)
const pGA = G.perform(guardA), ROAD = P('citadel', 29.5, 5, 150);
const glanceG = pGA.add(E.GLANCE, G.look(guardA, { at: ROAD, hold: Math.round((S.lean - E.GLANCE) * FPS) - 5, amt: .9, turn: .12, into: 5, out: 6 })); // (round 04, M7: held through the road, his sight; he turns back as the lean shot opens)
const duelPose = (f, w, t, k) => { const q = { y: GYW, ...k }; act(f, w, t, f === guardA ? pGA.pose(t, w, q) : q); };
const fplay = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GYW }, p); duelPose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const KG = SF.swordKit(guardA, { hand: 'R', shield: true }), KW = SF.swordKit(walkA, { hand: 'L' }), addP = A.addPose;
const HG = guardA.height * (guardA.baseScale ?? 1), HW = walkA.height * (walkA.baseScale ?? 1);
// FC: his close diagonal laid across the guard's board (E.BLOCK); FL: his level cut at the guard's neck, stood as if it would land, which the guard leans out of
const FC = 22, FL = FC + Math.round((E.LEAN - E.BLOCK) * FPS), D0 = E.BLOCK - FC * F, D1 = S.ramIn + .2, df = n => D0 + n * F, LEAN_T = df(FL), PUSH_G = .35;
const DCUT = { across: KW.cut('diagonal', { close: true, tall: .64 * HG / HW, across: 3 }), neck: KW.cut('level', { tall: .8 * HG / HW }) };
const bracedG = A.idle(11, { base: KG.takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { L: 'board', R: 'rest' } });
const pressedG = A.blendPose(KG.takes.braced, KG.takes.crushed, .4), liveW = A.idle(9, { base: KW.low, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: KW.hand });
const leanG = A.dodge(guardA, { kind: 'lean', base: KG.takes.braced, then: false });
const DLINE = (() => { const [ax, az] = W('citadel', 6.0, 77.0), [bx, bz] = W('citadel', 7.0, 77.0), n = Math.hypot(bx - ax, bz - az); return [(bx - ax) / n, (bz - az) / n]; })(); // (from the End-Walker to the guard)
const G_C = (([x, z]) => ({ x, z }))(W('citadel', 5.1, 77.0)), // (round 03: 1.5 m further along the walk than round 02's pair: the lamp at x 8 burned his face white from 1.4 m)
  G_D = { x: G_C.x + DLINE[0] * PUSH_G, z: G_C.z + DLINE[1] * PUSH_G }, G_L = { x: G_D.x + DLINE[0] * .06 * HG, z: G_D.z + DLINE[1] * .06 * HG };
const placeD = (fig, p, m, t = 0) => fplay(fig, { ...p, x: m.x, z: m.z, yaw: m.yaw }, t), DL = { ground: GYW, show: placeD, line: DLINE };
const duelSt = K.kitSettle(prev => {
  const pG = (f, p) => (prev ? prev.G(df(f)) : p), pW = (f, p) => (prev ? prev.W(df(f)) : p), TT = (m, st) => ({ ...m, turn: st.target.turn });
  const stC = SF.standCut(walkA, DCUT.across, guardA, { on: 'board', pose: pW(FC, DCUT.across.hit), taking: pG(FC, KG.takes.braced), mark: G_C, at: df(FC), ...DL });
  const stL = SF.standCut(walkA, DCUT.neck, guardA, { on: 'body', parts: ['head', 'chest'], taking: pG(FL + leanG.start, KG.takes.braced), mark: G_D, at: df(FL), ...DL });
  const W_C = stC.attacker, W_L = stL.attacker, mk = K.kitMark;
  const [mG, mW] = K.kitMarks([mk(0, G_C), mk(FC, TT(G_C, stC)), mk(FC + 8, G_D, { ease: 'out' }), mk(FL + leanG.start, G_D), mk(FL + leanG.set, G_L, { ease: 'out' }), mk(FL + 40, G_L)],
    [mk(0, W_C), ...K.kitInAt(FC, W_C), mk(FC + 12, W_C), mk(FC + 26, W_L, { ease: 'smooth' }), mk(FL, W_L), mk(FL + 40, W_L)], D0);
  const sG = K.kitScript(guardA, D0, D1, 5).key(0, bracedG).key(FC - 3, bracedG).key(FC, addP(KG.takes.braced, { lean: -.05 }), 'in').key(FC + 2, pressedG, 'out', 'felt').key(FC + 8, addP(pressedG, { lean: .04 }), 'out')
    .key(FC + 16, KG.takes.braced, 'smooth').key(FL + leanG.start, KG.takes.braced).keys(leanG.keys.slice(1), FL).key(FL + 16, addP(KG.takes.braced, { lean: -.08 }), 'smooth').key(FL + 40, bracedG);
  const sW = K.kitScript(walkA, D0, D1, 6).key(0, liveW)
    .cut(DCUT.across, FC, { from: liveW, then: KW.guard, rebound: true, hold: 2, settle: 5, wind: 4, top: 2 })
    .key(FL - 8, KW.guard, 'smooth').cut(DCUT.neck, FL, { from: KW.guard, then: DCUT.neck.through, hold: 4, settle: 0, wind: 4 })
    .key(FL + 16, KW.guard, 'smooth').key(FL + 40, KW.guard);
  const out = { across: stC, neck: stL };
  return { G: sG.perf(mG), W: sW.perf(mW), stands: Object.fromEntries(Object.entries(out).map(([k, st]) => [k, { lands: st.lands, depth: st.depth == null ? null : +st.depth.toFixed(3), part: st.part, apart: +st.apart.toFixed(2) }])) };
});
// (round 04, M3: swordFightFilm.js 168-222: the smear of the cut's edge over its last two frames, pale so the black blade reads on the night)
const SWEEP = SF.createSweep(scene, { color: 0xe8e0ff, opacity: .7 }), DBLOWS = [{ at: E.BLOCK, on: 'board' }, { at: LEAN_T, on: 'air' }];
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(V(0, len * .22, 0)), w.localToWorld(V(0, len, 0))]; };
function sweepAt(t) {
  const b = DBLOWS.find(b => t > b.at - 3.5 * F && t < b.at + (b.on === 'air' ? 4.5 : 1.5) * F); if (!b) { SWEEP.hide(); return; }
  const samples = []; for (let i = 8; i >= 1; i--) { const u = t - i * F / 4; fplay(walkA, duelSt.W(u), u); walkA.updateMatrixWorld(true); samples.push(edgeOf(walkA)); }
  fplay(walkA, duelSt.W(t), t); walkA.updateMatrixWorld(true); SWEEP.show([...samples, edgeOf(walkA)], { strength: 1.2 });
}
function fight(t) { guardA.props.sword.visible = true; if (guardA.props.shield) guardA.props.shield.visible = true;
  fplay(guardA, duelSt.G(t), t, t > df(FC) && t < df(FC + 9) ? { skid: true } : undefined); fplay(walkA, duelSt.W(t), t); sweepAt(t); applyFaces(t, ['guardA']); }

// ================================================================== VII.14-15 the ram on its wheels, run at the gate by its pushers (body-acting: walked, pushed on straight arms)
const RK = ramKeys(E.TOUCH, E.B);
const pushRoutes = PUSH.map(([x, dz], i) => route(RK.map(([t, z, o]) => [t, ...W('citadel', 29.5 + x, z + dz), o ?? {}]), { leg: pushers[i], accel: .45 }));
const OZ = at('citadel', 0, 0, 0)[2];
const ramZ = t => pushRoutes[0](t).z - OZ - PUSH[0][1];
function ramScene(t) {
  const z = ramZ(t), v = (ramZ(t + .05) - ramZ(t - .05)) / .1; sets.ramAt(z);
  PUSH.forEach(([, , hx, hz], i) => { const hy = i < 2 ? 1.45 : 1.35, back = v > .2;
    act(pushers[i], pushRoutes[i](t), t, { y: GYP, lean: back ? .02 : .32 + .1 * clamp(-v / 4), headPitch: .1, ikL: P('citadel', 29.5 + hx - .12, PLAIN + hy, z + hz), ikR: P('citadel', 29.5 + hx + .12, PLAIN + hy, z + hz), poleL: [-.5, -.8, .1], poleR: [.5, -.8, .1] }); });
}

// ================================================================== VII.14-15 the shield line on the leaves (archery S4: "the board up", "the arrow in the board", stagger)
const [B1, B2, B3, B4] = E.B;
const PM = men.map(f => A.posesFor(f));
const DUCK = j => A.blendPose(PM[j].shieldBrace, PM[j].shieldCrush, .55);
const MARK = MEN.map(m => { const [x, z] = W('citadel', m.x, m.z); return { x, z, yaw: PI, y: GYP }; });
const menAct = men.map((f, j) => { const P_ = PM[j], up = E.BOARDS + [0, 3, 1, 5, 2][j] * F, held = A.blendPose(P_.shieldBrace, P_.shieldCrush, .3);
  return A.act(f, { base: A.idle(41 + j * 7, { base: [P_.ready, P_.heroStand, P_.ready, P_.hunch, P_.heroStand][j], kinds: ['shiftFoot', 'glance'], period: 1.3 + .15 * j }), beats: [
    { name: 'the board up', at: up, wind: P_.ready, hit: P_.shieldBrace, anticipation: 3, top: 0, strike: 6, hold: 8, settle: 6, then: A.blendPose(P_.shieldBrace, P_.shieldCrush, .5 + .1 * (j % 2)), show: false },
    ...[B1, B2, B3].map((b, i) => ({ name: 'the blow on the board ' + (i + 1), at: b + F, wind: held, hit: DUCK(j), anticipation: 1, top: 0, strike: 2, hold: 18, settle: 12, then: held, show: false })),
  ] }); });
const pS = G.perform(sergeant), turnS = pS.add(S.hold - .15, G.look(sergeant, { at: V(MARK[1].x, GYP + 1.95, MARK[1].z), hold: Math.round((S.split - S.hold) * FPS), amt: .95, turn: .45, into: 6, out: 8 })); // (round 04, M1)
const HITS = j => [B1, B2, B3].map(b => ({ t: b, dir: [0, -1], w: 1.25 + .1 * (j % 3), side: (j - 2) * .15 }));
function bracePose(j, t) {
  const st = AR.stagger(HITS(j), t, { mass: 1, facing: PI }), m = MARK[j];
  const r = A.resolve(men[j], { ...m, x: m.x + st.push[0], z: m.z + st.push[1] }, A.addPose(menAct[j](t), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch, tilt: st.tilt }));
  return r;
}
// the fourth blow: each is thrown back across the passage onto his back (sword-fight S7: a heavy blow on a board throws its bearer), alive
// (round 04, M8: the middle man first, the outer ones 1-3 frames later as the leaves reach them; each his own distance and height; the sword arm flung, as sword-fight S7's kick throws)
const THROW_AT = [3, 1, 0, 2, 2], THROW_D = [3.0, 2.6, 3.4, 2.8, 2.4], THROW_UP = [.42, .34, .5, .38, .3];
const FLUNG = men.map((f, j) => { const p = SF.grip(f, { ...PM[j].ready, armR: [.25, 1.4], elbowR: .08 }, { side: 'R', blade: 'arm' }); return { armR: p.armR, elbowR: p.elbowR, wristR: p.wristR ?? [0, 0, 0] }; });
const mix3 = (a, b, k) => (a ?? [0, 0, 0]).map((x, i) => (x ?? 0) + ((b[i] ?? 0) - (x ?? 0)) * k);
// (the wrist is set to the flung one on the first frame: a blend of its three angles carried the blade 10 cm through the forearm, grips-through)
const armOut = (p, fl, k) => (k <= 0 ? p : { ...p, armR: mix3(p.armR, fl.armR, k).slice(0, 2), elbowR: (p.elbowR ?? 0) + (fl.elbowR - (p.elbowR ?? 0)) * k, wristR: fl.wristR });
const THROWN = men.map((f, j) => { const at0 = B4 + (1 + THROW_AT[j]) * F, r0 = bracePose(j, at0), from0 = { x: r0.x, z: r0.z, yaw: r0.yaw, ...r0.q };
  const fn = SF.throwDown(f, { kind: 'bash', on: 'board', weight: 3 }, { at: at0, from: [r0.x, r0.z], dir: MEN[j].dir, dist: THROW_D[j], apex: THROW_UP[j], slide: .5, ground: GYP, yaw: PI, air: 6 + (j % 2), from0 });
  const g = t => armOut(fn(t), FLUNG[j], ease(at0, at0 + 4 * F, t)); g.land = fn.land; g.spot = fn.spot; g.at0 = at0; return g; });
function menScene(t) {
  men.forEach((f, j) => { for (const k of ['shield', 'sword']) if (f.props[k]) f.props[k].visible = true;
    if (t > THROWN[j].at0) { const k = THROWN[j](t); act(f, { ...k, stride: 0, phase: 0 }, t, k); } else { const r = bracePose(j, t); act(f, r, t, j === 4 ? pS.pose(t, r, r.q) : r.q); } });
  applyFaces(t, ['sergeant', 'man0', 'man1', 'man2', 'man3']);
}

// ================================================================== faces (facial-acting: S1's groggy and notice, S4's emotions, S9's two-shot)
const actors = { ignis, florin, aaron, george, tusker, vira, guardA, sergeant, man0: men[0], man1: men[1], man2: men[2], man3: men[3] };
const farPoint = realm => () => sets.far[realm].beam.getWorldPosition(V(0, 0, 0)).add(V(0, 6, 0));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { ignis: 'notice', florin: 'groggy', aaron: 'calm', george: 'doubt', tusker: 'contempt', vira: 'calm', guardA: 'resolve', sergeant: 'resolve', man0: 'resolve', man1: 'resolve', man2: 'resolve', man3: 'resolve' },
  beats: [
    { who: 'ignis', t: 0, emotion: 'notice', amount: .7, look: farPoint('qin') }, { who: 'ignis', t: E.IGNIS + .1, emotion: 'contempt', amount: .9, look: farPoint('qin') },
    { who: 'ignis', t: E.TURN + .2, emotion: 'contempt', amount: .55 },
    { who: 'florin', t: S.qiDoor, emotion: 'groggy', amount: .9, look: farPoint('qi') }, { who: 'florin', t: E.COWER + .13, emotion: 'pain', amount: .95 }, // (the eyes screwed shut 4 frames after the shoulders jump, with the head)
    { who: 'aaron', t: S.yanBack, emotion: 'calm', amount: .6, look: farPoint('yan') }, { who: 'aaron', t: S.yanFace + .9, emotion: 'thinking', amount: .45, look: farPoint('yan') },
    { who: 'aaron', t: E.AARON - .1, emotion: 'calm', amount: .7, look: farPoint('yan') },
    { who: 'george', t: S.jinBack, emotion: 'doubt', amount: .6, look: farPoint('jin') }, { who: 'tusker', t: S.jinBack, emotion: 'contempt', amount: .5, look: farPoint('jin') },
    { who: 'george', t: E.TUSKER + 1.0, emotion: 'listening', amount: .6, look: farPoint('jin') },
    { who: 'george', t: E.LOOK, emotion: 'doubt', amount: .75, look: 'tusker' }, { who: 'tusker', t: E.LOOK + .05, emotion: 'contempt', amount: .7, look: 'george' },
    { who: 'vira', t: S.chuBack, emotion: 'calm', amount: .7, look: farPoint('chu') }, { who: 'vira', t: E.VIRA - .25, emotion: 'smile', amount: 1, look: farPoint('chu') },
    // (round 04, M4: facial S4 on sword-fight S2's fighters: effort on the block, doubt at the road, alarm as he turns back, fear in the lean)
    { who: 'guardA', t: E.BLOCK - .1, emotion: 'fury', amount: .7 }, { who: 'guardA', t: E.GLANCE + .05, emotion: 'doubt', amount: .75, look: () => ROAD },
    { who: 'guardA', t: S.lean + .03, emotion: 'alarm', amount: .9 }, { who: 'guardA', t: E.LEAN - .03, emotion: 'fear', amount: .9 }, { who: 'guardA', t: E.LEAN + .5, emotion: 'fury', amount: .75 },
    ...[0, 1, 2, 3].map(i => ({ who: 'man' + i, t: B1 + .05, emotion: 'pain', amount: i < 2 ? .9 : .45 })), // (round 04, M5: man0's and man1's faces crushed on blow 1, in the bar shot)
 { who: 'sergeant', t: B1 + .05, emotion: 'fury', amount: .7 },
    { who: 'sergeant', t: S.hold, emotion: 'shout', amount: .9, look: () => men[1].head.getWorldPosition(V(0, 0, 0)) },
    ...[0, 1, 2, 3].map(i => ({ who: 'man' + i, t: B4 + .05, emotion: 'pain', amount: .9 })), { who: 'sergeant', t: B4 + .05, emotion: 'pain', amount: .9 },
  ],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, emotion: { ignis: 'contempt', florin: 'groggy', aaron: 'calm', george: 'doubt', tusker: 'contempt', vira: 'smile', sergeant: 'shout' }[l.face], amount: .85, ...(l.face === 'florin' ? { after: 'pain' } : l.face === 'vira' ? { after: 'smile' } : {}) })),
});
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .2 }); }

// ================================================================== the Citadel's scenes, shot by shot
const GROUPS = { city: ['horde', 'ram'], duel: ['duel'], lean: ['duel'], road: ['horde', 'ram'], ramIn: ['horde', 'ram'], brace: ['men'], run1: ['horde', 'ram'], bar: ['men'],
  crack: ['horde', 'ram'], hold: ['men'], split: ['men'], burst: ['men', 'ram', 'horde'] };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function citadel(t) {
  const name = shotAt(t).name, g = GROUPS[name] ?? [], has = k => g.includes(k), ts = name === 'burst' ? BURST(t) : t; // (round 04, M8: the burst's stroke slowed)
  sets.gate.update(ts, E.B);
  if (has('horde')) EW.draw(hordeItems(ts, name === 'city' ? null : CAMS[name]?.(t, 0)?.pos)); else EW.hide();
  if (has('ram')) ramScene(ts); else sets.hideRam();
  if (has('duel')) fight(t); else SWEEP.hide();
  if (has('men')) menScene(ts);
}

// ================================================================== the lenses (camera-shots: a move on every hold, focus on the eyes)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (realm, pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(realm, ...pos), look: P(realm, ...look), fov }), { from, rate });
const onFace = (f, pos, fov, rate, from) => pushIn(() => ({ pos: pos(), look: headOf(f), fov }), { from, rate });
const fwdOf = deg => [Math.sin(deg * PI / 180), -Math.cos(deg * PI / 180)], rightOf = deg => { const [a, b] = fwdOf(deg); return [-b, a]; };
const offset = (realm, m, deg, back, side, up) => { const [fx_, fz_] = fwdOf(deg), [rx, rz] = rightOf(deg); return [m[0] + fx_ * back + rx * side, m[1] + up, m[2] + fz_ * back + rz * side]; };
const ahead = (m, deg, d, up) => { const [a, b] = fwdOf(deg); return [m[0] + a * d, m[1] + up, m[2] + b * d]; };
// the pair (facial S9's pairCam: in front of the two, fov 30, a 0.3 m drift in), its height from the two heads, both sharp (CAMERA S15)
let pairFrame = null; // (round 02: frameFor on the two, both heads whole, chest up: facial S9's two-shot, t054200)
const pairCam = (t, k) => { if (!pairFrame) { jin(E.LOOK - 1); pairFrame = frameFor([george, tusker], { facing: yawJ, side: 'front', size: 1.2, height: 'eye', fov: 30, margin: .05 }); jin(t); }
  return { pos: pairFrame.pos.clone().lerp(pairFrame.look, .07 * k), look: pairFrame.look.clone(), fov: pairFrame.fov }; };
// a lord's back (round 02, the lead's list): far enough behind him that his back and the far light both read, the focus on him, deep
const near7 = (pos, look, d = 7) => { const v = look.map((x, i) => x - pos[i]), n = Math.hypot(...v); return pos.map((x, i) => x + v[i] / n * d); };
const backFixed = (realm, pos, look, fov, from) => fixed(realm, pos, near7(pos, look), fov, .04, from);
const backOn = (f, cam, fstop = 16) => (t, k) => { const c = cam(t, k); return Camera.deepLens(c, c.pos.distanceTo(headOf(f)), fstop); };
// Florin (round 02, B-47): camera-shots S1's held push-in, set on his head as he lies before the cower, never following it (no shake)
let qiLens = null;
const qiFaceCam = (t, k) => { if (!qiLens) { qi(S.qiFace + .2); const h = headOf(florin).clone().add(V(0, .06, 0)); qi(t); qiLens = pushIn(() => ({ pos: P('qi', 90.3, 6.0, 78.2), look: h.clone(), fov: 30 }), { from: S.qiFace, rate: .05 }); }
  return qiLens(t, k); };
// the duel (clip 15's sideLens: side-on to the pair, both whole, every frame of the shot inside it, a slow push)
function sideLens(pose, from, to, open, { size = .62, height = 'waist', fov = 40, push = .04 } = {}) {
  const q = guardA, r = walkA, also = [], box = new T.Box3(); let ux = 0, uz = 0;
  const put = t => { pose(t); q.updateMatrixWorld(true); r.updateMatrixWorld(true); };
  for (let t = from; t <= to + 1e-6; t += 1 / 15) { put(t); ux += r.position.x - q.position.x; uz += r.position.z - q.position.z;
    for (const f of [q, r]) { box.setFromPoints(subjectPoints(f).whole); for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) also.push(V(x, y, z)); } }
  const n = Math.hypot(ux, uz) || 1, side = [-uz / n, ux / n], sg = Math.sign(side[0] * open[0] + side[1] * open[1]) || 1, Pd = [side[0] * sg, side[1] * sg];
  put((from + to) / 2);
  const c = frameFor([q, r], { facing: Math.atan2(-Pd[0], -Pd[1]), side: 'front', whole: true, also, size, height, fov });
  return (t, k = 0) => { const pos = c.pos.clone().lerp(c.look, push * k); return deep({ pos, look: c.look.clone(), fov: c.fov }); };
}
// (round 02: two shots, the block and the lean, each its own side-on lens, as clip 15 round 05b films duel A)
const leanLens = sideLens(fight, S.lean, S.ramIn - .05, [0, -1]); // (round 04: the lean only is side-on, where the test films it)
// the block (round 04, M2): camera-shots S18 'board3' (cameraShotsFight.js 199-214): 3.6 m from the board, 41 degrees off the line behind the
// attacker on the side his blade points, a little above the head, fov 38; the look a quarter metre off the board toward him; a slow push with an arc
// (round 04b, the lead: from behind the End-Walker the roofs' fire ran across the top and the guard was half hidden. Now as clip 15's block:
// onStruck, side 45: past the attacker's sword shoulder at the guard's face, so the blade lies across the board between them)
let boardLens = null;
const blockCam = (t, k) => { if (!boardLens) { fight(E.BLOCK); const c = frameFor(guardA, { side: 45, size: .72, height: 'chest', fov: 40, weapon: .4, also: [walkA.head, walkA.hips, walkA.handL] }); fight(t); boardLens = pushIn(() => c, { from: S.duel, rate: .04 }); }
  return Camera.fewSharp(boardLens(t, k), [headOf(guardA), headOf(walkA)]); };
// Chu (round 04, M9): arm G8-G9 filmed as the test films a drink, from her right, three-quarter, the cup on its table in the frame
let chuLens = null;
const chuFaceCam = (t, k) => { if (!chuLens) { chu(S.chuFace + .1); const c = frameFor(vira, { facing: yawC, side: 80, size: 1.1, height: 'chest', fov: 34, x: -.12, also: [[CUP0.x, CUP0.y - .12, CUP0.z], [CUP0.x, CUP0.y + .1, CUP0.z]] }); chu(t); chuLens = pushIn(() => c, { from: S.chuFace, rate: .05 }); }
  return chuLens(t, k); };
// brace (round 04, M5): archery S4's 'rain' (archeryMoves.js 271): low and oblique along the braced line from its east end, the boards on the
// oak in profile; few-sharp on the five heads (CAMERA §21), the focus on the faces (B-36)
const braceCam = (t, k) => { const u = clamp((t - S.brace) / (S.run1 - S.brace)); return Camera.fewSharp({ pos: P('citadel', 32.7 - .2 * u, PLAIN + 1.0, 75.9), look: P('citadel', 27.2, PLAIN + 1.35, 78.7), fov: 46 }, men.map(headOf)); };
// bar (round 04, M5): archery S4's 'peek' could not be stood here: the five fill the passage wall to wall and bow their heads behind their
// boards, so a lens at a face is inside a wall or over a helmet. Instead S4's 'rain' again, from the line's WEST end, tighter: man0's and
// man1's faces in profile, crushed on blow 1, the boards on the oak beyond; few-sharp on the two
const peekCam = (t, k) => { const u = clamp((t - S.bar) / (S.crack - S.bar)); return Camera.fewSharp({ pos: P('citadel', 26.45 + .15 * u, PLAIN + 1.15, 76.4), look: P('citadel', 30.5, PLAIN + 1.45, 78.4), fov: 40 }, [headOf(men[0]), headOf(men[1])]); };
// hold (round 04, M1): the sergeant's face on his order, found by frameFor: he is turned to his line (west), the lens at his front-right
let holdLens = null;
// (round 04b, the lead: his face sat at the right edge, the side of his head: he turned 67 degrees, the lens assumed 90. Now he turns to his line
// (amt .95) and the lens takes his head's own facing, three-quarter front from the passage's side)
// (his face's way: toward the man he turns to; the head bone's own axis read 180 degrees off)
const holdCam = (t, k) => { if (!holdLens) { menScene(S.hold + .6); const hf = V(MARK[1].x, GYP + 1.95, MARK[1].z).sub(headOf(sergeant)), c = frameFor(sergeant, { facing: Math.atan2(-hf.x, -hf.z), side: 35, size: 1.3, height: 'eye', fov: 36 }); menScene(t); holdLens = pushIn(() => c, { from: S.hold, rate: .04 }); }
  const c = holdLens(t, k); return Camera.fewSharp(c, [headOf(sergeant)]); };
// the burst (round 04, M8): at the end the lens comes down to the men lying on the stone, their faces in the frame
const BURST_A = { pos: P('citadel', 25.8, 6.8, 67.5), look: P('citadel', 29.8, 5.4, 77.8), fov: 52 }, BURST_B = { pos: P('citadel', 27.4, PLAIN + 1.6, 69.6), look: P('citadel', 29.6, PLAIN + .35, 75.0), fov: 50 };
const burstCam = t => { const u = ease(B4 + .9, B4 + 2.4, t); return { pos: BURST_A.pos.clone().lerp(BURST_B.pos, u), look: BURST_A.look.clone().lerp(BURST_B.look, u), fov: BURST_A.fov + (BURST_B.fov - BURST_A.fov) * u }; };
// a lord's back (round 04, m10): camera-shots S1's 12-frame rack from his head to the far light, in the shot's first half
const racked = (cam, f, realm, from) => rackFocus(cam, { from: f, to: farPoint(realm), at: from + .25, frames: 12, fstop: 2.8 });
const widen = (cam, from, len, f0, f1) => (t, k) => { const c = cam(t, k); return { ...c, fov: f0 + (f1 - f0) * ease(from, from + len, t) }; }; // (round 04, m2: the turn and its steps seen)
const CAMS = {
  qinBack: racked(backOn(ignis, backFixed('qin', offset('qin', QIN, BEAR.qin, -3.1, .85, 2.15), ahead(QIN, BEAR.qin, 60, 2.6), 40, S.qinBack)), ignis, 'qin', S.qinBack),
  qinFace: widen(onFace(ignis, () => P('qin', ...offset('qin', QIN, BEAR.qin, 2.4, .4, 1.72)), 30, .05, S.qinFace), E.TURN - .1, .7, 30, 46),
  qiDoor: fixed('qi', [94.5, 6.35, 79.25], [87.2, 4.6, 78.45], 54, .04, S.qiDoor), // (round 04, m14: lower, so Florin's cap is in the frame)
  qiFace: qiFaceCam,
  yanBack: racked(backOn(aaron, backFixed('yan', offset('yan', YAN, BEAR.yan, -3.0, .8, 2.1), ahead(YAN, BEAR.yan, 60, 2.4), 40, S.yanBack)), aaron, 'yan', S.yanBack),
  yanFace: onFace(aaron, () => P('yan', ...offset('yan', YAN, BEAR.yan, 2.4, .3, 1.75)), 30, .08, S.yanFace),
  jinBack: racked(backOn(george, backFixed('jin', [JIN[0] + .05, 5.5, JIN[2] - 4.5], [JIN[0] - .3, 6.4, JIN[2] + 28], 44, S.jinBack)), george, 'jin', S.jinBack), // (low, between their heads: the far light and its chain inside the gate's opening)
  jinPair: twoSharp(pairCam, george, tusker),
  chuBack: racked(backOn(vira, fixed('chu', offset('chu', CHU, BEAR.chu, -6, 0, 5), ahead(CHU, BEAR.chu, 1, 4.2), 60, .04, S.chuBack)), vira, 'chu', S.chuBack), // (round 02: high and wide over her, the only spot behind her from which the far light clears the swamp's trees: builder/chusight.js)
  chuFace: chuFaceCam,
  duel: blockCam, lean: leanLens,
  road: fixed('citadel', [28.6, 15.75, 77.4], [29.5, 6.5, 125], 42, .05, S.road),
  ramIn: fixed('citadel', [38.6, 7.2, 90.8], [29.5, 5.4, 81.2], 44, .05, S.ramIn),
  brace: braceCam,
  run1: fixed('citadel', [31.2, 8.7, 95.5], [29.5, 5.6, 79.2], 44, .05, S.run1),
  bar: peekCam, // (round 04, M5: archery S4 peek on man0 at blow 1)
  crack: fixed('citadel', [35.0, 6.3, 83.7], [30.4, 6.6, 78.95], 42, .06, S.crack),
  hold: holdCam,
  split: fixed('citadel', [29.2, 6.4, 70.6], [29.5, 7.2, 78.6], 40, .04, S.split), // (round 04b, the lead: the frame was mostly wall; now both leaves, the bar over the men's crests) // (round 04, M1: the bar splits on blow 3, the men's heads under it)
  burst: burstCam, // (round 02: three-quarter from behind, the boards on the leaves seen)
};
// city (round 04, M6/M10): CROWD S4 'turningWide', a host before a siege: the lens turns 25 degrees round the gate and drifts from the host at
// the walls to the city and the Great Beacon on its mountain behind it, where the shot ends
const CITY_C = at('citadel', 29.5, 8, 82), CITY_TO = at('citadel', -4, 8, 22);
const cityTW = Camera.turningWide({ at: S.city, len: S.duel - S.city, centre: CITY_C, az: [40, 15], r: [70, 62], h: [28, 24], drift: [CITY_TO[0] - CITY_C[0], CITY_TO[2] - CITY_C[2]], fov: 42 });
CAMS.city = t => deep(cityTW(t));
// ---- the impacts (camera-shots §4 and its test's impactCam; the user's B-48): the ram on the gate is felt at full by every shot at the gate,
// inside and out, the floor shaking; the burst the heaviest; each thrown man's landing a small one; the duel's blows by fightTier. No
// hit-stop (a felt blow's "none"). Every time is a mark of the picture's. No quiet shot is shaken: Florin's is not in the list.
const GATE_HIT_AT = at('citadel', 29.5, 6.2, 78.7);
const landOf = (fn, j) => { const sp = fn.spot, x = Array.isArray(sp) ? sp[0] : sp?.x ?? men[j].position.x, z = Array.isArray(sp) ? sp[1] : sp?.z ?? men[j].position.z; return [x, GYP + .3, z]; };
const GATE_IMPACTS = [
  { t: E.TOUCH, weight: 1, felt: true, stop: 0, shake: .08, punch: .02, roll: .008, at: GATE_HIT_AT, dir: [0, -.3, -1] }, // (round 04, m4: the first touch felt, lightly)
  ...[B1, B2, B3].map(b => ({ t: b, weight: 3, felt: true, stop: 0, shake: .26, punch: .05, roll: .025, at: GATE_HIT_AT, dir: [0, -.35, -1] })),
  { t: B4, weight: 4, felt: true, stop: 0, shake: .38, punch: .08, roll: .03, at: GATE_HIT_AT, dir: [0, -.3, -1] },
  ...THROWN.map((fn, j) => ({ t: BURST.film(fn.land ?? B4 + .45), weight: 1, stop: 0, shake: .05, at: landOf(fn, j), dir: [0, -1, 0] })),
];
const DUEL_AT = at('citadel', 4.6, WALK + 1.3, 77.0); // (round 03: where the stood diagonal lies on the board)
const DUEL_IMPACTS = [{ t: E.BLOCK, weight: 2, res: 'block', on: 'board', at: DUEL_AT, dir: [1, 0, 0] }, { t: LEAN_T, weight: 2, res: 'miss', on: 'air', at: DUEL_AT, dir: [0, 0, 1] }];
for (const n of ['ramIn', 'brace', 'run1', 'bar', 'crack', 'hold', 'split', 'burst']) CAMS[n] = impactCam(CAMS[n], GATE_IMPACTS);
for (const n of ['duel', 'lean']) CAMS[n] = impactCam(CAMS[n], DUEL_IMPACTS, { tier: fightTier });
const shots = SHOTS.map(shot => { const c = CAMS[shot.name]; return { ...shot, cam: (t, k) => { const o = c(t, k); return o.lens ? o : deep(o); } }; });

compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 116, ...MIX, ...opts });
// ---- the light (round 04b, the lead): clip 15's siege night (common.js siegeNight): cinematic-look's natural over the siege light, its sources
// declared (sets.sources(): the gate's torches and lamps, the burning roofs, the Great Beacon, the ram's lamp); each close shot's face exposed
// for itself. The realms keep their own light (look: null, which the rig leaves alone).
const CLOSE = { duel: guardA, lean: guardA, hold: sergeant, bar: men[1] };
const night = K.siegeNight(stage, { sources: sets.sources() });
const litShots = night.rig.shots(shots.map(sh => ({ ...sh, look: sh.scene === 'citadel' ? night.look({ subject: CLOSE[sh.name] ?? (t => sh.cam(t).look), close: !!CLOSE[sh.name] }) : null })));
await director.mount({
  shots: litShots, light: (site, t) => sets.light(site, t), directors: { qin, qi, yan, jin, chu, citadel }, soundtrack, wavBase64,
  reset() { EW.hide(); cup.visible = false; sets.hideRam(); SWEEP.hide(); },
});
const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'SHORT_GRASS', 'TALL_GRASS', 'WATER', 'DEAD_BUSH', 'SNOW_LAYER'].map(name => BLOCKS[name]).filter(Boolean));
async function checkSolids({ from = 0, to = END, step = .1, times } = {}) {
  const findings = [], list = times ?? Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
  for (const t of list) {
    window.pilot.renderFrame(t);
    for (const a of cast) {
      if (!a.visible) continue;
      for (const h of [.18, .48, .76].map(k => k * a.height * a.scale.y)) {
        const p3 = [a.position.x, a.position.y + h, a.position.z].map(Math.floor), id = stage.world.getVoxel(...p3);
        if (id && !passable.has(id)) { const through = 'block ' + id + ' [' + p3.join(', ') + ']', last = findings.findLast(f => f.what === a.name && f.through === through);
          if (last && t - last.to < step * 1.5) last.to = t; else findings.push({ what: a.name, through, from: t, to: t }); break; }
      }
    }
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}
/** The men against the swinging leaves: for each frame after the fourth blow, how far each man's middle is on the open side of each leaf (< 0: the leaf is through him). */
function leafClear({ step = 1 / 30 } = {}) {
  const out = [], [ox, , oz] = at('citadel', 0, 0, 0);
  for (let t = B4; t < B4 + 1.2; t += step) { window.pilot.renderFrame(t);
    for (const f of men) { const x = f.position.x - ox, z = f.position.z - oz;
      for (const [hx, hz, a, s] of leafLines(t, E.B)) { const ux = s * Math.cos(a), uz = -Math.sin(a), rx = x - hx, rz = z - hz, along = rx * ux + rz * uz; if (along < 0 || along > 3.5) continue;
        const across = -(rx * -uz + rz * ux) * s; out.push({ t: +t.toFixed(3), who: f.name, along: +along.toFixed(2), across: +across.toFixed(2) }); } } }
  return out.filter(o => o.across < .25);
}
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), checkSolids, times: E, shotsList: SHOTS,
  debug: { stage, sets, ramZ, leafClear, far: Object.fromEntries(Object.entries(sets.far).map(([k, f]) => [k, { bearing: +f.bearing.toFixed(1), dist: Math.round(f.dist) }])), BED, CUP_BLOCK, HIT, glanceG, cowerG, GATE_IMPACTS,
    duelStands: duelSt.stands, screenGaps: () => ['duel', 'lean'].map(name => {
      const sh = shots.find(x => x.name === name), q = guardA, r = walkA, cam = new T.PerspectiveCamera(40, 16 / 9, .05, 500), v = new T.Vector3();
      const xr = f => { let x0 = Infinity, x1 = -Infinity; (f.torso ?? f.chest).children.forEach(m => { if (!m.isMesh || !m.visible) return; const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) { if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(p, i); v.applyMatrix4(m.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); } }); return [x0, x1]; };
      let min = Infinity, at_ = 0, out = 0;
      for (let t = sh.at; t < sh.end - 1e-6; t += 1 / 30) { fight(t); q.updateMatrixWorld(true); r.updateMatrixWorld(true); const c = sh.cam(t, Math.min(1, Math.max(0, (t - sh.at) / (sh.end - sh.at))));
        cam.fov = c.fov; cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const [a0, a1] = xr(q), [b0, b1] = xr(r), g = Math.max(b0 - a1, a0 - b1); if (g < min) { min = g; at_ = t; }
        for (const f of [q, r]) for (const p of subjectPoints(f).whole) { v.copy(p).project(cam); out = Math.max(out, Math.abs(v.x) - 1, Math.abs(v.y) - 1); } }
      return { name, minGap: +min.toFixed(3), at: +at_.toFixed(3), out: +out.toFixed(3) };
    }) } });
