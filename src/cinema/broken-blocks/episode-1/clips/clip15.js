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
import { fightTier, fightWhip, finisherSlowMo, framedShot, hitStop, impactCam, pushIn, snapZoom, twoSharp } from '../../../cineCamera.js';
import { turningWide } from '../../../cineCrowdShots.js';
import { frameFor, subjectPoints } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import { archerShot } from '../../../cineArcherShot.js';
import * as G from '../../../cineGesture.js';
import { poseFigure, wristFists } from '../../../ironFigure.js';
import { createMinecraftShield, createMinecraftSword } from '../../../minecraftWeapons.js';
import * as C from '../../../brokenCastGemini4.js';
import { fire } from '../../../brokenSetsGemini4.js';
import * as SF from '../../../cineSwordFight.js';
import { dressFigure, gameItems } from '../brokenDressGemini4.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { BASIN, BRAZIER, makeSets, particles, PLAIN, unlit, WALK } from './clip15/sets.js';
import { BOY_DIST, DELTA, E, END, FPS, FRAMES, LINES, S, SC, SHOTS, TM } from './clip15/timeline.js';
import { MIX, SOUND } from './clip15/sound.js';

export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX, SOUND };

// Clip 15, round 04 (B-43, B-44): every moment is its skill test's own scene and calls (BUILD.md, "The skills' inventory").
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math, F = 1 / FPS;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const W = (x, z) => { const [wx, , wz] = at(x, 4, z); return [wx, wz]; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const GYW = at(0, WALK, 0)[1], GYP = at(0, PLAIN, 0)[1], GYS = at(0, 45, 0)[1], WATER = at(0, 3.89, 0)[1];
const [OX, , OZ] = at(0, 0, 0); // the place's origin in the world: local = world - O

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name) => K.makeFigure(id, null, { name });
/** A Praetorian of the walls with the archery kit's bow (the cast's 'archer' entry made on another face). */
async function wallArcher(k, name) {
  const a = C.citadelGuard(k, 'sword');
  for (const p of ['sword', 'spear', 'shield']) if (a.props[p]) { a.props[p].parent?.remove(a.props[p]); delete a.props[p]; }
  await gameItems(a); dressFigure(a); a.name = name;
  return a;
}
const [boy, sergeant, emperor, bram, pell, leader, walkS, walkB2, ...more] = await Promise.all([
  fig('archer', 'boy'), fig('guardSword', 'sergeant'), fig('emperor', 'emperor'), fig('bram', 'bram'), fig('pell', 'pell'),
  fig('endWalker', 'leader'), fig('endWalker', 'walkS'), fig('endWalker', 'walkB2'),
  fig('endWalker', 'walkA'), fig('endWalker', 'walkB'), fig('endWalker', 'walkC'),
  fig('guardSword', 'guardA'), fig('guardSword', 'guardB'), fig('guardSword', 'guardC'),
  ...[0, 1, 2, 3].map(i => fig('witherCultist', 'pusher' + i)), ...[0, 1, 2].map(i => fig('witherCultist', 'fireArcher' + i)),
  ...[3, 5, 7, 9, 13].map((k, i) => wallArcher(k, 'rank' + i)),
]);
const [tplWalker, tplCult] = await Promise.all([fig('endWalker', 'tplWalker'), fig('witherCultist', 'tplCult')]); // (the horde's model figures are made from these two; never posed)
const [walkA, walkB, walkC, guardA, guardB, guardC] = more.slice(0, 6), pushers = more.slice(6, 10), fireArchers = more.slice(10, 13), rank = more.slice(13, 18);
const cast = [boy, sergeant, emperor, bram, pell, leader, walkS, walkB2, walkA, walkB, walkC, guardA, guardB, guardC, ...pushers, ...fireArchers, ...rank];
const story = { id: 'broken-blocks-1-clip15', title: '烽火', englishTitle: 'The Siege Begins',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: 13,
  duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, w, t, q);

// ---- the arms each moment's test gives them
const STEEL = { metalness: .26, roughness: .62 }; // (the sword-fight test's duller steel)
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const drop = (f, k) => { if (f.props[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; } };
async function swordIn(f, hand, item, length, o = {}) { // (swordFightFilm.js arm(): the blade in this fist, held under the guard)
  const w = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, ...STEEL, ...o });
  f.props.weapon = w; f.props.tip = tipOf(w, length); A.gripAtGuard?.(w); wristFists(f); return w;
}
// act III's "balin": a Praetorian, his own sword in his right hand and his own board on his left arm
for (const g of [guardA, guardB]) { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); }
// act III's "raider" (left-handed, no board) and act V's (a Praetorian with his sword in his left hand): the End-Walker's black blade, or the guard's iron
for (const w of [walkA, walkB]) { drop(w, 'sword'); delete w.props.weapon; delete w.props.tip; await swordIn(w, 'L', 'netherite_sword', 1.12, { depth: .068 }); }
drop(guardC, 'sword'); drop(guardC, 'shield'); await swordIn(guardC, 'L', 'iron_sword', .98);
// act V's "balin": the End-Walker's own blade in his right hand (siegeArms gave it its tip); a board the moves are solved with, never shown
walkC.props.shield = createMinecraftShield(walkC.handL, { width: .62, height: .94, gripGap: .125 }); walkC.props.shield.visible = false;
// the cultists: the game's bow instead of the staff (B-43: they loose fire arrows), the staff left out; the pushers' staffs too
for (const c of [...pushers, ...fireArchers]) for (const k of ['staff']) if (c.props[k]) c.props[k].visible = false;
// the torches of VII.10 (two of act III's Praetorians at the brazier) and Pell's (the cast's own, hidden until the summit)
const torches = [guardA, guardB].map(g => { const tch = C.torch(g.handR); tch.rotation.x = -.4; tch.visible = false; return tch; });
if (pell.props.lantern) pell.props.lantern.visible = false;
// VII.10: his laurel crooked
if (emperor.props.crown) { emperor.props.crown.rotation.z += .28; emperor.props.crown.position.x += .03; }

// ---- the archers: the archery kit's (createArcher), each posed through the director's figure
const kit = (f, o = {}) => AR.createArcher(f, { hand: 'L', root: scene, cheek: .045, pose: q => { f.visible = true; poseFigure(f, q); }, ...o });
const rankArch = rank.map(f => kit(f));
const boyArch = boy.userData.archer;
const fireArch = fireArchers.map(f => kit(f, { arrow: { glow: 1 } }));
const sideOn = (from, to) => Math.atan2(to[1] - from.z, -(to[0] - from.x)); // (archeryMoves.js: the bow hand toward the target)
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
/** archeryMoves.js standBody: an archer side-on at a mark, the legs solved once, a breath on top. */
function standBody(f, mark, toward, seed, gy = GYW) {
  const R = A.resolve(f, { x: mark.x, z: mark.z, yaw: sideOn(mark, toward), y: gy }, STANCE);
  return s => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: gy, lean: .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) });
}
/** The beats of one shot so its hand goes to the quiver at `take`, the bow comes up at `raise` and the string goes at `release` (AR.shotTimes backwards). */
function beatsFor(release, take, raise, o = {}) {
  const B = { ...AR.SHOT, ...o }, hold = Math.max(4, Math.round((release - raise) * FPS) - (B.raise + B.draw - B.overlap));
  return { ...o, hold, set: Math.max(B.set, Math.round((raise - take) * FPS) - (B.take + B.grasp + B.nock)) };
}

// ================================================================== the horde (model figures: cineFigureSurface's surfaced army)
const HN = 80, HV = 5.8, GATE_X = 29.5, FALL = -1; // (FALL: a man an arrow strikes in the chest goes down backwards, the arrow standing up out of him)
const EW = createSurfacedArmy(scene, createModelArmy, { n: HN, figures: [() => tplWalker], faceSets: EXPRESSIONS, weapon: null }).army;
const CU = createSurfacedArmy(scene, createModelArmy, { n: 14, figures: [() => tplCult], faceSets: EXPRESSIONS, weapon: null }).army;
const GAIT = gaitFor(HV, legOf(leader)), CGAIT = gaitFor(1.4, legOf(pushers[0]));
const killed = new Map(), taken = new Set(); // runner key -> scene time it is struck; runners an arrow is already meant for
// (their lanes clear of the two trees and the hut on the plain: x -30..-21 and -2..44; the first fourteen pass the horde shot's lens at x 6)
const laneX = j => (j < 14 ? 6 + (j % 2 ? 1 : -1) * (1.4 + 5 * hash(j, 1)) : hash(j, 9) < .2 ? -30 + 9 * hash(j, 1) : -2 + 46 * hash(j, 1));
const runners = Array.from({ length: HN }, (_, j) => ({ j, x0: laneX(j), t0: j < 14 ? 2.3 + .14 * j - 69 / (HV * (.92 + .16 * hash(j, 3))) : -16 + 30 * (j / HN) + 1.2 * hash(j, 2), v: HV * (.92 + .16 * hash(j, 3)), zt: 89.4 + 2 * hash(j, 4), gate: 2 + 4 * hash(j, 5) }));
/** Where a runner is at scene time b (local): north to the moat, then along it toward the gate, then pressing at the bridge (they never stand). */
function runnerAt(r, b) {
  const s = r.v * (b - r.t0), dz = 168 - r.zt;
  let x = r.x0, z = 168 - s, yaw = 0, stride = 1, phase = s / GAIT.step * PI;
  if (s > dz) {
    const along = s - dz, dir = Math.sign(GATE_X - r.x0) || 1, far = Math.max(0, Math.abs(GATE_X - r.x0) - r.gate);
    z = r.zt; yaw = -dir * PI / 2;
    if (along < far) x = r.x0 + dir * along;
    else { const u = along - far; x = r.x0 + dir * far + .25 * Math.sin(u * .4 + r.j); z = r.zt - Math.min(3.2, u * .3); yaw = .18 * Math.sin(u * .3 + r.j); stride = .32; } // (round 08, G-11: at the shut gate they press at it, faced to it, never milling about with their backs to it)
  }
  return { x, z, yaw, stride, phase };
}
function hordeItems(b, lens = null, clear = 2.6) { // (lens: where the shot's lens is; round 08, G-10: no copy within 2.6 m of it, CROWD_SHOTS: one ran through the horde shot's lens)
  const out = [];
  for (const r of runners) {
    const hit = killed.get(r.j), bb = hit !== undefined ? Math.min(b, hit) : b, p = runnerAt(r, bb);
    if (p.z > 170) continue;
    const dead = hit !== undefined ? clamp((b - hit) / .55) : 0, [x, , z] = at(p.x, PLAIN, p.z);
    if (lens && Math.hypot(x - lens.x, z - lens.z) < clear) continue;
    out.push({ key: r.j, x, y: GYP, z, yaw: p.yaw, phase: p.phase, stride: dead ? 0 : p.stride * GAIT.stride, expr: 'stern', dead, fallDir: FALL });
  }
  return out;
}
function cultItems(b) {
  return Array.from({ length: 14 }, (_, j) => { const z = Math.max(104 + 2.5 * (j % 3), 150 - 1.4 * (b + 8) - 3 * hash(j, 7)), x = 22 * hash(j, 8) + (j % 2 ? 0 : 1);
    const [wx, , wz] = at(x, PLAIN, z), moving = z > 104.5 + 2.5 * (j % 3); return { key: j, x: wx, y: GYP, z: wz, yaw: 0, phase: (150 - z) / CGAIT.step * PI, stride: moving ? CGAIT.stride : 0, expr: 'stern' }; });
}
/** The runner of the horde nearest a place (local) at a scene time, not yet struck. */
function runnerNear(x, z, b) { let best = null, d0 = 1e9; for (const r of runners) { if (killed.has(r.j) || taken.has(r.j)) continue; const p = runnerAt(r, b), d = Math.hypot(p.x - x, p.z - z); if (d < d0) { d0 = d; best = r; } } if (best) taken.add(best.j); return best; }

// (B-45, note 2: an arrow ends IN the body. A man of the horde is a copy drawn by cineArmy's model army: its root at the feet, turned YXZ by its
// fall (dead), its run's lean, bound and roll (cineArmy.js 525-542). His arrow is set into his chest at the hit, 10-15 cm in, and carried by that
// root from then on, as archery's stick carries an arrow in a full figure (S4, S9; army-rush-battle S6's arrow into its man))
const EWS = tplWalker.scale.x, CHEST = (() => { tplWalker.updateMatrixWorld(true); const c = tplWalker.chest.localToWorld(V(0, .25, 0)); return c.sub(tplWalker.getWorldPosition(V(0, 0, 0))).applyQuaternion(tplWalker.getWorldQuaternion(new T.Quaternion()).invert()); })();
function copyRoot(r, b) {
  const hit = killed.get(r.j), p = runnerAt(r, hit !== undefined ? Math.min(b, hit) : b), dead = hit !== undefined ? clamp((b - hit) / .55) : 0, [x, , z] = at(p.x, PLAIN, p.z);
  const st = dead ? 0 : clamp(p.stride * GAIT.stride), run = clamp((st - .45) / .55), walk = Math.min(1, st / .45), lean = (.16 * walk + .24 * run) * st;
  const bound = dead > 0 ? 0 : Math.abs(Math.cos(p.phase)) * (.03 + .09 * run) * st * EWS, roll = dead > 0 ? 0 : Math.sin(p.phase) * .055 * run * st;
  return { p: V(x, GYP + bound + dead * .1, z), q: new T.Quaternion().setFromEuler(new T.Euler(-dead * PI / 2 * FALL - lean * (1 - dead), p.yaw, roll, 'YXZ')) };
}
const chestOf = (r, b) => { const R = copyRoot(r, b); return CHEST.clone().applyQuaternion(R.q).add(R.p); };
const STUCK = [], AXIS = V(0, 0, -1);
function stickIn(mesh, r, fl) { // (the war arrow's middle is its origin, its point along -z, 0.98 m long: the point 5 cm past the chest's middle)
  const d = fl.at(fl.hit - 1e-3).dir.clone().normalize(), c = fl.to.clone().addScaledVector(d, .05 - .49), R = copyRoot(r, fl.hit), qi = R.q.clone().invert();
  STUCK.push({ mesh, hit: fl.hit, r, local: c.sub(R.p).applyQuaternion(qi), ql: qi.clone().multiply(new T.Quaternion().setFromUnitVectors(AXIS, d)) });
}
function stuckArrows(b, shown) {
  for (const h of STUCK) { if (b < h.hit) continue; h.mesh.visible = shown; if (!shown) continue; const R = copyRoot(h.r, b); h.mesh.position.copy(h.local).applyQuaternion(R.q).add(R.p); h.mesh.quaternion.copy(R.q).multiply(h.ql); }
}

// ================================================================== VII.6: the ram, pushed on its wheels (body-acting: men pushing on straight arms as they walk)
const PUSH = [[-.5, 3.45, -.3, 2.72], [.5, 3.45, .3, 2.72], [-1.25, 2.92, -1.25, 2.16], [1.25, 2.92, 1.25, 2.16]]; // [x of the body, z behind the middle, x of the hands, z of the hands] (the ram's frame)
const pushRoutes = PUSH.map(([x, dz], i) => route([[0, ...W(29.5 + x, 118 + dz)], [END, ...W(29.5 + x, 118 - .645 * END + dz)]], { leg: pushers[i] }));
function ramScene(t) {
  sets.showRam(); const r = sets.ram(t);
  PUSH.forEach(([, , hx, hz], i) => { const hy = i < 2 ? 1.45 : 1.35;
    act(pushers[i], pushRoutes[i](t), t, { y: GYP, lean: .32, headPitch: .1, ikL: P(29.5 + hx - .12, PLAIN + hy, r.z + hz), ikR: P(29.5 + hx + .12, PLAIN + hy, r.z + hz), poleL: [-.5, -.8, .1], poleR: [.5, -.8, .1] }); });
}

// ================================================================== VII.7: the leading End-Walker, struck at the moat; the runners behind leap over him (body-acting S4)
const HIT_S = TM.release + TM.flight; // scene time of the arrival
const LX = -20.0, LZ = 89.0, LV = 5.6; // (west of the two trees: CONTEXT 3.6 and the probe)
const leadRoute = route([[HIT_S - 8, ...W(LX - .6, LZ + LV * 8)], [HIT_S, ...W(LX, LZ)]], { leg: leader });
const hitsOnLeader = [{ t: HIT_S, dir: [0, -1], w: 1.2, side: .2 }];
function leaderAt(b, t = b) {
  if (b < HIT_S) { const w = leadRoute(b), st = AR.stagger(hitsOnLeader, b, { facing: 0 }); act(leader, w, t, { y: GYP, ...A.runStyle(w, { carry: 'weapon' }), lean: .42 + st.lean }); return; }
  const u = b - HIT_S, slide = 1.5 * (1 - Math.exp(-u / .22)), kneel = clamp(u / .32), fall = clamp((u - .26) / .42), keys = AR.fallForward(kneel, fall, leader), [x, z] = W(LX, LZ - slide);
  act(leader, { x, z, yaw: 0, phase: 0, stride: 0 }, t, { ...keys, y: GYP + (keys.yLift ?? 0) });
}
const LIE_Z = LZ - 1.5;
const LEAPS = [{ f: walkS, dx: -.7, take: HIT_S + 1.25 }, { f: walkB2, dx: .6, take: HIT_S + 1.9 }].map(o => { // (the first in the west lane, ahead on the way west: neither crosses the other)
  const from = W(LX + o.dx, LIE_Z + 1.9), to = W(LX + o.dx, LIE_Z - 1.9), runIn = route([[o.take - 6, ...W(LX + o.dx, LIE_Z + 1.9 + LV * 6)], [o.take, ...from]], { leg: o.f });
  const jump = A.leap(o.f, { at: o.take, from, to, air: 14, apexH: .3, pre: 3, run: A.POSES.runStride, ground: GYP, yaw0: 0 });
  const after = o.take + .9, p = jump(after), on = route([[after, p.x, p.z], [after + 6, ...W(LX + o.dx - 30, 85.3)]], { leg: o.f });
  return { ...o, runIn, jump, after, on };
});
function leapers(b, t) {
  for (const L of LEAPS) {
    if (b < L.take - 3 * F) { const w = L.runIn(b); act(L.f, w, t, { y: GYP, ...A.runStyle(w, { carry: 'weapon' }), lean: .42 }); }
    else if (b < L.after) { const m = b < L.take ? L.runIn(b) : L.jump.place(b), r = A.resolve(L.f, { x: m.x, z: m.z, yaw: 0, y: GYP }, L.jump(b)); act(L.f, r, t, r.q); } // (the mark where the leap is: its keys carry no place before the take-off)
    else { const w = L.on(b); act(L.f, w, t, { y: GYP, ...A.runStyle(w, { carry: 'weapon' }), lean: .4 }); }
  }
}

// ================================================================== the walls: the boy, the rank, the sergeant (archery: II the archer's shot, III the rank)
const BOY = { x: W(-10.5, 77.35)[0], z: W(-10.5, 77.35)[1] };
const RANKX = [-8.5, -6.5, -4.5, -2.5, -0.5];
const RMARK = RANKX.map(x => ({ x: W(x, 77.35)[0], z: W(x, 77.35)[1] }));
const SOUTH = i => [RMARK[i].x - .5, RMARK[i].z + 14];
const rankBody = RMARK.map((m, i) => standBody(rank[i], m, SOUTH(i), 5 + i));
const boyBody = standBody(boy, BOY, W(LX, LZ), 3);
// the run along the walk to their places (VII.6): a file, two metres apart, each nine metres
const runTo = rank.map((f, i) => route([[E.RUN_IN + .1 * i, ...W(RANKX[i] + 9, 77.5)], [E.RUN_IN + .1 * i + 2.0, ...W(RANKX[i] + .3, 77.5)], [S.nock - .02, RMARK[i].x, RMARK[i].z, { yaw: rankBody[i](0).yaw }]], { leg: f, turnTime: .45 }));
const ARM_CARRY = (() => { const q = A.reach(rank[0], A.posesFor(rank[0]).heroStand, { side: 'L', toward: [-.55, -.7, .45], extend: .95, blade: null }); return { armL: q.armL, elbowL: q.elbowL }; })();
// the first volley (VII.7): hands to the quivers in VII.6 (they nock), the bows up on "Draw!", the strings one after another after "Loose!"
// the rank looses on the order, each at his own moment (army-rush-battle S12 and S4: AR.rankOrder, armyRushBattleFilm.js 343-375), 0.2 s apart at the least
const R1 = AR.rankOrder(5, { order: TM.release, react: [.12, 1.6], apart: 6, seed: 3 }).map(o => o.release);
const R2 = AR.rankOrder(5, { order: SC(E.RANK2), react: [0, 1.0], apart: 6, seed: 5 }).map(o => o.release).sort((a, b) => b - a); // (the east end first: rank4's is the arrow the lens follows)
const FLY = 1.1; // (rank4's second arrow, lobbed: army-rush-battle S6's volley)
const groundTarget = (r, arrive) => s => { const p = runnerAt(r, Math.min(s, arrive)); return P(p.x + .25, PLAIN + .02, p.z - .3); };
const rankShots = rank.map((f, i) => {
  const take1 = E.NOCK + .1 * i, raise1 = E.DRAW_ORDER + .25 + .07 * i, take2 = SC(E.CHEER) + .12 * i, raise2 = SC(E.RANK2) - .55 + .08 * i;
  const r1 = runnerNear(RANKX[i] - 2, 92, R1[i] + .5), r2 = runnerNear(RANKX[i] + 4, 91, R2[i] + (i === 4 ? FLY : .5));
  const list = [
    { release: R1[i], speed: 45 + 3 * hash(i, 9), arc: 'low', beats: beatsFor(R1[i], take1, raise1), bodyAt: rankBody[i], sink: .16, target: s => chestOf(r1, s), onSolved: sh => { killed.set(r1.j, sh.flight.hit); stickIn(sh.mesh, r1, sh.flight); }, name: `rank${i} volley 1` },
    { release: R2[i], ...(i === 4 ? { time: FLY, arc: 'high' } : { speed: 45 + 3 * hash(i, 11), arc: 'low' }), beats: beatsFor(R2[i], take2, raise2), bodyAt: rankBody[i], sink: .16, target: s => chestOf(r2, s), onSolved: sh => { killed.set(r2.j, sh.flight.hit); stickIn(sh.mesh, r2, sh.flight); }, name: `rank${i} volley 2` },
  ];
  return rankArch[i].shots(list);
});
// VII.9: the last of the rank looses into the End-Walker that is suddenly beside him, from a few paces (archery I/II: the arrow IN the body)
const WS = { x: W(8.0, 76.95)[0], z: W(8.0, 76.95)[1] } /* (round 06: 8.5 m along the walk, the run longer) */ /* (B-45, note 4: seven metres along the walk from the archer at x -0.5: archery S1's single shot, the arrow seen crossing the gap) */, R3 = AR.releaseAt(SC(E.SHOT2));
const walkSHits = [];
// (round 06, B-46 note 3; S/STORY.md VII.9: "an End-Walker rushes at an archer along the wall, and his arrow brings it down almost at his feet". The
// leader's own run and fall (leaderAt: cineGait's route, runStyle with its weapon carried, leaning .42 into the run; struck, it goes down forward,
// carried on by its run, AR.fallForward), along the walk at the army-rush pace (HV, 5.8 m/s) from where it blinked in. The archer draws and holds
// as it comes (archery's single shot) and looses at about three of its long paces; it goes down with its head a hand short of his feet: 0.7 m short of his mark, his front foot 0.3 m before it)
const RUSH = { v: HV, tau: .215 }; RUSH.slide = RUSH.v * RUSH.tau; // (the slide starts at the run's own speed)
const ARCH = RMARK[4], DL = Math.hypot(ARCH.x - WS.x, ARCH.z - WS.z), DIR = [(ARCH.x - WS.x) / DL, (ARCH.z - WS.z) / DL], YAW_S = Math.atan2(-DIR[0], -DIR[1]);
{ act(walkS, { x: 0, z: 0, yaw: YAW_S, phase: 0, stride: 0 }, 0, { ...AR.fallForward(1, 1, walkS), y: 0 }); walkS.updateMatrixWorld(true); // (how far its head lies ahead of its feet)
  const b = new T.Box3().setFromObject(walkS.head); RUSH.reach = Math.max(...[b.min.x, b.max.x].flatMap(x => [b.min.z, b.max.z].map(z => x * DIR[0] + z * DIR[1]))); }
RUSH.hitAt = DL - .7 - RUSH.reach - RUSH.slide; // (metres along the walk from the blink to where it is struck)
const T_HIT = R3 + .1, along = d => [WS.x + DIR[0] * d, WS.z + DIR[1] * d];
const rushOf = go => route([[go, WS.x, WS.z], [T_HIT, ...along(RUSH.hitAt)], [T_HIT + 1, ...along(RUSH.hitAt + RUSH.v)]], { leg: walkS });
let T_GO = T_HIT - 1; { let lo = T_HIT - 3, hi = T_HIT - .2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (rushOf(m)(T_HIT - 1e-3).speed > RUSH.v) hi = m; else lo = m; } T_GO = (lo + hi) / 2; } // (its start, so it reaches the pace as it is struck)
const rushRoute = rushOf(T_GO);
let H2 = T_HIT;
function walkSAt(b, t = b) {
  if (b < T_GO) { act(walkS, { x: WS.x, z: WS.z, yaw: YAW_S, phase: 0, stride: 0 }, t, { y: GYW, ...A.posesFor(walkS).ready, lean: .1 }); return; }
  if (b < H2) { const w = rushRoute(b); act(walkS, w, t, { y: GYW, ...A.runStyle(w, { carry: 'weapon' }), lean: .42 }); return; }
  const u = b - H2, h = rushRoute(H2), slide = RUSH.slide * (1 - Math.exp(-u / RUSH.tau)), keys = AR.fallForward(clamp(u / .28), clamp((u - .2) / .38), walkS);
  // (round 08, G-03: the run goes into the fall over its first 4 frames, the legs still in their stride: it stood up straight on the frame after the arrow)
  const k = (v => v * v * (3 - 2 * v))(clamp(u / (4 * F))), q = k < 1 ? A.blendPose({ ...A.runStyle(h, { carry: 'weapon' }), lean: .42 }, keys, k) : keys;
  act(walkS, { x: h.x + DIR[0] * slide, z: h.z + DIR[1] * slide, yaw: YAW_S, phase: h.phase ?? 0, stride: (h.stride ?? 0) * (1 - k) }, t, { ...q, y: GYW + (keys.yLift ?? 0) * k });
}
{ // the third shot, on the fourth archer's own sequence (one sequence an archer: its shots follow each other)
  const i = 4, body3 = standBody(rank[i], RMARK[i], [WS.x, WS.z], 9), q = rankShots[i];
  const extra = rankArch[i].shots([{ release: R3, speed: 32, arc: 'low', beats: { take: 6, grasp: 3, nock: 8, set: 4, raise: 5, draw: 6, hold: 14 }, bodyAt: body3, sink: .14, clear: .3, // (hold 14: he holds as it comes)
    target: s => { walkSAt(s); walkS.updateMatrixWorld(true); return walkS.chest.localToWorld(V(.02, .25, -.18)); },
    stick: { ...AR.bodyBox(walkS, 'chest', { armour: .03 }), poseAt: s => walkSAt(s), sink: .1 }, onSolved: sh => { H2 = sh.flight.hit; walkSHits.push({ t: sh.flight.hit, dir: [1, 0], w: 1.3 }); }, name: 'rank4 into the End-Walker' }]);
  rankShots[i] = { at: (s, body) => (s < extra.list[0].tm.take - 2 * F ? (extra.hideArrows(), q.at(s, body)) : (q.arrowsAt(s), extra.at(s, body))), arrowsAt: s => { q.arrowsAt(s); extra.arrowsAt(s); }, parts: [q, extra] };
}
// the boy: nocks with the others (a shot never loosed), then the archer's shot (cineArcherShot through the kit's shooter)
const boyTake = E.NOCK + .5, boyNock = boyArch.shots([{ release: 1e3, target: P(LX, PLAIN + 1.5, LZ), bodyAt: boyBody,
  beats: { take: 6, grasp: 3, nock: 8, hold: 10, set: Math.round((1e3 - boyTake) * FPS) - (10 + AR.SHOT.draw - AR.SHOT.overlap + AR.SHOT.raise + 8 + 3 + 6) } }]);
scene.add(boyNock.list[0].mesh);
leaderAt(HIT_S - F); leader.updateMatrixWorld(true);
const depthOf = f => f.spec?.torso?.size?.[2] ?? .3;
const AIM = leader.chest.localToWorld(V(.04, .3, -depthOf(leader) / 2 - .03));
// (round 08, F3: side -1, the lenses on his face's side: the draw's was behind his elbow and cheek guard. The test's base twist and head turn are not
// used: with this kit's shooter they took the boy out of the draw's lens)
const SEQ = archerShot({ archer: boy, base: { x: BOY.x, z: BOY.z }, target: leader, aim: AIM, times: TM, side: -1,
  shooter: boyArch.shooter({ body: boyBody, then: 'lower', stick: { ...AR.bodyBox(leader, 'chest', { armour: .03 }), poseAt: sc => leaderAt(sc), sink: .1 }, sink: .14, clear: .3 }) });
SEQ.loose.shots.solveAll();
scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
AR.solveShots([...rankShots.flatMap(q => q.parts ?? [q])]);
const clock = t => SEQ.clock(t);
function boyAt(t) {
  boy.visible = true;
  if (t < TM.at - .02) { SEQ.arrow.visible = false; boyNock.at(t, boyBody(t)); return; }
  boyNock.hideArrows(); SEQ.directAt(t);
}
function rankAt(i, s, t) {
  if (t < S.nock) { const w = runTo[i](s), run = w.stride > .05; rankArch[i].carry({ x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, run: w.run, y: GYW, ...(run ? A.runStyle(w, { carry: 'weapon' }) : {}), ...ARM_CARRY }, { tilt: .35 + .3 * (w.run ?? 0) }); rankShots[i].arrowsAt(s); return; }
  rankShots[i].at(s, null);
}
const SGT = { x: W(-5.5, 76.5)[0], z: W(-5.5, 76.5)[1] }; // (1.0 m from the rank's lane at z 77.5)
function sergeantAt(t) { act(sergeant, { x: SGT.x, z: SGT.z, yaw: -2.2, phase: 0, stride: 0 }, t, { y: GYW, headPitch: -.05, lean: .06 }); }
function walls(t, { who = 'all' } = {}) {
  const s = clock(t);
  boyAt(t); rank.forEach((_, i) => rankAt(i, s, t)); sergeantAt(t);
}

// ---- more arrows from the wall (the archers along it out of the picture) and the cultists' fire arrows: archery's arcs, standing where they strike
const loose = [];
function arrowOf({ from, to, release, speed = 46, time = null, arc = 'low', flame = false }) { // (flame: true the episode's flame; 'game' the game's own, burningFlames.js)
  const mesh = AR.makeWarArrow({ glow: flame ? 1 : 0 }); scene.add(mesh); mesh.visible = false;
  const fl = AR.flightArc({ from, to, release, speed, time, arc }), o = { mesh, fl, to, release, flame: flame ? unlit(fire(scene, [0, 0, 0], { size: typeof flame === 'number' ? flame : .2, light: 0 })) : null };
  if (o.flame) { scene.remove(o.flame); mesh.add(o.flame); o.flame.position.set(0, 0, -.42); }
  loose.push(o); return o;
}
const NEGZ = V(0, 0, -1), UP = V(0, 1, 0);
function looseArrows(s, t) {
  for (const o of loose) {
    if (s < o.release) { o.mesh.visible = false; continue; }
    const e = o.fl.at(s); o.mesh.visible = true;
    if (e.done) { if (o.stuck) continue; const flat = V(e.dir.x, 0, e.dir.z).normalize(), d = flat.multiplyScalar(Math.cos(.62)).addScaledVector(UP, -Math.sin(.62)).normalize(); o.mesh.position.copy(o.to).addScaledVector(d, -(.98 / 2 - .14)); o.mesh.quaternion.setFromUnitVectors(NEGZ, d); }
    else AR.placeArrow(o.mesh, e.pos, e.dir);
    if (o.flame) { o.flame.quaternion.copy(o.mesh.quaternion).invert(); o.flame.userData.update?.(t, 1); }
  }
}
for (let n = 0; n < 16; n++) { // the wall's volleys (VII.7 and VII.8) from the walk east of the rank
  const rel = (n < 8 ? TM.release + .4 : SC(E.RANK2) + .1) + .22 * (n % 8) + .1 * hash(n, 3), x = -2 + 20 * hash(n, 4), r = runnerNear(x - 4, 91, rel + .5);
  const o = arrowOf({ from: P(x, WALK + 1.45, 78.3), to: chestOf(r, rel + .55), release: rel, time: .55 }); killed.set(r.j, rel + .55); o.stuck = true; stickIn(o.mesh, r, o.fl);
}
// the cultists' fire arrows: three seen loosing (archery's rank of three on the order), eight more from the line behind them, all into the roofs
const FIRE_MARK = [[2, 101.5], [7.5, 102.8], [13, 101.2]].map(([x, z]) => ({ x: W(x, z)[0], z: W(x, z)[1] }));
const ROOF_PTS = [[.5, 15.95, 63.5], [16.5, 16.95, 63.5], [18.5, 15.95, 64.5], [2.5, 14.95, 64.5], [14.5, 15.95, 64.5], [-1.5, 14.95, 64.4]];
const fireBody = FIRE_MARK.map((m, i) => standBody(fireArchers[i], m, W(ROOF_PTS[i][0], ROOF_PTS[i][2]), 11 + i, GYP));
const fireShots = fireArch.map((a, i) => { const rel = AR.releaseAt(SC(E.FIRE_LOOSE) + .38 * i); return a.shots([{ release: rel, time: 2.05 + .1 * i, arc: 'high', beats: beatsFor(rel, SC(S.cultists) - .3 + .1 * i, rel - .75),
  bodyAt: fireBody[i], target: P(...ROOF_PTS[i]), sink: .12, name: `fire arrow ${i}` }]); });
AR.solveShots(fireShots);
const flames = fireShots.map(q => { const fl = unlit(fire(scene, [0, 0, 0], { size: .2, light: 0 })); scene.remove(fl); q.list[0].mesh.add(fl); fl.position.set(0, 0, -.42); return { q, fl }; });
// (round 08, G-12: every fire arrow of the line leaves the bow of a cultist in it, at the moment it is loosed: they came out of the air near them)
const cultBow = (n, b) => { const c = cultItems(b)[n % 14]; return V(c.x + .25, GYP + 1.55, c.z - .3); };
for (let n = 0; n < 8; n++) arrowOf({ from: cultBow(n * 5 + 1, SC(E.FIRE_LOOSE) + .25 + .3 * n), to: P(...ROOF_PTS[n % 6].map((c, k) => c + (k === 1 ? 0 : .6 * (hash(n, 14 + k) - .5)))), release: SC(E.FIRE_LOOSE) + .25 + .3 * n, time: 2.1, arc: 'high', flame: true });
// (round 06, B-46 note 2: "make many more fire arrows fly over the sky and cause more burning in the citadel". Three more whole volleys from the
// cultists' line on high arcs into the roofs the world has (sets.sites): eighteen loosed in cultists (they land in roofs), eighteen more half a second
// after the last of the three archers (they come down in skyFire), and fourteen rising in skyFire itself. Each roof catches at its first arrow)
const SITE_STRIKES = sets.sites.map(() => Infinity);
for (let n = 0; n < 50 && sets.sites.length; n++) {
  const v = n < 18 ? 0 : n < 36 ? 1 : 2, i = (n + 5 * v) % sets.sites.length, p = sets.sites[i], time = 2.2 + .5 * hash(n, 24);
  const rel = SC([E.FIRE_LOOSE + .2, E.FIRE_LOOSE + 1.55, S.skyFire + .05][v]) + .5 * hash(n, 23);
  arrowOf({ from: cultBow(n, rel), to: P(p.x + .8 * (hash(n, 25) - .5), p.y + .05, p.z + .8 * (hash(n, 26) - .5)), release: rel, time, arc: 'high', flame: .32 }); // (a bigger flame: seen from the plain)
  SITE_STRIKES[i] = Math.min(SITE_STRIKES[i], rel + time + DELTA);
}
const roofStrikes = ROOF_PTS.slice(0, 3).map((_, i) => SC(E.FIRE_LOOSE) + .38 * i + 2.05 + .1 * i + DELTA);
function fireArchersAt(s, t) { fireShots.forEach((q, i) => { fireArchers[i].visible = true; q.at(s, null); }); flames.forEach(({ q, fl }) => { fl.visible = q.list[0].mesh.visible; fl.quaternion.copy(q.list[0].mesh.quaternion).invert(); fl.userData.update?.(t, 1); }); }

// ================================================================== VII.9: the blink, and the fights on the walk (sword-fight's own acts, its own lenses)
const blinkFx = particles(scene), splashFx = particles(scene, { colors: [0xe8f2ff, 0xa8c8f0, 0xffffff], n: 26, size: .1, up: [2.5, 5], spread: [1.2, .3, 1.2], speed: 2.2, gravity: 9.8 });
const BLINKS = [{ f: walkS, at: P(8.0, WALK + 1.4, 76.95), t0: E.BLINK }, { f: walkB2, at: P(-3.5, WALK + 1.4, 76.5), t0: E.BLINK + .35 }];
// ================================================================== VII.9 the three fights on the wall, each stood for ITS two bodies with the kit
// (round 07, B-51 on clip 16, the same fault here: the test's acts III and V replayed by magicVfxDuels.createDuel on a guard 2.13 m tall and an
//  End-Walker 2.76 m tall with a 1.12 m blade, then held apart by hand (spread), swept the End-Walker's blade over and behind the guard's head.
//  Every blow is now the kit's own (SWORD_FIGHT.md sections 3-4: swordKit, kit.cut, standCut / standFor), stood for these two bodies, its height
//  scaled by theirs; the keys are played by the test's own script, marks and settle (common.js kitScript, kitMarks, kitMark, kitInAt, kitSettle),
//  as clip 16's duel. The distance between two fighters is what a stand gives: nobody is pushed by hand)
const FD = 1 / 30, addP = A.addPose, heightOf = f => f.height * (f.baseScale ?? 1), sm01 = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const unitW = (a, b) => { const [ax, az] = W(...a), [bx, bz] = W(...b), n = Math.hypot(bx - ax, bz - az); return [(bx - ax) / n, (bz - az) / n]; };
const markW = (x, z) => (([wx, wz]) => ({ x: wx, z: wz }))(W(x, z)), alongM = (m, d, k) => ({ x: m.x + d[0] * k, z: m.z + d[1] * k });
const TT = (m, st) => ({ ...m, turn: st.target.turn });
const standsOf = out => Object.fromEntries(Object.entries(out).map(([k, st]) => [k, { lands: st.lands, depth: st.depth == null ? null : +st.depth.toFixed(3), part: st.part, apart: +st.apart.toFixed(2) }]));
// the blows' frames: duel A (block, lean): his close diagonal laid across the board at E.BLOCK, his level cut at the guard's neck 26 frames on (the
// lean's whoosh, S.lean + 0.3); duel C (cut5): his level cut at the guard's head, ducked, then his backhand across the guard's chest at E.CUT5 (the
// cry); duel B (bash, kick): the bash on a straight arm at E.KICK - 0.47 (its sound), the kick 14 frames on, as the test spaces them
const FC = 22, FL = FC + 26, A0 = E.BLOCK - FC * FD, fa = n => A0 + n * FD;
const FH = 26, FCUT = FH + 10, C0 = E.CUT5 - FCUT * FD, fc = n => C0 + n * FD, T_CUT = fc(FCUT);
const FBASH = 22, FK = FBASH + 14, B0 = E.KICK - .47 - FBASH * FD, fb = n => B0 + n * FD, T_BASH = fb(FBASH), T_KICK = fb(FK);
let kickOver = null; // the body kicked off the wall (duel B's End-Walker): its fall after the kick
const duelPose = (f, w, t, k) => {
  if (f === guardB && t > T_KICK) w = { ...w, z: Math.min(w.z, W(0, 78.3)[1]) }; // (his follow-through stops in the gap's mouth, never past the wall's face)
  if (kickOver && f === kickOver.fig) { const o = kickOver.at(w, t, k); act(f, o.w, t, o.k); return; }
  act(f, w, t, { y: GYW, ...k });
};
const fplay = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GYW }, p); duelPose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const placeD = (fig, p, m, t = 0) => fplay(fig, { ...p, x: m.x, z: m.z, yaw: m.yaw }, t);

// ---- duel A: a Praetorian takes the End-Walker's cut on his shield; the End-Walker's level cut at his neck, which he leans out of (clip 16's duel)
const KGA = SF.swordKit(guardA, { hand: 'R', shield: true }), KWA = SF.swordKit(walkA, { hand: 'L' }), HG = heightOf(guardA), HW = heightOf(walkA);
const CUT_A = { across: KWA.cut('diagonal', { close: true, tall: .64 * HG / HW, across: 3 }), neck: KWA.cut('level', { tall: .8 * HG / HW }) };
const bracedA = A.idle(11, { base: KGA.takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { L: 'board', R: 'rest' } });
const pressedA = A.blendPose(KGA.takes.braced, KGA.takes.crushed, .4), liveWA = A.idle(9, { base: KWA.low, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: KWA.hand });
const leanA = A.dodge(guardA, { kind: 'lean', base: KGA.takes.braced, then: false }), PUSH_G = .35;
// (round 08, the critic's F4: the dodge's own lean is 2 frames, FL - 3 to FL - 1, and his board arm and body went round 70 degrees between two
// frames (t029933-t029967). He starts to lean as the End-Walker winds up, 6 frames before the blade, and is out of its way 2 frames before it)
const LEAN0 = FL - 8, LEAN1 = FL - 2;
const LINE_A = unitW([11, 77.0], [12, 77.0]); // (from the End-Walker, west, to the guard)
const GA_C = markW(13.4, 77.0), GA_D = alongM(GA_C, LINE_A, PUSH_G), GA_L = alongM(GA_D, LINE_A, .06 * HG), LA = { ground: GYW, show: placeD, line: LINE_A };
const stA = K.kitSettle(prev => {
  const pG = (f, p) => (prev ? prev.G(fa(f)) : p), pW = (f, p) => (prev ? prev.W(fa(f)) : p), mk = K.kitMark;
  const stC = SF.standCut(walkA, CUT_A.across, guardA, { on: 'board', pose: pW(FC, CUT_A.across.hit), taking: pG(FC, KGA.takes.braced), mark: GA_C, at: fa(FC), ...LA });
  const stL = SF.standCut(walkA, CUT_A.neck, guardA, { on: 'body', parts: ['head', 'chest'], taking: pG(LEAN0, KGA.takes.braced), mark: GA_D, at: fa(FL), ...LA });
  const W_C = stC.attacker, W_L = stL.attacker;
  const [mG, mW] = K.kitMarks([mk(0, GA_C), mk(FC, TT(GA_C, stC)), mk(FC + 8, GA_D, { ease: 'out' }), mk(LEAN0, GA_D), mk(LEAN1, GA_L, { ease: 'smooth' }), mk(FL + 40, GA_L)],
    [mk(0, W_C), ...K.kitInAt(FC, W_C), mk(FC + 12, W_C), ...K.kitInAt(FL, W_L), mk(FL + 40, W_L)], A0);
  const sG = K.kitScript(guardA, A0, S.shot2 + .2, 5).key(0, bracedA).key(FC - 3, bracedA).key(FC, addP(KGA.takes.braced, { lean: -.05 }), 'in').key(FC + 2, pressedA, 'out', 'felt').key(FC + 8, addP(pressedA, { lean: .04 }), 'out')
    .key(FC + 16, KGA.takes.braced, 'smooth').key(LEAN0, KGA.takes.braced).key(LEAN1, leanA.keys[1].pose, 'smooth', 'leans').key(FL + 1, leanA.keys[2].pose, 'smooth', 'clear').key(FL + 16, addP(KGA.takes.braced, { lean: -.08 }), 'smooth').key(FL + 40, bracedA);
  const sW = K.kitScript(walkA, A0, S.shot2 + .2, 6).key(0, liveWA)
    .cut(CUT_A.across, FC, { from: liveWA, then: KWA.guard, rebound: true, hold: 2, settle: 5, wind: 4, top: 2 })
    .key(FL - 8, KWA.guard, 'smooth').cut(CUT_A.neck, FL, { from: KWA.guard, then: CUT_A.neck.through, hold: 4, settle: 0, wind: 4 })
    .key(FL + 16, KWA.guard, 'smooth').key(FL + 40, KWA.guard);
  return { G: sG.perf(mG), W: sW.perf(mW), stands: standsOf({ across: stC, neck: stL }) };
});
const duelA = { spec: { q: guardA, r: walkA }, stands: stA.stands,
  pose(t) { fplay(guardA, stA.G(t), t, t > fa(FC) && t < fa(FC + 9) ? { skid: true } : undefined); fplay(walkA, stA.W(t), t); } };

// ---- duel B: the bash on a straight arm drives the End-Walker a metre; the kick throws him out through the gap (sword-fight S7), off the wall
const KGB = SF.swordKit(guardB, { hand: 'R', shield: true }), KWB = SF.swordKit(walkB, { hand: 'L' }), HGB = heightOf(guardB);
// (his sword kept at his guard through the duel: the braced take's resting sword arm laid the blade 10 cm into his own right leg (check-film-grips).
// The kick with his left foot, the board kept up on his left arm and his sword raised: at his guard its point stood 0.17 m from the End-Walker's
// head, a head 0.6 m above his own, bent over him by the bash)
const BR = KGB.takes.braced, BG = { ...BR, armR: KGB.guard.armR, elbowR: KGB.guard.elbowR, wristR: KGB.guard.wristR }, KUP = KGB.high ?? KGB.guard;
const kickB = A.kick(guardB, { side: 'L', tall: .5 }), kickKeysB = kickB.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armL: BR.armL, elbowL: BR.elbowL, wristL: BR.wristL, armR: KUP.armR, elbowR: KUP.elbowR, wristR: KUP.wristR }))(k.pose) }));
const LINE_B = unitW([-14.5, 76.5], [-14.5, 77.5]); // (from the guard, on the walk's inner side, to the End-Walker and out through the gap: x -14.5, no merlon)
const locB = (o, x, z) => ({ x: o.x + LINE_B[0] * x - LINE_B[1] * z, z: o.z + LINE_B[1] * x + LINE_B[0] * z }); // (the test's own frame: x along the line)
const bracedB = A.idle(13, { base: BG, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { L: 'board', R: 'rest' } });
const liveWB = A.idle(15, { base: KWB.low, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: KWB.hand }), setWB = addP(KWB.drawn, { lean: -.02 });
// (the walk is 3 m deep at the gap, z 76.0 to its sill's edge at 79.0: the bash's stand puts the guard 1.67 m from him, so the drive is 0.65 m,
// not the test's metre, for the guard to keep 0.35 m of the walk behind him and the End-Walker to end on the sill)
const DRIVE_B = .65, WB_D = markW(-14.5, 78.68), WB_B = alongM(WB_D, LINE_B, -DRIVE_B), LB = { ground: GYW, show: placeD, line: LINE_B };
const stB = K.kitSettle(prev => {
  const pG = (f, p) => (prev ? prev.G(fb(f)) : p), pW = (f, p) => (prev ? prev.W(fb(f)) : p), mk = K.kitMark;
  const st = SF.standFor(guardB, pG(FBASH, KGB.blows.bash.hit), walkB, { taking: pW(FBASH, KWB.drawn), with: 'board', bite: -.005, stay: 'target', mark: WB_B, aim: false, ...LB, at: fb(FBASH) });
  const G_B = st.attacker, G_K = locB(WB_D, -.14 - kickB.sole.ahead, -kickB.sole.side), G_S = locB(G_K, -.19 * HGB, .13 * HGB), G_0 = alongM(G_B, LINE_B, -.15);
  const [mG, mW] = K.kitMarks([mk(0, G_0), mk(FBASH - 6, G_0), mk(FBASH, G_B, { ease: 'in' }), mk(FBASH + 4, G_B), mk(FK - 5, G_S, { ease: 'smooth' }), mk(FK - 1, G_K, { ease: 'smooth' }), mk(FK + 5, G_K), mk(FK + 9, G_S, { ease: 'smooth' }), mk(FK + 60, alongM(G_S, LINE_B, -.1))],
    [mk(0, WB_B), mk(FBASH, WB_B), mk(FBASH + 8, WB_D, { ease: 'out' }), mk(FK + 60, WB_D)], B0);
  const sG = K.kitScript(guardB, B0, S.fall + 1, 7).key(0, bracedB).key(FBASH - 7, BG, 'smooth')
    .blow(KGB.blows.bash, FBASH, { from: BG, then: BG, hold: 4, frames: { settle: 5 } })
    .key(FK - 3, { ...BG, hips: [0, .02, .05], lean: .06, spine: .02 }, 'smooth', 'up onto his left foot')
    .keys(kickKeysB, FK).key(FK + 9, bracedB, 'smooth').key(FK + 60, bracedB);
  const sW = K.kitScript(walkB, B0, S.fall + 1, 8).key(0, liveWB).key(FBASH - 4, setWB, 'smooth').key(FBASH + 1, setWB)
    .key(FBASH + 3, KWB.takes.bash, 'out', 'bashed').key(FBASH + 8, addP(KWB.takes.bash, { lean: .1, headPitch: -.4 }), 'out').key(FK, addP(KWB.guard, { lean: -.06, hips: [0, -.03, 0] }), 'smooth').key(FK + 60, KWB.guard);
  return { G: sG.perf(mG), W: sW.perf(mW), G_B, stands: standsOf({ bash: st }) };
});
const kickedB = SF.throwDown(walkB, { kind: 'kick', on: 'body', weight: 3 }, { at: T_KICK, from: [WB_D.x, WB_D.z], dir: LINE_B, dist: 2.6, apex: .4, slide: .5, ground: GYW, yaw: SF.facing(-LINE_B[0], -LINE_B[1]), from0: stB.W(T_KICK) });
const flungB = (() => { const p = SF.grip(walkB, { ...KWB.guard, armL: [.25, -1.4], elbowL: .08 }, { side: 'L', blade: 'arm' }); return { armL: p.armL, elbowL: p.elbowL, wristL: p.wristL ?? [0, 0, 0] }; })();
const mix3 = (a, b, k) => (a ?? [0, 0, 0]).map((x, i) => lerp(x ?? 0, b[i] ?? 0, k));
const armOutB = (p, k) => (k <= 0 ? p : { ...p, armL: mix3(p.armL, flungB.armL, k).slice(0, 2), elbowL: lerp(p.elbowL ?? 0, flungB.elbowL, k), wristL: mix3(p.wristL, flungB.wristL, k) });
// (round 09, B-56 note 3: "Half of the falling end-walker's body is in grass, not water": in the water his flung arms come down along his sides (his
// left with the sword reached 2.9 m to the far bank, his right fist stood out of the water), from 0.1 s before he goes in, over 0.5 s)
let ENTER_T = Infinity; const SIDES = { armL: [0, 0], armR: [0, 0], elbowL: .1, elbowR: .1 };
const sank = (p, t) => { const k = sm01((t - ENTER_T + .1) / .5); return k <= 0 ? p : A.blendPose(p, { ...p, ...SIDES }, k); };
const walkBAt = t => (t <= T_KICK ? stB.W(t) : sank(armOutB(kickedB(t), sm01((t - T_KICK) / (4 * FD))), t));
const duelB = { spec: { q: guardB, r: walkB }, stands: stB.stands,
  pose(t) { fplay(guardB, stB.G(t), t); const p = walkBAt(t); fplay(walkB, p, t, p.lie ? { lie: p.lie } : undefined); walkB.userData.airborne = !!p.airborne; } };
const K0 = WB_D, EDGE_Z = W(0, 79.25)[1], MOAT_Z = W(0, 81.5)[1], FALL_TF = Math.sqrt(2 * (GYW + .3 - WATER) / 9.8);
kickOver = { fig: walkB, edge: null,
  at(w, t, k) { // the kick's own throw, on its line out through the gap; past the wall's face, gravity, on that same line
    if (this.edge === null || t < this.edge.t) return { w, k: { y: GYW, ...k } };
    // (round 09, B-56 note 3: he drifted on at 1.6 m/s after he went in, through the far bank, and lay across the moat, half of him on the grass.
    // The moat is water from z 80 to 83 (the probe: x -18 to -11), 1.9 m deep. Now he goes out at the speed that brings him over its middle,
    // turns in the air to lie along it, stops there and sinks under the surface)
    const e = this.edge, u = t - e.t, uf = Math.min(u, FALL_TF), after = Math.max(0, u - FALL_TF), vz = (MOAT_Z - .3 - e.z) / FALL_TF;
    const yFall = GYW + (k.y !== undefined ? k.y - GYW : 0) - 4.9 * uf * uf, y = u < FALL_TF ? yFall : yFall + (WATER - 1.35 - yFall) * sm01(after / .7);
    return { w: { ...w, x: e.x, z: e.z + vz * uf + .3 * (1 - Math.exp(-after / .35)), yaw: (w.yaw ?? 0) + PI / 2 * sm01(u / FALL_TF) }, k: { ...k, y } };
  } };
{ let prev = null; for (let t = T_KICK; t < T_KICK + 1.4 && !kickOver.edge; t += 1 / 120) { duelB.pose(t); const p = walkB.position.clone();
  if (p.z >= EDGE_Z - 1e-3) { const v = prev ? p.clone().sub(prev).multiplyScalar(120) : V(0, 0, 1.4); kickOver.edge = { t, x: p.x, z: p.z, vx: 0, vz: clamp(v.z, .8, 1.6) }; } prev = p; } } // (the drift held to 1.6 m/s: he lands in the moat, z 80-82)

// ---- duel C: the End-Walker's level cut at a guard's head, which he ducks; his backhand across the guard's chest as he comes up: the guard goes
// down where he stands (sword-fight act V's two cuts and its fall, the roles as the story has them: "a guard is cut down and lies still where he fell")
const KWC = SF.swordKit(walkC, { hand: 'R' }), KGC = SF.swordKit(guardC, { hand: 'L' }), HGC = heightOf(guardC), HWC = heightOf(walkC);
const LINE_C = unitW([16, 77.0], [15, 77.0]), GC = markW(15.0, 77.0), LC = { ground: GYW, show: placeD, line: LINE_C }; // (from the End-Walker, east, to the guard)
const liveGC = A.idle(17, { base: KGC.low, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: KGC.hand });
const liveWC = A.idle(19, { base: KWC.low, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: KWC.hand });
const duckC = A.dodge(guardC, { kind: 'duck', base: KGC.guard, then: false });
const CUT_C = { head: KWC.cut('level', { tall: .86 * HGC / HWC }) };
{ placeD(guardC, KGC.guard, { ...GC, yaw: SF.facing(-LINE_C[0], -LINE_C[1]) }); guardC.updateMatrixWorld(true); const y = guardC.chest.localToWorld(V(0, .38, 0)).y - GYW;
  CUT_C.chest = KWC.cut('backhand', { tall: +(y / HWC).toFixed(2) }); } // (the backhand made at his chest's height as he stands in his guard)
const carriedC = addP(KWC.guard, { lean: .2, hips: [0, .05, .05] });
const stC = K.kitSettle(prev => {
  const pG = (f, p) => (prev ? prev.G(fc(f)) : p), pW = (f, p) => (prev ? prev.W(fc(f)) : p), mk = K.kitMark;
  const stH = SF.standCut(walkC, CUT_C.head, guardC, { on: 'body', parts: ['head'], taking: KGC.guard, mark: GC, at: fc(FH), ...LC });
  const stX = SF.standCut(walkC, CUT_C.chest, guardC, { on: 'body', pose: pW(FCUT, CUT_C.chest.hit), taking: pG(FCUT, KGC.guard), mark: GC, at: fc(FCUT), ...LC });
  const W_H = stH.attacker, W_X = stX.attacker, W_0 = alongM(W_H, LINE_C, -.5);
  const [mG, mW] = K.kitMarks([mk(0, GC), mk(FH, TT(GC, stH)), mk(FCUT, TT(GC, stX)), mk(FCUT + 40, GC)],
    [mk(0, W_0), mk(FH - 9, W_0), ...K.kitInAt(FH, W_H), ...K.kitInAt(FCUT, W_X), mk(FCUT + 40, W_X)], C0);
  const sG = K.kitScript(guardC, C0, S.bash + .2, 9).key(0, liveGC).key(FH + duckC.start, KGC.guard, 'smooth').keys(duckC.keys.slice(1), FH)
    .key(FCUT - 2, KGC.guard, 'smooth', 'up from the duck').key(FCUT, KGC.guard).key(FCUT + 40, KGC.guard);
  const sW = K.kitScript(walkC, C0, S.bash + .2, 10).key(0, liveWC)
    .cut(CUT_C.head, FH, { from: liveWC, then: CUT_C.head.through, hold: 2, settle: 0, wind: 4 })
    .cut(CUT_C.chest, FCUT, { from: CUT_C.head.through, then: carriedC, hold: 2, settle: 7, wind: 2 })
    .key(FCUT + 27, KWC.guard, 'smooth').key(FCUT + 40, KWC.guard);
  return { G: sG.perf(mG), W: sW.perf(mW), mG, stands: standsOf({ head: stH, chest: stX }) };
});
const FALL_C = (([x, z]) => { const n = Math.hypot(x, z); return [x / n, z / n]; })([LINE_C[0], LINE_C[1] - .2]); // (back, away from him, a little toward the lens)
const fallC = SF.goDown(guardC, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'back', at: T_CUT, from: stC.G(T_CUT), mark: stC.mG(T_CUT), dir: FALL_C, ground: GYW });
const guardCAt = t => (t <= T_CUT ? stC.G(t) : fallC(t));
const duelC = { spec: { q: walkC, r: guardC }, stands: stC.stands,
  pose(t) { fplay(walkC, stC.W(t), t); const p = guardCAt(t); fplay(guardC, p, t, p.lie ? { lie: p.lie } : undefined); guardC.userData.airborne = false; } };

// (round 06, B-48: "use shaking camera view in the camera shot skill during intense battling". The camera-shots skill's impactCam (CAMERA_SHOTS.md
// section 4, as its test's IMPACTS): a kick along the blow on the impact frame, a damped rebound, the punch-in and the hit-stop by the blow's tier
// (fightTier: no stop on a board), scaled for distance. Heavy for the heavy blows (the cut on the shield, the kick), lighter for the bash, the arrows
// into a body, the body into the moat and the ram's wheels; no quiet shot shakes. Round 07: on the blows as the kit stands them)
const chestAt = (duel, f, t) => { duel.pose(t); f.updateMatrixWorld(true); return f.chest.localToWorld(V(0, .25, 0)).toArray(); };
const DUEL_IMPACTS = [
  { t: E.BLOCK, weight: 3, res: 'block', on: 'board', at: chestAt(duelA, guardA, E.BLOCK), dir: [LINE_A[0], -.3, LINE_A[1]], by: 'walkA', to: 'guardA' },
  { t: T_BASH, weight: 2, res: 'hit', at: chestAt(duelB, walkB, T_BASH), dir: [LINE_B[0], -.3, LINE_B[1]], by: 'guardB', to: 'walkB' },
  { t: T_KICK, weight: 3, res: 'hit', at: chestAt(duelB, walkB, T_KICK), dir: [LINE_B[0], -.3, LINE_B[1]], by: 'guardB', to: 'walkB' },
  // (round 08, B-52, the critic's F4: the cut that kills is the finisher: CAMERA_SHOTS S17, slow motion from the frame after it, never a stop)
  { t: T_CUT, weight: 3, res: 'hit', finisher: true, at: chestAt(duelC, guardC, T_CUT), dir: [LINE_C[0], -.2, LINE_C[1]], by: 'walkC', to: 'guardC' }];
const warpC = finisherSlowMo([DUEL_IMPACTS[3]]); // (duel C's own clock: 15 film frames at 1/5 from the frame after the cut, back to full speed in 3)
const warpB = hitStop([DUEL_IMPACTS[1]], { tier: fightTier }); // (the bash's stop on the bodies; the kick's only on the lens: the guard's lunge after it
// came 0.1 s after the stop and any catch-up made it a jump, check-film-motion)
const SPLASH_T = kickOver.edge ? kickOver.edge.t + Math.sqrt(2 * (GYW + .3 - WATER) / 9.8) : T_KICK + 1.4;
ENTER_T = SPLASH_T;
// (round 09, B-56 note 4: "There is water splash in the game. Why not use that?": the game's WaterSplashes (src/waterSplashes.js: its droplets in one
// instanced draw, its ripple rings), the entries found by the game's waterEntry on his own path: his hips, his head and his feet, each where it
// crosses the surface. The Theater seeks: the splash is played again from the first entry to the frame's time, in 1/60 s steps, its randomness seeded)
// (B-63, 2026-12-09: the same, made shared for every clip's splash: K.waterEntries and K.gameSplashes in common.js)
const SPLASH_KIT = K.gameSplashes(stage, K.waterEntries(stage.world, { from: SPLASH_T - .4, to: SPLASH_T + .6, body: walkB, parts: ['hips', 'head', 'shinL'],
  pose: t => { duelB.pose(t); walkB.updateMatrixWorld(true); } }));
const SPLASHES = SPLASH_KIT.entries, gameSplash = SPLASH_KIT.splashes;
const SPLASH_AT = (SPLASHES[0]?.at ?? V(...at(-13.5, 3.89, 81.5))).toArray(); // (the first part of him into the water: the impact on the fall shot)
const splashAt = (t, shown) => SPLASH_KIT.at(t, shown);
// the guard's sword let go 4 frames after the cut (swordFightFilm.js dropped(): a twin of it on cineActing.dropPath from the frame he lets go)
const twin = new T.Group(); scene.add(twin); twin.visible = false;
await createMinecraftSword(twin, 'iron_sword', { length: .98, depth: .06, ...STEEL }).then(w => A.gripAtGuard?.(w));
const DROP_C = T_CUT + 4 * FD;
let dropPath = null;
// the blade's smear (sword-fight's own, cineSwordFight createSweep; swordFightFilm.js smears()): the surface the End-Walker's edge swept over the last
// two frames, on each of his cuts from 3.5 frames before it to 4.5 after (1.5 on the board), drawn on the duel's own clock (duel C's slow motion too)
const sweepW = { A: SF.createSweep(scene, { color: 0xe4dcff }), C: SF.createSweep(scene, { color: 0xe4dcff }) };
const SWEEPS = [{ duel: 'A', fig: walkA, at: fa(FC), board: true }, { duel: 'A', fig: walkA, at: fa(FL) }, { duel: 'C', fig: walkC, at: fc(FH) }, { duel: 'C', fig: walkC, at: T_CUT }];
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(V(0, len * .22, 0)), w.localToWorld(V(0, len, 0))]; };
function smear(which, s, poseAt) {
  const b = SWEEPS.find(b => b.duel === which && s > b.at - 3.5 * FD && s < b.at + (b.board ? 1.5 : 4.5) * FD);
  if (!b || !b.fig.props.weapon) { sweepW[which].hide(); return; }
  const samples = []; for (let i = 8; i >= 1; i--) { poseAt(s - i * FD / 4); b.fig.updateMatrixWorld(true); samples.push(edgeOf(b.fig)); }
  sweepW[which].show(samples);
}
{ duelC.pose(DROP_C); guardC.updateMatrixWorld(true); const w = guardC.props.weapon;
  dropPath = A.dropPath({ from: { pos: w.getWorldPosition(V(0, 0, 0)), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: DROP_C, ground: GYW, dir: FALL_C, frames: 8, far: .45 }); }
function fights(t, which) {
  for (const f of [guardA, guardB]) f.props.sword.visible = true;
  if (which.includes('A')) { smear('A', t, duelA.pose); duelA.pose(t); applyFaces(t, ['guardA']); }
  if (which.includes('B')) { duelB.pose(warpB(t)); walkB.visible = walkB.position.y > WATER - 2.4; applyFaces(t, ['guardB']); }
  if (which.includes('C')) { const s = warpC ? warpC(t) : t; smear('C', s, duelC.pose); duelC.pose(s); applyFaces(t, ['guardC']);
    const p = dropPath && s >= DROP_C ? dropPath(s) : null; twin.visible = !!p; guardC.props.weapon.visible = !p; if (p) { twin.position.copy(p.pos); twin.quaternion.copy(p.quat); } }
}

// ================================================================== VII.10: the gatehouse (body-acting's arm gestures: the hands on a point of the world, the point)
const IMP = { x: W(28.3, 77.5)[0], z: W(28.3, 77.5)[1] }, BRM = W(30.1, 77.15), TG = [W(31.55, 76.35), W(33.55, 76.75)];
const pE = G.perform(emperor), pB = G.perform(bram), pT = [G.perform(guardA), G.perform(guardB)], pP = G.perform(pell);
const holdOn = (side, pt, at0, n = 90) => ({ [side]: [{ f: 0, rest: true }, { f: 7, world: pt, ease: 'out' }, { f: n, world: pt }], marks: { on: 7 }, frames: n });
pE.add(S.emperor - .35, holdOn('L', P(27.85, 15.06, 78.12), 0)); pE.add(S.emperor - .3, holdOn('R', P(28.75, 15.06, 78.12), 0));
const BOWL = P(...BRAZIER).add(V(0, 1.2, 0));
// (round 08, the critic's F7, Gemini's G-08: Bram's sword arm straight at the brazier WITH his sword in it, the blade in line with the arm on the frame the
// fist stops (BODY_ACTING known limits 1: pointArm, give .2, as clip 12's emperor points); his sword was hidden so that no blade lay back along the
// arm. The beat after his walked turn to the brazier, held through the shot)
let bramArm = null;
function bramArmAt(t) {
  if (!bramArm) {
    const yaw = -PI / 2; act(bram, { x: BRM[0], z: BRM[1], yaw, phase: 0, stride: 0 }, E.POINT + .7, { y: GYW }); bram.updateMatrixWorld(true);
    const d = BOWL.clone().sub(bram.armR.getWorldPosition(V(0, 0, 0))).normalize(), toward = [d.x * Math.cos(yaw) - d.z * Math.sin(yaw), d.y, -d.x * Math.sin(yaw) - d.z * Math.cos(yaw)];
    const BASE = { lean: .05, headPitch: .04 }, POINTED = A.pointArm(bram, BASE, toward, { side: 'R' });
    bramArm = A.act(bram, { base: BASE, beats: [{ at: E.POINT + .7, wind: { ...BASE, lean: .02 }, hit: POINTED, hold: 75, then: BASE, give: .2 }] });
  }
  return bramArm(t);
}
// (round 08, F8, G-08: "arrows hiss past": three fire arrows across the picture behind the emperor, on the hiss, from the plain into the city)
for (let n = 0; n < 3; n++) { const t0 = S.emperor + .12 + .45 * n, y = WALK + 2.7 + .5 * n, z = 74.6 - .7 * n;
  arrowOf({ from: P(17 - 2 * n, y, z + 3), to: P(46, WALK - 3, 62 - 3 * n), release: SC(t0), speed: 24, arc: 'low', flame: .26 }); }
TG.forEach(([x, z], i) => { const toward = V(x, GYW + 1.15, z).sub(BOWL).setY(0).normalize(), hand = BOWL.clone().addScaledVector(toward, .48).setY(GYW + 1.12); pT[i].add(E.ROAR - .75 + .12 * i, holdOn('R', hand, 0, 60)); });
const bramTurn = route([[S.emperor - 1, ...BRM, { yaw: PI }], [E.POINT - .1, ...BRM, { yaw: PI }], [E.POINT + .5, ...BRM, { yaw: -PI / 2 }], [END, ...BRM, { yaw: -PI / 2 }]], { leg: bram, turnTime: .5 });
function gesture(f, P_, w, t, keys) { const r = A.resolve(f, { ...w, y: w.y ?? GYW }, keys); act(f, r, t, P_.pose(t, r, r.q)); }
function gate(t) {
  gesture(emperor, pE, { x: IMP.x, z: IMP.z, yaw: PI }, t, { lean: .16, headPitch: .12, tilt: .04 });
  for (const k of ['sword', 'weapon']) if (bram.props?.[k]) bram.props[k].visible = true;
  { const b = bramTurn(t), r = A.resolve(bram, { x: b.x, z: b.z, yaw: b.yaw, phase: b.phase, stride: b.stride, y: GYW }, bramArmAt(t)); act(bram, r, t, r.q); }
  TG.forEach(([x, z], i) => { const g = [guardA, guardB][i]; g.props.sword.visible = false; torches[i].visible = true;
    const yaw = Math.atan2(-(BOWL.x - x), -(BOWL.z - z)); gesture(g, pT[i], { x, z, yaw }, t, { lean: .05 }); });
}

// ================================================================== VII.11: the summit (Pell turns, walked, and puts his torch to the basin)
const PELL = W(-80.3, -81.5), CITY = Math.atan2(-(at(29.5, 0, 77)[0] - PELL[0]), -(at(29.5, 0, 77)[2] - PELL[1]));
const pellTurn = route([[S.summit - 1, ...PELL, { yaw: CITY }], [S.summit + .55, ...PELL, { yaw: CITY }], [S.light + .1, ...PELL, { yaw: PI / 2 }], [E.BEACON + .1, ...PELL, { yaw: PI / 2 }], [E.BEACON + .6, ...PELL, { yaw: CITY }], [END, ...PELL, { yaw: CITY }]], { leg: pell, turnTime: .5 });
// (round 08, F9, G-02: once the beacon has caught he turns back to the city, walked, and says his line to it, his face to the lens and the pillar behind him;
// he stands 0.15 m further from the basin and leans to it 0.2, not 0.3: his arm went into the beacon's glass) // (no step in: 0.35 m slid in the check; he leans to the basin from where he stands)
const BASIN_HAND = P(BASIN[0] + .35, BASIN[1] + .5, BASIN[2] - .2); // (at the shoulder's height, in line with it: the forearm level and the torch upright over the basin)
// (no reach by IK: it turned the torch head down. Pell keeps the cast's carry, the torch upright in his fist, and leans the flame to the basin's rim)
function summitScene(t) {
  if (pell.props.torch) pell.props.torch.visible = true;
  const w = pellTurn(t); gesture(pell, pP, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: GYS }, t, { headPitch: t < S.light ? -.18 : t > E.BEACON + .1 ? -.04 : -.05 + .2 * clamp((t - S.light - .35) / .35), lean: .2 * clamp((t - S.light - .35) / .35) * (1 - clamp((t - E.BEACON - .05) / .35)) });
  applyFaces(t, ['pell']);
}

// ================================================================== faces (facial-acting: the boy's white, fierce face; the cheer; the cry; Pell)
const actors = { boy, sergeant, emperor, bram, pell, rank0: rank[0], rank1: rank[1], rank2: rank[2], rank3: rank[3], rank4: rank[4], guardA, guardB, guardC };
// (round 08, B-52, the critic's F4: each fighter's face through his fight, as the sword-fight test scripts its two: effort on the blow he takes, fear as the
// cut comes, fury after, a shout on the bash and the kick, pain on the cut that kills him, held. The blink (F5): each archer starts and looks at the
// End-Walker that is suddenly there, each his own way and moment)
const FIGHT_BEATS = [
  { who: 'guardA', t: S.block, emotion: 'fury', amount: .55 }, { who: 'guardA', t: E.BLOCK - .04, emotion: 'pain', amount: .7, blink: false },
  { who: 'guardA', t: fa(FL) - .35, emotion: 'fear', amount: .85, blink: false }, { who: 'guardA', t: fa(FL) + .2, emotion: 'fury', amount: .8, blink: false },
  { who: 'guardB', t: S.bash, emotion: 'fury', amount: .7 }, { who: 'guardB', t: T_BASH - .12, emotion: 'shout', amount: .95, blink: false },
  { who: 'guardB', t: T_KICK - .1, emotion: 'shout', amount: .9, blink: false }, { who: 'guardB', t: T_KICK + .45, emotion: 'fury', amount: .6 },
  { who: 'guardC', t: S.face5, emotion: 'fear', amount: .7, snap: true }, { who: 'guardC', t: fc(FH) - .2, emotion: 'alarm', amount: .9, blink: false },
  { who: 'guardC', t: fc(FH) + .2, emotion: 'fury', amount: .75, blink: false }, { who: 'guardC', t: T_CUT, emotion: 'pain', amount: 1, look: null, blink: false },
  ...[['rank0', 'alarm', .15, 0], ['rank1', 'fear', .28, 1], ['rank2', 'surprise', .1, 0], ['rank3', 'alarm', .4, 1], ['rank4', 'fear', .22, 0], ['boy', 'fear', .32, 1]]
    .map(([who, emotion, d, k]) => ({ who, t: E.BLINK + .12 + d, emotion, amount: .9, look: BLINKS[k].at, blink: false })),
];
const SGT_LINES = LINES.filter(l => /^c15r4/.test(l.id)).map(l => ({ ...l, face: 'sergeant', emotion: 'shout', amount: .95 }));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { boy: 'fear', sergeant: 'resolve', emperor: 'alarm', bram: 'neutral', pell: 'grief', rank0: 'resolve', rank1: 'resolve', rank2: 'resolve', rank3: 'resolve', rank4: 'resolve', guardA: 'resolve', guardB: 'resolve', guardC: 'resolve' },
  beats: [
    { who: 'boy', t: E.DRAW_ORDER + .2, emotion: 'fury', amount: .75 }, { who: 'boy', t: TM.hit + .4, emotion: 'surprise', amount: .6 },
    { who: 'boy', t: S.cheer + .5, emotion: 'fear', amount: .55 }, { who: 'boy', t: S.cheer + 1.3, emotion: 'joy', amount: .35 },
    ...[0, 1, 2, 3, 4].map(i => ({ who: 'rank' + i, t: E.CHEER + .08 * i, emotion: 'shout', amount: .9 })), ...[0, 1, 2, 3, 4].map(i => ({ who: 'rank' + i, t: E.CHEER + 1.4 + .1 * i, emotion: 'fury', amount: .6 })),
    { who: 'sergeant', t: E.BLINK, emotion: 'alarm', amount: .9 },
    // (round 08, F8: panic: the lids wide, the mouth open (alarm, a jolt), not fear's lowered lids)
    { who: 'emperor', t: S.emperor + .05, emotion: 'alarm', amount: 1, blink: false }, { who: 'bram', t: S.emperor + .2, emotion: 'fury', amount: .45 }, { who: 'bram', t: E.POINT + .5, emotion: 'shout', amount: .8 },
    { who: 'guardA', t: E.ROAR - .6, emotion: 'resolve', amount: .7 }, { who: 'guardB', t: E.ROAR - .5, emotion: 'resolve', amount: .7 },
    ...FIGHT_BEATS,
    { who: 'pell', t: S.summit + .3, emotion: 'fear', amount: .6 }, { who: 'pell', t: E.PELL - .3, emotion: 'grief', amount: .75 },
  ],
  lines: [...LINES.filter(l => l.face).map(l => ({ ...l, emotion: l.face === 'emperor' ? 'alarm' : 'grief', amount: .9, after: l.face === 'emperor' ? 'alarm' : 'grief' })), ...SGT_LINES],
});
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .2 }); }
function applyFacesStill(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: 0 }); } // (Bram: G-08, his head rolled 25 degrees with the face's nod as he pointed)

// ================================================================== the scenes, shot by shot (each shot poses what it shows)
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const GROUPS = {
  bells: ['horde', 'ram'], horde: ['horde', 'ram'], ram: ['horde', 'ram'], walls: ['walls', 'horde'], nock: ['walls'],
  boy: ['walls', 'horde', 'leader'], draw: ['walls', 'horde', 'leader'], loose: ['walls', 'horde', 'leader'], hit: ['horde', 'leader', 'walls'],
  rain: ['horde', 'leader', 'walls'], cheer: ['walls', 'horde', 'leader'], volleys: ['walls', 'horde', 'leader'],
  cultists: ['cult', 'horde', 'ram'], roofs: ['walls'], skyFire: ['horde', 'ram', 'cult', 'leader'],
  blink: ['walls', 'blink'], block: ['A'], lean: ['A'], shot2: ['walls', 'walkS'], face5: ['C'], cut5: ['C'], bash: ['B'], kick: ['B'], fall: ['B'],
  emperor: ['gate'], signal: ['gate'],
};
function citadel(t) {
  const name = shotAt(t).name, g = GROUPS[name] ?? [], s = clock(t), has = k => g.includes(k);
  for (const tch of torches) tch.visible = false;
  sets.roofs(t, roofStrikes); sets.siteFires(t, SITE_STRIKES);
  if (has('horde')) { EW.draw(hordeItems(s, LENS_AT[name]?.(t), LENS_CLEAR[name])); CU.draw(cultItems(s)); } else { EW.hide(); CU.hide(); }
  if (has('ram')) ramScene(t); else sets.hideRam();
  if (has('leader')) { leaderAt(s, t); leapers(s, t); }
  // (round 08, G-03: the End-Walkers of the blink are posed before the walls: the arrow stuck in one is shown only while he is, and he was hidden still)
  if (name === 'blink' || name === 'shot2') { for (const B_ of BLINKS) { if (t >= B_.t0 + .12) { if (B_.f === walkS) walkSAt(s, t); else act(B_.f, { x: B_.at.x, z: B_.at.z, yaw: PI * .8, phase: 0, stride: 0 }, t, { y: GYW, ...A.posesFor(B_.f).ready, lean: .1 }); } } }
  if (has('walls')) { walls(t); applyFaces(t, ['boy', 'sergeant', 'rank0', 'rank1', 'rank2', 'rank3', 'rank4']); }
  else { SEQ.arrow.visible = false; boyNock.hideArrows(); rankShots.forEach(q => q.arrowsAt(s)); if (has('leader')) SEQ.directAt(Math.max(t, TM.at)); } // (the boy's arrow stays in the one it struck)
  if (has('cult')) fireArchersAt(s, t); else fireShots.forEach((q, i) => { q.arrowsAt(s); flames[i].fl.visible = q.list[0].mesh.visible; });
  blinkFx(name === 'blink' ? BLINKS.map(b => ({ at: b.at, t0: b.t0 })) : [], t);
  if (has('A')) fights(t, 'A'); if (has('B')) fights(t, 'B'); if (has('C')) fights(t, 'C'); if (!has('C')) twin.visible = false;
  if (!has('A')) sweepW.A.hide(); if (!has('C')) sweepW.C.hide();
  splashAt(t, name === 'fall'); // (round 09: the game's splash; B-63: the water's waves on the film's clock are common.js buildWorld's, for every clip)
  if (has('gate')) { gate(t); applyFaces(t, ['emperor', 'guardA', 'guardB']); applyFacesStill(t, ['bram']); }
  looseArrows(s, t); stuckArrows(s, has('horde'));
}

// ================================================================== the lenses: the tests' own where a test made the moment; the rest framed as clip 14 frames
const views = { // local [pos, look, fov] at the start and the end of the shot
  bells: [[4, 24.5, 64], [6, 8, 112], 56, [4.5, 23.8, 65.2], [6.5, 8, 112], 53],
  horde: [[6, PLAIN + .9, 99], [9, PLAIN + 2.4, 128], 50, [6.4, PLAIN + .9, 98.6], [9.5, PLAIN + 2.2, 126], 48],
  ram: [[31.8, PLAIN + 2.3, 124.2], [29.3, PLAIN + 1.4, 115.6], 46, [31.6, PLAIN + 2.25, 123.4], [29.3, PLAIN + 1.4, 114.6], 44], // (behind the pushers, over their backs: their arms on the ram)
  walls: [[3, WALK + 3.3, 72.2], [-3.5, WALK + 1.0, 77.1], 52, [2.4, WALK + 3.1, 72.6], [-4.5, WALK + 1.0, 77.1], 50],
  nock: [[-4.6, WALK + 1.8, 74.2], [-6.0, WALK + 1.15, 77.3], 46, [-4.8, WALK + 1.75, 74.4], [-6.0, WALK + 1.15, 77.3], 44],
  boy: [[-12.9, WALK + 1.8, 76.2], [-10.5, WALK + 1.6, 77.35], 40, [-12.8, WALK + 1.78, 76.25], [-10.5, WALK + 1.6, 77.35], 38],
  rain: [[-27.0, PLAIN + 1.1, 92.0], [-19.8, PLAIN + 2.3, 87.6], 44, [-26.7, PLAIN + 1.1, 91.7], [-19.8, PLAIN + 2.3, 87.4], 42], // (tipped up: the archers on the wall whole in the top of the frame)
  cheer: [[-13.0, WALK + 1.65, 76.7], [-8.0, WALK + 1.42, 77.35], 44, [-12.9, WALK + 1.62, 76.75], [-7.8, WALK + 1.42, 77.35], 42],
  volleys: [[0.5, PLAIN + 1.6, 92.5], [-3.5, WALK + 1.6, 78.0], 48, [0.4, PLAIN + 1.5, 92.0], [-3.5, WALK + 1.6, 78.0], 46], // (east of the tree at x -11..-9: no leaves near the lens)
  cultists: [[-3.5, PLAIN + 1.4, 106.5], [8, PLAIN + 2.3, 101.5], 44, [-3.2, PLAIN + 1.45, 106.3], [8, PLAIN + 2.6, 101.2], 42],
  roofs: [[9, 19.5, 73.5], [9, 16.4, 63.2], 54, [9, 19.3, 72.9], [9, 16.6, 63.2], 52], // (from over the walk's city side: the south slopes the arrows stand in and burn on)
  skyFire: [[10, PLAIN + 6.5, 128], [10, 15, 70], 46, [10, PLAIN + 6.2, 126.5], [10, 15.4, 70], 44],
  blink: [[2.3, WALK + 3.0, 69.5], [2.3, WALK + 1.3, 77.0], 54, [2.4, WALK + 2.9, 69.8], [2.3, WALK + 1.3, 77.0], 52], // (round 06: 0.8 m east, the further blink in it) // (both blinks: x -3.5 among the archers, x 6.5 along the walk)
  shot2: [[3.6, WALK + 1.9, 69.6], [3.6, WALK + 1.4, 77.1], 46, [3.6, WALK + 1.85, 69.9], [3.6, WALK + 1.4, 77.1], 45], // (side on, from the city side: the archer at x -0.5, the End-Walker at 6.5, the arrow across the gap)
  fall: [[-21.0, PLAIN + 3.5, 86.0], [-14.5, 10.2, 79.5], 60, [-20.8, PLAIN + 3.4, 85.8], [-14.5, 8.0, 80.6], 60], // (low from the south-west: the battlements against the sky, the body out through the gap and down on the kick's line)
  emperor: [[27.4, WALK + 1.45, 81.4], [28.6, WALK + 1.75, 77.6], 36, [27.5, WALK + 1.45, 81.2], [28.6, WALK + 1.75, 77.6], 34],
  signal: [[28.4, WALK + 1.95, 73.6], [31.4, WALK + 1.45, 76.7], 50, [28.6, WALK + 1.95, 73.8], [31.6, WALK + 1.45, 76.7], 48], // (north of Bram: his sword arm out to the brazier, the torches beyond)
  summit: [[-84.17, 47.4, -84.4], [29.5, 15.5, 77], 24, [-84.1, 47.4, -84.3], [29.5, 15.5, 77], 22], // (4.8 m behind Pell and 1.4 m aside, over the platform at floor 44: his shoulder and the city far below)
  light: [[-83.7, 46.7, -80.5], [-80.6, 46.3, -81.4], 42, [-83.6, 46.65, -80.55], [-80.6, 46.3, -81.4], 40],
  pillar: [[-70.0, 47.8, -72.6], [-81.2, 48.6, -81.4], 50, [-70.6, 48.0, -73.1], [-81.3, 53.0, -81.5], 52],
};
// VII.8, the second volley: CAMERA_SHOTS S21 "follow what flies", as army-rush-battle's S6 plays it (armyRushBattleMoves.js 268-284; its frames
// t012000-t013967): the lens 2.4 m behind one lobbed arrow and 0.8 m to its right, from over the archer's shoulder; in its last half second it comes down
// 5.2-4.8 m short of where it strikes, at a man's height on his face side, and the arrow goes in at the feet of the man it kills; he goes down where he runs
let FOLLOW = null;
function followCam(t) {
  if (!FOLLOW) { const fl = (rankShots[4].parts?.[0] ?? rankShots[4]).list[1].flight, a = fl.from, b = fl.to, hx = b.x - a.x, hz = b.z - a.z, hn = Math.hypot(hx, hz) || 1; FOLLOW = { fl, u: [hx / hn, hz / hn], Lp: [b.x, b.z], gy: GYP }; }
  const { fl, u, Lp, gy } = FOLLOW, r = [-u[1], u[0]], s = SC(t), e = fl.at(clamp(s, fl.release, fl.hit - 1 / 30), FPS);
  const fpos = e.pos.clone().addScaledVector(e.dir, -2.4).add(V(r[0] * .8, .35, r[1] * .8)), flook = e.pos.clone().addScaledVector(e.dir, 8);
  const k = Math.max(0, s - (fl.hit - .5)), lpos = V(Lp[0] - u[0] * (5.2 - .3 * k), gy + 1.2, Lp[1] - u[1] * (5.2 - .3 * k)), llook = V(Lp[0] + u[0] * 1.5, gy + 1.7, Lp[1] + u[1] * 1.5);
  const m = ease(fl.hit - .55, fl.hit - .12, s), pos = fpos.lerp(lpos, m), look = flook.lerp(llook, m);
  return Camera.deepLens({ pos, look, fov: 50 - 6 * m }, pos.distanceTo(look), 8);
}
// (B-45, note 3, round 05b: "the two bodies overlapped"; the user judges the screen. The fights are filmed as sword-fight's own test frames are
// (outputs/references/skill-tests/SWORD_FIGHT/beat-10.30-14.60.jpg: 11.467 and 11.867 the cut on the board, 13.433 the bash, 13.833 the kick):
// side-on to the pair's line, from its open side (over the city, or along the walk), a medium lens on both whole bodies: frameFor on the two
// figures, with every frame of the shot inside it (also). Set once, with a slow push of 4%. debug.screenGaps measures the gap between the two
// torsos on the screen, every frame of each shot.)
const INNER = [0, -1], EAST = [1, 0], WHICH = new Map([[duelA, 'A'], [duelB, 'B'], [duelC, 'C']]);
function sideLens(duel, from, to, open, { size = .62, height = 'waist', fov = 40, push = .04, toward = null } = {}) { // (toward: [dx, dz, share], the lens turned a little that way)
  const { q, r } = duel.spec, also = [], box = new T.Box3(); let ux = 0, uz = 0;
  const put = t => { duel.pose(t); q.updateMatrixWorld(true); r.updateMatrixWorld(true); };
  for (let t = from; t <= to + 1e-6; t += 1 / 15) { put(t); ux += r.position.x - q.position.x; uz += r.position.z - q.position.z;
    for (const f of [q, r]) { box.setFromPoints(subjectPoints(f).whole); for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) also.push(V(x, y, z)); } }
  const n = Math.hypot(ux, uz) || 1, side = [-uz / n, ux / n], sg = Math.sign(side[0] * open[0] + side[1] * open[1]) || 1, P = [side[0] * sg + (toward ? toward[0] * toward[2] : 0), side[1] * sg + (toward ? toward[1] * toward[2] : 0)];
  put((from + to) / 2);
  const c = frameFor([q, r], { facing: Math.atan2(-P[0], -P[1]), side: 'front', whole: true, also, size, height, fov });
  return (t, k = 0) => { const pos = c.pos.clone().lerp(c.look, push * k); return Camera.deepLens({ pos, look: c.look.clone(), fov: c.fov }, pos.distanceTo(c.look), 8); };
}
// ---- round 08 (B-53): the camera-shots skill on every close and medium shot (the critic's F1, Gemini's G-07 and G-10). The hand-typed f/8 lenses
// go: a close or medium shot is frameFor on what it shows (cineShots framedShot), with pushIn (0.08 a second on a face, 0.05 on a group) and the few
// it is about sharp, focused on their eyes (fewSharp, twoSharp), as cameraShotsFilm.js and clip 12's fix (B-36). The placed lenses are kept only
// for the wides, in which no one is to be read: bells (CROWD_SHOTS turningWide over the host), horde, rain, roofs, skyFire, summit (the big
// view's deep lens), and walls, blink and shot2, which keep their place with the few in them sharp. The duels: the blow on the board and the
// killing cut past the attacker's sword shoulder at the struck man's face (the test's onStruck; CAMERA_SHOTS S18), the lean from above, duel B
// square to its line at the chest's height (the critic's F11: the method changed after three lens moves), both sharp (twoSharp), a fight's whip
// between two fights (S16), the guard's face before the cut that kills him (S9)
const eyesOf = f => () => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .3, -.12)); };
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const headFacing = (pose, fig, t) => { pose(t); fig.updateMatrixWorld(true); const d = fig.head.getWorldDirection(V(0, 0, 0)); return Math.atan2(d.x, d.z); }; // (the way his face looks, for frameFor's facing)
const placed = name => { const i = SHOTS.findIndex(s => s.name === name), [pos, look, fov, endPos, endLook, endFov] = views[name], to = SHOTS[i + 1]?.at ?? END;
  return Camera.flight([{ t: SHOTS[i].at, pos: at(...pos), look: at(...look), fov }, { t: to, pos: at(...endPos), look: at(...endLook), fov: endFov }]); };
const framed = (pose, subject, keys, { rate = .08, from = keys[0].t, focus = null, behind = 4, min = 1.6 } = {}) => { // (min: one face's own depth kept sharp; f/0.22 softened the nose)
  const cam = pushIn(framedShot({ pose, subject, keys }), { from, rate });
  return (t, k) => { const c = cam(t, k); return focus ? Camera.fewSharp(c, focus.map(f => f()), { behind, min }) : c; };
};
/** The blow that decides, past the attacker's sword shoulder at the face of the man it is for (swordFightMoves.js onStruck): his size in the picture
 *  found by frameFor, the attacker's head, hips and sword hand inside it; a key before the blow and one on it; a push; both sharp. */
function onStruck(duel, struck, attacker, hand, times, { side, size = .72, height = 'chest', fov = 40, rate = .04, weapon = .4, clock = t => t } = {}) {
  const keys = times.map(t => ({ t, size, side, height, fov, weapon, also: [attacker.head, attacker.hips, attacker['hand' + hand]].filter(Boolean) }));
  return twoSharp(pushIn(framedShot({ pose: t => duel.pose(clock(t)), subject: struck, keys }), { from: times[0] - .1, rate }), eyesOf(struck), eyesOf(attacker));
}
// (round 09, B-56 note 2: "After 'loose' the camera shot didn't show the flying arrow but the back of the soldier and you can't see how the arrow
// flies". CAMERA_SHOTS S21 "follow what flies", as army-rush-battle's S6 plays it and this clip's volleys shot (followCam): the lens rides behind and
// above the boy's arrow from its release, in the release's slow motion, the horde ahead and under it; through the pull-out (the arrow 55-88 % of
// its way) it comes down short of the leading End-Walker on the face side of the line, at a man's height, and the arrow comes in past it to him;
// the cut to the hit is the kit's, 2 frames before it arrives. Straight above the arrow's line, not beside it: beside it, the lens went through the merlon by the crenel he looses through)
const looseCam = t => {
  const fl = SEQ.flight, s = clamp(clock(t), fl.release, fl.hit - 1 / 240), e = fl.at(s), k = (s - fl.release) / (fl.hit - fl.release);
  const d = e.dir, r = V(-d.z, 0, d.x).normalize(), u = V(fl.to.x - fl.from.x, 0, fl.to.z - fl.from.z).normalize(), L = fl.to;
  // (once the arrow is clear of the wall, 24-36 % of its way (from 12 % the lens went through the merlon), the lens comes in beside it, 1.4 m back and 0.9 m to its side, as the army-rush-battle
  // test's arrow fills a third of its picture in profile; above its line it was a small mark seen from on top)
  const b = ease(.24, .36, k), fpos = e.pos.clone().addScaledVector(d, -2.0 + .6 * b).addScaledVector(r, .9 * b).add(V(0, .9 - .6 * b, 0)), flook = e.pos.clone().addScaledVector(d, 8 - 5 * b);
  const lpos = V(L.x - u.x * 4.6 + r.x * .9, GYP + 1.4, L.z - u.z * 4.6 + r.z * .9), llook = V(L.x + u.x * .8, L.y - .1, L.z + u.z * .8);
  const m = ease(.55, .88, k), pos = fpos.lerp(lpos, m), look = flook.lerp(llook, m);
  return Camera.deepLens({ pos, look, fov: 50 - 8 * m, roll: 0 }, pos.distanceTo(look), 8);
};
const FALL_POS = V(...at(-21.0, PLAIN + 3.5, 86.0)), FALL_LOOK = V(...at(-14.5, 10.2, 79.5));
const fallCam = t => { // (G-09: the lens goes down with the body to the water and its splash; it held on the wall while he fell out of the picture)
  duelB.pose(warpB(t)); walkB.updateMatrixWorld(true); const p = walkB.position, k = clamp((t - S.fall) / .3);
  return deep({ pos: FALL_POS.clone(), look: FALL_LOOK.clone().lerp(V(p.x, clamp(p.y + 1, WATER + .8, WALK), p.z + .3), .25 + .7 * k), fov: 54, roll: 0 });
};
const ramCam = t => { const r = sets.ram(Math.min(t, S.walls)), [x, y, z] = at(r.x, PLAIN, r.z); // (G-12: low, ahead and to the side of the ram: its trunk, its head, its wheels and the men pushing it)
  return { pos: V(x + 4.4, y + 1.05, z - 7.2), look: V(x - .2, y + 1.45, z + 1.2), fov: 44, roll: 0 }; };
const bellsCam = turningWide({ at: 0, len: S.horde, centre: at(8, PLAIN, 112), az: [200, 181], r: [36, 32], h: [17, 14], fov: 46 }); // (F10: CROWD_SHOTS S4, the lens turning over the host as it comes)
const blinkCam = snapZoom(t => Camera.fewSharp(placed('blink')(t), [sergeant, rank[2], rank[3]].map(f => eyesOf(f)()), { behind: 4 }), { at: E.BLINK + .12, by: .12 }); // (F5: CAMERA_SHOTS S11 on the first blink)
const cams = {
  bells: t => deep(bellsCam(t)), horde: t => deep(placed('horde')(t)), ram: t => Camera.fewSharp(ramCam(t), pushers.slice(0, 3).map(f => eyesOf(f)()), { behind: 6 }),
  walls: t => Camera.fewSharp(placed('walls')(t), [rank[0], rank[1], rank[2]].map(f => eyesOf(f)()), { behind: 4 }),
  nock: framed(t => walls(t), [rank[1], rank[2], rank[3]], [{ t: S.nock + .6, side: -35, size: .85, height: 'chest' }], { rate: .05, from: S.nock, focus: [rank[1], rank[2], rank[3]].map(eyesOf) }),
  boy: framed(t => walls(t), boy, [S.boy + .15, S.boy + 1.0].map(t => ({ t, facing: headFacing(walls, boy, t), side: -20, size: 1.3, height: 'chest' })), { from: S.boy, focus: [eyesOf(boy)], behind: 3 }), // (his face: he stands side-on to the moat, his head turned to it; frameFor's front is his chest's)
  draw: SEQ.shots.find(s => s.id === 'draw').cam, loose: looseCam, hit: SEQ.shots.find(s => s.id === 'hit').cam,
  rain: t => deep(placed('rain')(t)),
  cheer: framed(t => walls(t), boy, [{ t: S.cheer + .5, side: -25, size: 1.25, height: 'chest' }], { from: S.cheer, focus: [eyesOf(boy)], behind: 3 }), // (FACIAL_ACTING S8's recruit: open fear, then relief)
  volleys: followCam,
  cultists: framed(t => fireArchersAt(clock(t), t), fireArchers[2], [{ t: S.cultists + .6, side: -40, size: .72, height: 'waist', tilt: 10, also: [fireArchers[1]] }], { rate: .05, from: S.cultists, focus: fireArchers.map(eyesOf) }), // (G-12: MAGIC_VFX S2, low and tilted, their masks. Round 08: at knee height a poppy 1 m from the lens was the red mass across the bottom of the shot, the scenery check)
  roofs: t => deep(placed('roofs')(t)), skyFire: t => deep(placed('skyFire')(t)),
  blink: blinkCam,
  block: fightWhip(onStruck(duelA, guardA, walkA, 'L', [S.block + .1, E.BLOCK], { side: 45 }), { at: S.block, pan: 40 }),
  lean: twoSharp(sideLens(duelA, S.lean, S.shot2, INNER, { height: 'over', size: .6 }), eyesOf(guardA), eyesOf(walkA)),
  shot2: t => Camera.fewSharp(placed('shot2')(t), [eyesOf(rank[4])(), eyesOf(walkS)()], { behind: 4 }),
  face5: framed(t => duelC.pose(t), guardC, [{ t: S.face5 + .25, side: -36, size: 1.5, height: 'eye' }], { from: S.face5, focus: [eyesOf(guardC)], behind: 3 }),
  cut5: onStruck(duelC, guardC, walkC, 'R', [S.cut5 + .1, T_CUT], { side: -50, clock: warpC ?? (t => t) }),
  bash: fightWhip(twoSharp(sideLens(duelB, S.bash, S.kick, EAST, { height: 1.6 }), eyesOf(guardB), eyesOf(walkB)), { at: S.bash, pan: 40 }),
  kick: twoSharp(sideLens(duelB, S.kick, S.fall, EAST, { height: 1.6 }), eyesOf(guardB), eyesOf(walkB)),
  fall: fallCam,
  emperor: framed(t => gate(t), emperor, [{ t: S.emperor + .3, side: 'front', size: 1.2, height: 'chest' }], { from: S.emperor, focus: [eyesOf(emperor)], behind: 3 }),
  signal: framed(t => gate(t), bram, [{ t: E.POINT + 1.0, side: 70, size: .6, height: 'chest', weapon: 1, also: [BOWL] }], { rate: .05, from: S.signal, focus: [eyesOf(bram)], behind: 4 }), // (from outside the parapet, under his eyes: the torch guards at the brazier beyond him, not in front of him)
  summit: t => deep(placed('summit')(t)),
  light: framed(t => summitScene(t), pell, [{ t: S.light + .5, side: -60, size: .95, height: 'chest', also: [V(...at(BASIN[0], BASIN[1] + .5, BASIN[2]))] }], { rate: .05, from: S.light, focus: [eyesOf(pell)], behind: 3 }),
  pillar: framed(t => summitScene(t), pell, [{ t: S.pillar + .3, side: -40, size: 1.3, height: 'chest' }], { from: S.pillar, focus: [eyesOf(pell)], behind: 2 }),
};
const LENS_AT = { horde: t => placed('horde')(t).pos, ram: t => ramCam(t).pos, cultists: t => cams.cultists(t).pos };
const LENS_CLEAR = { horde: 2.6, ram: 4, cultists: 7 }; // (metres: no copy of the horde nearer the lens; the cultists' shot is about the three, not the runners)
const shots = SHOTS.map(shot => ({ ...shot, cam: cams[shot.name] }));
const IMPACTS = [...DUEL_IMPACTS, ...(SEQ.impact ? [SEQ.impact] : []),
  (() => { walkSAt(H2); walkS.updateMatrixWorld(true); return { t: H2 + DELTA, weight: 2, res: 'hit', stop: 0, at: walkS.chest.localToWorld(V(0, .25, 0)).toArray(), dir: [-DIR[0], -.2, -DIR[1]], by: 'rank4', to: 'walkS' }; })(),
  { t: SPLASH_T, weight: 1, felt: true, at: SPLASH_AT, dir: [0, -1, 0] }]; // (round 08, m7: no shake on the ram's wheels)
const SHAKEN = new Set(['hit', 'block', 'shot2', 'cut5', 'bash', 'kick', 'fall']); // (round 08: cut5, the killing cut, B-52)
for (const sh of shots) if (SHAKEN.has(sh.name)) sh.cam = impactCam(sh.cam, IMPACTS, { tier: fightTier });
const SEQ_SMEAR = SEQ.shots.find(s => s.smear); if (SEQ_SMEAR) { const s = shots.find(x => x.name === SEQ_SMEAR.id); if (s) s.smear = SEQ_SMEAR.smear; }

// ---- the light (round 08, B-53, the critic's F6, Gemini's G-06 and G-14): cinematic-look's natural over the siege's own night (common.js siegeNight),
// its sources declared: the moon, the burning roofs that carry a real light, the signal brazier with the gate's torches, the Great Beacon; L3 backlitFire
// on the roofs and the sky on fire (the flames stand behind what the lens sees); each close shot's face exposed for itself
const FIRE_LOOK = new Set(['roofs', 'skyFire']);
// (round 08, measure-look --judge --night on the delivery's frames: roofs 0.10 and 45 % black, horde 0.15; the roofs' fire look is opened
// 1.9 times (1.45 gave 0.13), skyFire's 1.1 (it was 0.17 and 18 % black), the horde's night 1.12 times)
const FIRE_OPEN = { roofs: 1.9, skyFire: 1.1 }, LIFT = { horde: 1.12 };
const CLOSE = { boy, cheer: boy, draw: boy, face5: guardC, block: guardA, cut5: guardC, emperor, signal: bram, light: pell, pillar: pell };
const night = K.siegeNight(stage, { sources: [...sets.fireAt().map(p => ({ at: p, kind: 'fire', color: '#ff8a3c', intensity: 6 })), { at: at(BRAZIER[0], BRAZIER[1] + 1.2, BRAZIER[2]), kind: 'fire', color: '#ffa060', intensity: 2.5 }] });
const SUMMIT_SRC = [{ at: at(BASIN[0], BASIN[1] + .6, BASIN[2]), kind: 'fire', color: '#ffc070', intensity: 1.5 }];
const litShots = night.rig.shots(shots.map(sh => ({ ...sh, look: night.look({ subject: CLOSE[sh.name] ?? (t => sh.cam(t).look), close: !!CLOSE[sh.name], fire: FIRE_LOOK.has(sh.name), exposure: FIRE_OPEN[sh.name] ?? 1, sources: sh.scene === 'summit' ? SUMMIT_SRC : [] }) })));
compactCast(cast, { skipHidden: true });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 115, ...MIX, ...opts });
await director.mount({
  shots: litShots, light: (site, t) => { const n = shotAt(t).name; sets.light(site, t, FIRE_LOOK.has(n) && night.rig.enabled, LIFT[n] ?? 1); }, directors: { citadel, summit: summitScene }, soundtrack, wavBase64,
  reset() { EW.hide(); CU.hide(); twin.visible = false; },
});
K.glareGuard(stage, { summit: { exposure: 0.5, bloom: { threshold: 3 } }, light: { exposure: 0.4, beam: 0.2, fire: 0.2, bloom: { strength: .15, threshold: 3 } }, pillar: { exposure: 0.4, beam: 0.2, fire: 0.2, bloom: { strength: .15, threshold: 3 } }, signal: { exposure: 0.7, bloom: { threshold: 3 } }, volleys: { exposure: 0.7, bloom: { threshold: 3 } }, cheer: { exposure: 0.7, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: Pell's face and the beacon's frame washed white by the bloom; common.js glareGuard)
const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'SHORT_GRASS', 'TALL_GRASS', 'WATER', 'DEAD_BUSH'].map(name => BLOCKS[name]).filter(Boolean));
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
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), checkSolids, times: E, shotsList: SHOTS,
  debug: { stage, SEQ, TM, duelA, duelB, duelC, kickOver, SPLASH_T, SPLASHES, gameSplash, roofStrikes, killed, clock,
    warpB: () => Array.from({ length: 16 }, (_, i) => 34.4 + i / 30).map(t => { fights(t, 'B'); return [+t.toFixed(3), +warpB(t).toFixed(3), +guardB.position.x.toFixed(2), +guardB.position.z.toFixed(2)]; }),
    stands: () => ({ A: duelA.stands, B: duelB.stands, C: duelC.stands }), duelTimes: () => ({ block: E.BLOCK, lean: fa(FL), duck: fc(FH), cut: T_CUT, bash: T_BASH, kick: T_KICK, edge: kickOver.edge, SPLASH_T, WB_D, GB: stB.G_B }),
    impacts: () => IMPACTS.map(i => [+i.t.toFixed(2), i.weight, i.to ?? '']), rush: () => ({ ...RUSH, T_GO, T_HIT, H2, DL, arch: [ARCH.x, ARCH.z], ws: [WS.x, WS.z], hitPos: rushRoute(H2), sites: sets.sites.length, strikes: SITE_STRIKES.map(x => +x.toFixed(2)) }),
    screenGaps: () => [['block', duelA], ['lean', duelA], ['cut5', duelC], ['bash', duelB], ['kick', duelB]].map(([name, duel]) => {
      const sh = shots.find(x => x.name === name), { q, r } = duel.spec, cam = new T.PerspectiveCamera(40, 16 / 9, .05, 500), v = new T.Vector3();
      const xr = f => { let x0 = Infinity, x1 = -Infinity; (f.torso ?? f.chest).children.forEach(m => { if (!m.isMesh || !m.visible) return; const p = m.geometry.attributes.position; // (the torso's own box: its arms, head and what they hold are its children)
        for (let i = 0; i < p.count; i++) { if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(p, i); v.applyMatrix4(m.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); } }); return [x0, x1]; };
      let min = Infinity, at = 0, out = 0;
      for (let t = sh.at; t < sh.end - 1e-6; t += 1 / 30) { fights(t, [WHICH.get(duel)]); q.updateMatrixWorld(true); r.updateMatrixWorld(true); const c = sh.cam(t, clamp((t - sh.at) / (sh.end - sh.at)));
        cam.fov = c.fov; cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const [a0, a1] = xr(q), [b0, b1] = xr(r), g = Math.max(b0 - a1, a0 - b1); if (g < min) { min = g; at = t; }
        for (const f of [q, r]) for (const p of subjectPoints(f).whole) { v.copy(p).project(cam); out = Math.max(out, Math.abs(v.x) - 1, Math.abs(v.y) - 1); } }
      { const t = at; fights(t, [WHICH.get(duel)]); q.updateMatrixWorld(true); r.updateMatrixWorld(true); const c = sh.cam(t, clamp((t - sh.at) / (sh.end - sh.at))); cam.fov = c.fov; cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        const kids = f => { const o = []; (f.torso ?? f.chest).children.forEach(m => { if (m.isMesh && m.visible) o.push((m.name || m.type) + ':' + m.geometry.attributes.position.count); }); return o.slice(0, 8).join(' '); };
        const fx = f => +f.getWorldPosition(new T.Vector3()).project(cam).x.toFixed(3);
        return [name, Math.round(min * 960), +at.toFixed(2), +out.toFixed(3), { cam: [c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].map(x => +x.toFixed(2)), qx: xr(q).map(x => +x.toFixed(3)), rx: xr(r).map(x => +x.toFixed(3)), qf: fx(q), rf: fx(r), qk: kids(q), rk: kids(r), hasTorso: [!!q.torso, !!r.torso] }]; } }),
    yawsA: () => Array.from({ length: 12 }, (_, i) => 29.8 + i / 30).map(t => { fights(t, 'A'); guardA.updateMatrixWorld(true); const d = guardA.chest.getWorldDirection(V(0, 0, 0)), b = guardA.props.shield?.getWorldPosition(V(0, 0, 0));
      return [+t.toFixed(3), Math.round(Math.atan2(d.x, d.z) * 180 / PI), Math.round(guardA.rotation.y * 180 / PI), b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null]; }),
    lenses: () => Object.fromEntries(['boy', 'cheer', 'nock', 'emperor', 'signal', 'light', 'pillar', 'face5', 'cut5', 'block', 'lean', 'bash', 'kick', 'cultists', 'ram', 'loose'].map(n => { const sh = shots.find(s => s.name === n), c = sh.cam(sh.at + .5);
      return [n, { pos: c.pos.toArray().map(x => +x.toFixed(2)), look: c.look.toArray().map(x => +x.toFixed(2)), fov: +c.fov.toFixed(1), fstop: c.lens?.fstop }]; })),
    duelsDone: true } });
