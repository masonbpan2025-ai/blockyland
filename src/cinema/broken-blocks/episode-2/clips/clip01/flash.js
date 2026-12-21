import * as T from 'three';
import { route } from '../../../../cineGait.js';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import * as AB from '../../../../cineArmyBattle.js';
import * as CS from '../../../../cineCrowdShots.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { createSurfacedArmy } from '../../../../cineFigureSurface.js';
import { poseFigure } from '../../../../ironFigure.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { frameFor, pushIn, truck, travelCam, whipIn, twoSharp } from '../../../../cineShots.js';
import * as C from '../../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';
import { makeFigure as makeFigure1 } from '../../../episode-1/clips/common.js';
import { E, S, FPS } from './timeline.js';

// Clip 1's flashes under the Herald's news (B-28, 2026-12-14; B-24: "show the relevant scene of each of the conversation"). Each is a skill test's scene, its calls copied with the names changed:
//   toss      "...back unopened!"            ARM_ACTING VI the toss and the catch (armActingMoves.js:130-139, flight :222; its side lens :238): Lord Aaron of Yan tosses the sealed decree back
//                                            underarm; the Herald catches it in both hands.
//   raidOver  "Northern raiders..."          CROWD_SHOTS C1 `chaseOver` (crowdShotsFilm.js:338-339: CS.overTheMass, deepLens): over the raiders from behind as they overrun a border hamlet,
//                                            the villagers scattering ahead (CS.fleeing :253, the raiders CS.advancing as the test's rush :208), gaining from the first frame.
//   raidFace  "...chewing up the borders"    CROWD_SHOTS C2 `chaseFace` (:342-343: whipIn onto a face, then travelCam ahead of three who run; their runs and looks back :230-237).
//   chuFace   "and southern Chu..."          CROWD_SHOTS A2 `standFace` (:319-321): the cut lands on Vira's face, crowned, her host a soft band behind.
//   chuThree  "...just crowned itself King!" CROWD_SHOTS A3 `standThree` (:322-324, the answers :182-187, the host's brandish :191): she and her two; they raise their weapons on their own beats.
// All on East-Hollow's own ground (sets.js clears it), out of each other's lenses. Episode 1's Vira and bog assassins by episode 1's own cast calls (its common.js makeFigure).
const PI = Math.PI, F1 = 1 / FPS, D2R = PI / 180, SOUTH = PI, NORTH = 0;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);

/** The flashes' people, built as cast.html builds them (episode 2's castIndex; episode 1's for Vira and her two). */
export async function flashCast() {
  const villager = (name, tall) => buildEntry({ make: () => EC.gameMob('villager', { name, tall, legLen: .45, acts: true }) }).then(r => r.figure);
  const [aaron, heraldB, run0, run1, run2, vira, chu1, chu2] = await Promise.all([K.makeFigure('aaron', { name: 'aaron' }), K.makeFigure('herald', { name: 'heraldB' }),
    villager('villager0', .95), villager('villager1', .92), villager('villager2', .97),
    makeFigure1('vira', null, { name: 'vira' }), makeFigure1('bogAssassin', 0, { name: 'chu1' }), makeFigure1('bogAssassin', 1, { name: 'chu2' })]);
  // Aaron at home tosses the decree with his free hand: his bow is put away (the scene names no bow); Vira's potion is put away (episode 1's clips 2 and 4 do the same)
  for (const k of ['bow', 'arrow', 'quiver']) if (aaron.props?.[k]) aaron.props[k].visible = false;
  if (vira.props?.potion) vira.props.potion.visible = false;
  crownOn(vira);
  console.info('clip01 flash props', JSON.stringify({ aaron: Object.keys(aaron.props ?? {}), vira: Object.keys(vira.props ?? {}), chu1: Object.keys(chu1.props ?? {}) }));
  return { aaron, heraldB, run0, run1, run2, vira, chu1, chu2, list: [aaron, heraldB, run0, run1, run2, vira, chu1, chu2] };
}
/** Xander's gold crown (cast.js: C.crown, the call Haldor's and Xander's use), set on the top of her head: her witch's hat taken off for it (scout, 2026-12-14: the crown sat on the hat's
 *  point). The head's own block is the biggest box on the head; what stands over its top (the hat's pieces) is hidden. */
export function crownOn(fig) {
  poseFigure(fig, {}); fig.updateMatrixWorld(true);
  const inv = fig.head.matrixWorld.clone().invert(), b = new T.Box3();
  const boxOf = o => { const bb = new T.Box3(); o.traverse(m => { if (m.isMesh && m.geometry && m.visible) { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv); bb.union(b); } }); return bb; };
  let cube = null, best = 0; for (const o of fig.head.children) { const p = o.isMesh ? o.geometry?.parameters : null; if (p?.width && p.width * p.height * p.depth > best) { best = p.width * p.height * p.depth; cube = o; } }
  const hb = boxOf(cube ?? fig.head), hidden = [];
  for (const o of [...fig.head.children]) { if (o === cube || !o.visible) continue; const ob = boxOf(o); if (!ob.isEmpty() && ob.max.y > hb.max.y + .12 && ob.min.y > hb.max.y - .2) { o.visible = false; hidden.push(o.name || o.type); } }
  for (const [k, p] of Object.entries(fig.props ?? {})) if (p?.isObject3D && /hat|hood|cap/i.test(k)) { p.visible = false; hidden.push(k); }
  fig.props.crown = C.crown(fig.head, hb.max.y - .125, { c: '#e4bc3c', gem: false, w: Math.min(.62, (hb.max.x - hb.min.x) * 1.08) });
  // (the scout, 2026-12-14: a full metal with no sky to reflect read as dark bronze in the dawn light: the gold half metal, half paint, as it reads in the hall)
  const lift = mt => { mt = mt.clone(); if (mt.metalness > .4) { mt.metalness = .3; mt.roughness = .45; } if (mt.emissive) mt.emissive.set(0x4a3608); return mt; };
  fig.props.crown.traverse(m => { if (m.isMesh && m.material) m.material = Array.isArray(m.material) ? m.material.map(lift) : lift(m.material); });   // (and a little of its own glow: the dawn's sun is low and behind her)
  fig.props.crown.position.x = (hb.max.x + hb.min.x) / 2; fig.props.crown.position.z = (hb.max.z + hb.min.z) / 2;
  console.info('clip01 crown on', fig.name, 'head top', hb.max.y.toFixed(3), 'hidden', JSON.stringify(hidden));
}

// ---- the crowds: the templates made plain and merged as clip 11's are (its face planes left out: the I6-3 flicker), so a crowd draws in few calls
const plainFor = (cached = new Map()) => mt => { if (!mt?.isMeshStandardMaterial || mt.transparent || mt.alphaTest || (mt.emissiveMap && !mt.userData.surfaceFloor)) return mt;
  if (!cached.has(mt)) { const mat = mt.clone(); mat.normalMap = null; mat.roughnessMap = null; if (mt.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(mt, mat); } return cached.get(mt); };
async function crowdOf(scene, makers, n, { keep = [], army = {} } = {}) {
  const templates = await Promise.all(makers), make = plainFor();
  for (const tpl of templates) {
    tpl.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const [nm, o] of Object.entries(tpl.props ?? {})) if (o?.isObject3D && !keep.includes(nm) && (o.parent === tpl.handR || o.parent === tpl.handL || ['shield', 'bow'].includes(nm))) o.visible = false;
    { const planes = []; tpl.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === tpl.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    poseFigure(tpl, {});
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: [], ...army });
  for (const m of meshes) m.frustumCulled = false;
  return { army: a, meshes, draw(list) { a.draw(list); for (const m of meshes) m.visible = list.length > 0; } };
}
export async function flashCrowds(scene) {
  const raider = (id, k, name) => { const e = CAST.find(x => x.id === id); return buildEntry({ ...e, make: () => (id === 'raiderPillager0' ? EC.raiderPillager(k) : EC.raiderVindicator(k)) }).then(r => { r.figure.name = name; return r.figure; }); };
  const mob = (name, tall) => buildEntry({ make: () => EC.gameMob('villager', { name, tall, legLen: .45 }) }).then(r => r.figure);
  const [villagers, raiders, chu] = await Promise.all([
    crowdOf(scene, [mob('villagerT0', .95), mob('villagerT1', .9)], 28),
    crowdOf(scene, [raider('raiderPillager0', 1, 'raiderT0'), raider('raiderVindicator0', 1, 'raiderT1'), raider('raiderPillager0', 2, 'raiderT2')], 15, { keep: ['axe', 'crossbow'] }),
    crowdOf(scene, [makeFigure1('bogAssassin', 2, { faces: false, name: 'chuT0' }), makeFigure1('bogAssassin', 3, { faces: false, name: 'chuT1' })], 56, { keep: ['weapon', 'sword', 'axe', 'dagger', 'knife'] }),
  ]);
  return { villagers, raiders, chu, all: [villagers, raiders, chu] };
}

/**
 * The flashes' action, faces and lenses. ctx: { cast (flashCast's), crowds (flashCrowds'), act(fig, w, t, q), P (own -> world Vector3), F (the ground), headOf, handOf, CARRY, decree (the prop) }.
 * -> { shots: { name: { pose(t), cam, faces, subject, key } }, beats, opening }
 */
export function flashScenes(ctx) {
  const { cast: c, crowds, act, P, F, headOf, handOf, CARRY, decree } = ctx;
  const W = (x, z) => { const p = P(x, 0, z); return [p.x, p.z]; };
  const at = (x, z, yaw) => { const [wx, wz] = W(x, z); return { x: wx, z: wz, yaw, y: F }; };
  const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
  const SQUARE = { footL: [-.1, .01, 0], footR: [.1, -.01, 0], hips: [0, 0, .01], lean: .02, armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };   // (armActingMoves.js:48)
  const living = (seed, base, o = {}) => A.idle(seed, { base, kinds: ['glance', 'shiftFoot'], period: 3.1, energy: .55, arms: .6, ...o });                     // (armActingMoves.js:54)
  const play = (fig, mark, p, t) => { const r = A.resolve(fig, mark, p); act(fig, { ...r, y: F }, t, { ...r.q, y: F }); return r; };                              // (crowdShotsFilm.js's play)

  // ================================================================== the toss (ARM_ACTING VI, armActingMoves.js:130-139): the two 3.35 m apart, face to face; the catch .36 m before him at 1.27 m
  const M6 = { aaron: at(46, -17.68, SOUTH), herald: at(46, -14.33, NORTH) }, B6 = { aaron: living(67, SQUARE, { energy: .4 }), herald: living(71, SQUARE, { energy: .4 }) };
  const CATCH = P(46, F + 1.27, -14.69), FLY6 = .62;
  const pA = G.perform(c.aaron), pH = G.perform(c.heraldB);
  G.hold(pA, E.TOSS - 1, 'R', { arm: CARRY });
  const m6 = pA.add(E.TOSS, G.toss(c.aaron, { side: 'R', at: CATCH, from: { arm: CARRY } })); m6.caught = m6.release + FLY6;
  m6.tamLook = pH.add(E.TOSS - .2, G.look(c.heraldB, { at: P(46, F + 1.65, -17.68), hold: 12, into: 5, out: 4 }));
  let fly6 = null;
  m6.catch = pH.add(m6.caught - 9 * F1, G.catchIt(c.heraldB, { at: CATCH, from: () => (fly6 ? fly6.at(FLY6 * .5) : CATCH), arrive: 9, rest: false }));   // (his eyes on it at the top of its arc, then on his hands)
  const playG = (fig, PP, mark, base, t) => { const r = A.resolve(fig, mark, base(t)), q = PP.pose(t, r, r.q); act(fig, { ...r, y: F }, t, { ...q, y: F }); };   // (armActingMoves.js:57-60's play)
  const tossPeople = t => { playG(c.aaron, pA, M6.aaron, B6.aaron, t); playG(c.heraldB, pH, M6.herald, B6.herald, t); };
  const UPQ = new T.Quaternion(), qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
  // (the scout, 2026-12-14: the sheet lay in the line of the side lens, edge on, and did not show: its face is turned to the lens, and it spins in the picture's plane)
  const FACE6 = qy(M6.aaron.yaw + PI / 2);
  function tossThings(t) {
    if (!fly6) { tossPeople(m6.release); fly6 = G.flight(handOf(c.aaron, 'R'), CATCH, { time: FLY6 }); tossPeople(t); }   // (it leaves from where the hand is on the frame it lets go: the test's handAt)
    decree.visible = true; decree.rotation.set(0, 0, 0);
    if (t < m6.release) { decree.position.copy(handOf(c.aaron, 'R')); decree.quaternion.copy(FACE6); }
    else if (t < m6.caught) { fly6.at(t - m6.release, decree.position); decree.quaternion.copy(FACE6).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -(t - m6.release) * 7)); }
    else { decree.position.copy(handOf(c.heraldB, 'R').lerp(handOf(c.heraldB, 'L'), .5)); decree.quaternion.copy(FACE6).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -.5)); }
  }

  // ================================================================== the raid (CROWD_SHOTS C, crowdShotsFilm.js:225-245): the hamlet's people run south, each his own way; the raiders come on at a run
  // behind them; three villagers are last (full figures, a little slower than the rest: that is why they are last). Speeds B-26 (5.6-6.5 m/s on foot).
  const TF = E.RAID_FACE, AXIS = 42, RUN0_Z = -58, R_V = 6.3, R_GAP = 8;
  const zR = t => RUN0_Z - R_GAP + R_V * (t - TF);                                                     // (the raiders' front, own z)
  const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
  const [ax0, az0] = W(AXIS, 0);
  const R_UNIT = AB.makeUnit({ id: 'raiders', side: 'chu', rows: 3, cols: 5, anchor: [0, 0], facing: [0, 1], spacing: 1.7, rowGap: 2.2, jitter: .25, seed: 71, knots: noKnots });
  const runKeys = (tm, atXZ, dir, sp, half = 8) => { const L = sp * (half - .4); return [[tm - half, atXZ[0] - dir[0] * L, atXZ[1] - dir[1] * L], [tm + half, atXZ[0] + dir[0] * L, atXZ[1] + dir[1] * L]]; };   // (crowdShotsFilm.js's runKeys)
  const K_RAID = runKeys(TF, W(AXIS, RUN0_Z - R_GAP), [0, 1], R_V);
  const MOB_UNIT = AB.makeUnit({ id: 'hamlet', side: 'chu', rows: 4, cols: 7, anchor: [0, 0], facing: [0, 1], spacing: 2.2, rowGap: 2.6, jitter: .9, seed: 53 });
  const MOB = { from: E.BREAK, at: W(AXIS, -54), speed: [5.9, 6.5] };
  const C_WHO = A.groupRun(3, 37), tC = [S.raidOver - 1, S.chuFace + 1];
  const C_RUN = [[c.run0, 2.0, 0, 5.7, 'pump'], [c.run1, -.4, -2.0, 5.6, 'pump'], [c.run2, 4.5, -1.1, 5.65, 'pump']].map(([fig, x, back, sp, carry]) =>
    ({ fig, carry, go: route([[tC[0], ...W(AXIS + x, RUN0_Z + back + sp * (tC[0] - TF))], [tC[1], ...W(AXIS + x, RUN0_Z + back + sp * (tC[1] - TF))]], { leg: fig }) }));
  const glance = (t, a, len = .42) => smooth(a, a + 5 * F1, t) * (1 - smooth(a + len, a + len + 6 * F1, t));
  const C_ACT = [   // (crowdShotsFilm.js:233-237: each his own look back, his own flinch)
    t => { const g = glance(t, TF + .38); return { headYaw: .95 * g, twist: .22 * g, lean: .05 * smooth(TF + .7, TF + 1.0, t) }; },
    t => { const g = Math.max(glance(t, TF + .1, .3), glance(t, TF + .62, .3)); return { headYaw: -.9 * g, twist: -.2 * g, tilt: .05 * g }; },
    t => { const g = glance(t, TF + .55, .4); return { headPitch: .18 * (1 - g), headYaw: -.7 * g, twist: -.15 * g }; },
  ];
  const laid = (rs, ac) => ({ ...rs, ...ac, lean: (rs.lean ?? 0) + (ac.lean ?? 0), tilt: (rs.tilt ?? 0) + (ac.tilt ?? 0), headPitch: (rs.headPitch ?? 0) + (ac.headPitch ?? 0) });
  const raidPeople = t => C_RUN.forEach(({ fig, go, carry }, i) => { const w = { ...go(t), y: F }; act(fig, w, t, { ...laid(A.runStyle(w, { carry, who: C_WHO[i] }), C_ACT[i](t)), y: F }); });
  const raidCrowd = t => {
    crowds.villagers.draw(CS.fleeing(MOB_UNIT, t, { from: MOB.from, at: MOB.at, speed: MOB.speed, fan: .3, own: .2, y: F }).map(f => ({ ...f, expr: 'fear' })));
    crowds.raiders.draw(CS.advancing(R_UNIT, K_RAID, t, { y: F, surge: .6 }).map((f, i) => ({ ...f, expr: 'fierce', ...(i % 3 === 0 ? { brandish: .5 + .3 * Math.abs(Math.sin(t * 3.1 + i)) } : {}) })));
  };

  // ================================================================== Chu (CROWD_SHOTS A, crowdShotsFilm.js:170-195): Vira crowned before her host; her two a step ahead at her sides; the host 9 m behind
  const TRIO = { vira: at(85, -60, SOUTH), chu1: at(82.6, -59.0, SOUTH + .2), chu2: at(87.5, -58.9, SOUTH - .22) };
  const ANSWER = { chu1: E.ORDER + 9 * F1, chu2: E.ORDER + 15 * F1 };
  const PV = A.posesFor(c.vira), P1 = A.posesFor(c.chu1), P2 = A.posesFor(c.chu2);
  const viraAct = A.act(c.vira, { base: A.idle(3, { base: PV.restStand ?? A.POSES.restStand, kinds: ['glance'], energy: .3, alive: 1.0, arms: .2 }), beats: [] });
  const chu1Act = A.act(c.chu1, { base: A.idle(31, { base: P1.heroStand ?? P1.ready, kinds: ['shiftFoot', 'glance'], energy: .7, carry: 'R' }),     // (the test's balin and tusker: crowdShotsFilm.js:182-187)
    beats: [{ name: 'he answers', at: ANSWER.chu1, wind: P1.cheerWind, hit: A.addPose(P1.cheer, { tilt: .05, twist: .1 }), anticipation: 5, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
    life: t => (t > ANSWER.chu1 ? { headYaw: .12 * Math.sin(t * 2.3 + 1), armR: [.1 * Math.sin(t * 6.5), 0] } : {}) });
  const chu2Act = A.act(c.chu2, { base: A.idle(47, { base: P2.hunch ?? P2.ready, kinds: ['heft', 'lookDown'], period: 1.2 }),
    beats: [{ name: 'he answers', at: ANSWER.chu2, wind: P2.cheerWind, hit: A.addPose(P2.cheer, { tilt: -.07, twist: -.12, lean: -.05 }), anticipation: 6, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
    life: t => (t > ANSWER.chu2 ? { headYaw: -.14 * Math.sin(t * 2.1 + 2), armR: [.1 * Math.sin(t * 6.1 + 1), 0] } : {}) });
  const chuPeople = t => { play(c.vira, TRIO.vira, viraAct(t), t); play(c.chu1, TRIO.chu1, chu1Act(t), t); play(c.chu2, TRIO.chu2, chu2Act(t), t); };
  const HOST = AB.makeUnit({ id: 'chuHost', side: 'chu', rows: 4, cols: 14, anchor: W(85, -69), facing: [0, 1], spacing: 1.3, rowGap: 1.5, jitter: .14, seed: 11, knots: noKnots });
  const chuCrowd = t => {   // after the two the host answers: weapons up, each man on his own beat (cineArmy's brandish), behind her and soft (crowdShotsFilm.js:189-193)
    const cheer = f => { const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), on = smooth(E.ORDER + .45 + .7 * h, E.ORDER + .8 + .7 * h, t); if (on > 0) { f.brandish = on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h) + h * 9))); f.expr = 'fierce'; } return f; };
    crowds.chu.draw(CS.standing(HOST, t, { y: F }).map(cheer));
  };
  for (const [x, z] of [[78, -76], [92, -76]]) K.poleFlag(ctx.scene, 'chu', P(x, F, z).toArray(), { yaw: 0, h: 7, w: 3 });

  // ================================================================== the scenes, the lenses, the faces
  const hideCrowds = except => { for (const k of ['villagers', 'raiders', 'chu']) if (k !== except && k !== 'both') crowds[k].draw([]); };
  const pose = {
    toss: t => { hideCrowds(); tossPeople(t); tossThings(t); },
    raidOver: t => { crowds.chu.draw([]); raidPeople(t); raidCrowd(t); decree.visible = false; },
    raidFace: t => { crowds.chu.draw([]); raidPeople(t); raidCrowd(t); decree.visible = false; },
    chuFace: t => { crowds.villagers.draw([]); crowds.raiders.draw([]); chuPeople(t); chuCrowd(t); decree.visible = false; },
    chuThree: t => { crowds.villagers.draw([]); crowds.raiders.draw([]); chuPeople(t); chuCrowd(t); decree.visible = false; },
  };
  const off = () => { for (const k of ['villagers', 'raiders', 'chu']) crowds[k].draw([]); decree.visible = false; };
  const lazy = (name, make) => { let cam = null; return (t, k) => { if (!cam) { cam = make(); pose[name](t); } return cam(t, k); }; };
  const cams = {
    // ARM_ACTING VI's own lens (armActingMoves.js:238): square to the line between them, 5.1 m off, at 1.3 m, fov 36, a slow push; both sharp (twoSharp, CAMERA S15)
    toss: twoSharp(pushIn(() => ({ pos: P(51.1, F + 1.3, -16.0), look: P(46, F + 1.3, -16.0), fov: 36, roll: 0 }), { from: S.toss, rate: .05, arc: -.8 }), c.aaron, c.heraldB),
    // C1 (crowdShotsFilm.js:338-339): over the raiders from behind, gaining on them from the first frame; they slide out under the lens, the rout grows ahead
    raidOver: (() => { const over = CS.overTheMass(t => { const [, wz] = W(AXIS, zR(t)); return { x: ax0, z: wz, dir: [0, 1] }; }, { at: S.raidOver, len: S.raidFace - S.raidOver, back: [19, 13], up: [7.5, 6], side: [-7, -3], ahead: [12, 15], lookY: [1.0, 1.2], fov: 46, roll: [6, -3], ground: F });
      return t => CS.deepLens(over(t), V(ax0, F + 1, W(AXIS, zR(t) + 12)[1]), 6); })(),
    // C2 (crowdShotsFilm.js:342-343): the cut LANDS on the middle villager's face (2 frames), the lens whips out in 11 to the ground ahead of the three and gives ground slower than they come
    raidFace: lazy('raidFace', () => { const ahead3 = travelCam(C_RUN[0].go, { side: 1, dist: .5, height: .5, ground: F, lookUp: 1.15, ahead: 5.4, gain: -.8, aim: 1, fov: 40, tilt: -6, from: TF });
      const whip = whipIn(ahead3, { at: TF, frames: 11, hold: 2, from: () => frameFor(c.run0, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }) });
      return t => CS.fewLens(whip(t), headOf(c.run0), { behind: 7 }); }),
    // A2 (crowdShotsFilm.js:319-321): the cut lands on her face, from below her chin on the side the sun is on; a push of 8% a second
    chuFace: lazy('chuFace', () => { pose.chuFace(S.chuFace + .02); const c0 = frameFor(c.vira, { size: 1.15, height: 'eye', side: 'frontLeft', tilt: 0, fov: 30, x: .08, headroom: .15, also: [c.vira.props.crown] });
      const base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: S.chuFace, rate: .08, arc: 2 });
      return t => CS.fewLens(base(t), headOf(c.vira), { behind: 10 }); }),
    // A3 (crowdShotsFilm.js:322-324): the three from the knee, the raised weapons inside; a small move across them and in
    chuThree: lazy('chuThree', () => { pose.chuThree(ANSWER.chu2 + 6 * F1); const c0 = frameFor(c.vira, { size: .5, height: 'knee', side: 3, fov: 40, also: [c.chu1, c.chu2, handOf(c.chu1, 'R').add(V(0, .5, 0)), handOf(c.chu2, 'R').add(V(0, .5, 0))], x: 0, margin: .1 });
      const base = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 3 * D2R }), { from: S.chuThree, across: .12 }), { from: S.chuThree, rate: .03, arc: 1.5 });
      return t => CS.fewLens(base(t), headOf(c.vira), { behind: 11 }); }),
  };
  const FAR = P(85, F + 1.7, -20);
  const beats = [
    // the toss: Aaron, deadpan, does not even look at it; the Herald's surprise as it comes, then grief at the seal unbroken (armActingMoves.js:253's 'knowing' and 'curious' read as our kinds)
    { who: 'aaron', t: 0, emotion: 'contempt', amount: .45, look: () => headOf(c.heraldB), snap: true }, { who: 'heraldB', t: 0, emotion: 'resolve', amount: .4, look: () => headOf(c.aaron), snap: true },
    { who: 'heraldB', t: m6.release - .1, emotion: 'surprise', amount: .55, look: () => decree.position.clone() }, { who: 'heraldB', t: m6.caught + .3, emotion: 'grief', amount: .5, look: () => decree.position.clone() },
    // the raid: three men, three fears (crowdShotsFilm.js:346-348)
    { who: 'villager0', t: 0, emotion: 'fear', look: null, snap: true }, { who: 'villager1', t: 0, emotion: 'alarm', look: null, snap: true }, { who: 'villager2', t: 0, emotion: 'pain', look: null, snap: true },
    { who: 'villager0', t: TF + .4, emotion: 'alarm', blink: false }, { who: 'villager0', t: TF + .8, emotion: 'fear' },
    { who: 'villager1', t: TF + .12, emotion: 'fear', blink: false }, { who: 'villager2', t: TF + .6, emotion: 'fear', blink: false },
    // Chu: she, amused and unhurried (episode 1: "silky, amused ... most dangerous when calm"); her two shout as they raise their weapons
    { who: 'vira', t: 0, emotion: 'contempt', amount: .35, look: FAR, snap: true }, { who: 'vira', t: S.chuFace + .45, emotion: 'smile', amount: .6, blink: false },
    { who: 'chu1', t: 0, emotion: 'resolve', look: FAR, snap: true }, { who: 'chu2', t: 0, emotion: 'resolve', look: FAR, snap: true },
    { who: 'chu1', t: ANSWER.chu1 - .1, emotion: 'shout', blink: false }, { who: 'chu1', t: ANSWER.chu1 + .8, emotion: 'fury' },
    { who: 'chu2', t: ANSWER.chu2 - .08, emotion: 'shout', blink: false },
  ];
  const opening = { aaron: 'contempt', heraldB: 'resolve', villager0: 'fear', villager1: 'alarm', villager2: 'pain', vira: 'contempt', chu1: 'resolve', chu2: 'resolve' };
  const shots = {
    toss: { faces: ['aaron', 'heraldB'], subject: [c.aaron, c.heraldB], key: 'e2Toss' },
    raidOver: { faces: [], subject: [c.run0, c.run1, c.run2], key: 'e2Raid' },
    raidFace: { faces: ['villager0', 'villager1', 'villager2'], subject: c.run0, key: 'e2Raid' },
    chuFace: { faces: ['vira'], subject: c.vira, key: 'e2Chu' },
    chuThree: { faces: ['vira', 'chu1', 'chu2'], subject: [c.vira, c.chu1, c.chu2], key: 'e2Chu' },
  };
  for (const [k, s] of Object.entries(shots)) Object.assign(s, { pose: pose[k], cam: cams[k] });
  return { shots, beats, opening, off, m6 };
}
