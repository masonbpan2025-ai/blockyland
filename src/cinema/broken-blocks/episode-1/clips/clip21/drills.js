import * as T from 'three';
import * as CS from '../../../../cineCrowdShots.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { createSurfacedArmy } from '../../../../cineFigureSurface.js';
import * as R from '../../../../cineRide.js';
import * as A from '../../../../cineActing.js';
import * as AB from '../../../../cineArmyBattle.js';
import * as AR from '../../../../cineArchery.js';
import * as IF from '../../../../ironFigure.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { slimJoints } from '../common.js';

// Clip 21's five realm shots (B-65, redone by B-66, 2026-12-09): each realm trains its own army, ONE drill a shot, and every drill is a copy of a skill test's own staging, with that test's own calls:
//   Qin  - a column on the march: skillTests/crowdShotsFilm.js D (lines 257-276: CS.pathOf, AB.makeUnit, CS.marching at WALK 1.5 m/s), its captain stands in A.idle's own life.
//   Chu  - the archers' rank: skillTests/archeryMoves.js Act III (lines 91-117: standBody by A.resolve, AR.rankOrder with `since`, one AR.createArcher per man, `shots` with `stick` into the target, AR.solveShots).
//   Qi   - the order and its answer: crowdShotsFilm.js A (lines 183-197: orderMan by A.act/A.reach, balin's and tusker's answers, the soft host's `cheer` brandish through CS.standing).
//   Yan  - a troop wheeling: horseRidingMoves.js Act V (lines 228-241: R.wedge, R.troopKeys on the test's lead route scaled by the gait, ridePath per rider, `rideOne`).
//   Jin  - the host answering the order: the same crowdShotsFilm.js A `cheer` (and armyRushBattleFilm.js line 582's: the same brandish by cineArmy), the axes in their fists as the test's template makes them (arm + bladeAhead).
// No pose is driven here by a loop of its own: what the test drives, its code drives. The weapons are the game's own items (the wooden sword, the iron axe, the crossbow, the bow).
const { PI } = Math;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const v = (x, y, z) => new T.Vector3(x, y, z);
const F = 1 / 30, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };   // (crowdShotsFilm.js line 153)

// ---- crowdShotsFilm.js lines 105-119 (arm: the game's sword or axe in the right fist; bladeAhead: the blade turned in the fist to point ahead with the arm down)
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
async function arm(f, item, length = 1.0, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...STEEL, ...o }); f.props[/axe/.test(item) ? 'axe' : 'sword'] = f.props.weapon; f.props.tip = tipOf(f.props.weapon, length); if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const putDown = f => { for (const o of Object.values(f.props)) if (o && (o.parent === f.handR || o.parent === f.handL)) o.visible = false; };   // (the figure's own hand props are put down: the game's item is put in its fist)

export async function makeDrills({ scene, stage, AT, G_, fig, act, S, people }) {
  const W2 = (place, x, z) => { const [wx, , wz] = AT[place](x, 0, z); return [wx, wz]; };
  const P = (place, x, y, z) => v(...AT[place](x, y, z));
  // ---- a crowd of copies of a polished figure (crowdShotsFilm.js lines 120-140: createSurfacedArmy over createModelArmy), the template armed as the test's `template` does
  async function crowd(id, k, n, weapon, item) {
    const tpl = await fig(id, 'tpl_' + id + n, k, { faces: false }); // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
    if (item) { putDown(tpl); await arm(tpl, item, 1.0); bladeAhead(tpl); }
    const cached = new Map();
    tpl.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    slimJoints(tpl); // (2026-12-11, flicker fix: the knees' coplanar sides)
    IF.poseFigure(tpl, {});
    const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: [() => tpl], faceSets: EXPRESSIONS, expressions: [], weapon });
    for (const m of meshes) m.frustumCulled = false;
    return army;
  }
  const qin = await crowd('qinCrossbow', 0, 30, 'sword', null), qi = await crowd('qiMariner', 0, 40, 'sword', 'wooden_sword'), jin = await crowd('jinWarden', 0, 40, 'axe', 'iron_axe');
  const crowds = { qin, qi, jin };
  const { captain, scouts, qiHeroes, chuArchers } = people;
  // ================================================================== Qin: a column on the march (crowdShotsFilm.js D, lines 257-276)
  // The parade ground's road: from the south end to the captain, four abreast, at the test's WALK 1.5 m/s, the head 5 m before him at the cut.
  const capStand = A.idle(5, { base: A.posesFor(captain).heroStand, kinds: ['glance', 'shiftFoot'], energy: .5 }), GQ = G_.qin(-84, 5), QPATH = CS.pathOf([W2('qin', -84, 24), W2('qin', -84, -8)]), WALK = 1.5, S_HEAD0 = 18, TQ = S.qin;
  const QCOL = AB.makeUnit({ id: 'qinCol', side: 'ally', rows: 6, cols: 4, anchor: [0, 0], facing: [0, 1], spacing: 1.25, rowGap: 1.6, jitter: .1, seed: 61, knots: noKnots });
  const qinMen = t => CS.marching(QPATH, QCOL, S_HEAD0 + WALK * (t - TQ), t, { y: GQ, speed: WALK, t0: TQ - 4 });
  // ================================================================== Qi: the order and its answer (crowdShotsFilm.js A, lines 183-197)
  const GI = G_.qi(101, 33.8), TO_QI = S.qi - .4, ANS_QI = { a: TO_QI + 9 * F, b: TO_QI + 15 * F };
  const QI_AT = { cap: { ...(([x, z]) => ({ x, z }))(W2('qi', 103.0, 33.8)), yaw: EAST, y: GI }, a: { ...(([x, z]) => ({ x, z }))(W2('qi', 104.0, 31.5)), yaw: EAST + .2, y: GI }, b: { ...(([x, z]) => ({ x, z }))(W2('qi', 104.1, 36.2)), yaw: EAST - .22, y: GI } };
  for (const f of qiHeroes) { putDown(f); await arm(f, 'wooden_sword', 1.0); }
  const [qCap, qA, qB] = qiHeroes, PG = A.posesFor(qCap), PB = A.posesFor(qA), PT = A.posesFor(qB);
  // the order (the army-rush-battle test's, as crowdShotsFilm.js orderMan has it): the weapon from low to straight up over the head in 3 frames, held 13
  function orderMan(f, P, at, seed) {
    const stand = A.idle(seed, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' });
    const up = { ...P.commandRaise, ...A.reach(f, P.commandRaise, { side: 'R', toward: [.08, 1, .12], extend: 1, blade: 'arm' }) };
    const low = { ...P.commandSlouch, ...A.reach(f, P.commandSlouch, { side: 'R', toward: [.2, -1, .3], extend: .95, blade: [.3, -.4, .85] }) };
    return A.act(f, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: 8, top: 2, strike: 3, hold: 13, settle: 18, then: up, show: false, give: .15 }] });
  }
  const capAct = orderMan(qCap, PG, TO_QI, 3);
  const aAct = A.act(qA, { base: A.idle(31, { base: PB.ready, kinds: ['shiftFoot', 'glance'], energy: .7 }),
    beats: [{ name: 'he answers', at: ANS_QI.a, wind: PB.cheerWind, hit: A.addPose(PB.cheer, { tilt: .05, twist: .1 }), anticipation: 5, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
    life: t => (t > ANS_QI.a ? { headYaw: .12 * Math.sin(t * 2.3 + 1), armR: [.1 * Math.sin(t * 6.5), 0] } : {}) });
  const bAct = A.act(qB, { base: A.idle(47, { base: PT.hunch, kinds: ['heft', 'lookDown'], period: 1.2 }),
    beats: [{ name: 'he answers', at: ANS_QI.b, wind: PT.cheerWind, hit: A.addPose(PT.cheer, { tilt: -.07, twist: -.12, lean: -.05 }), anticipation: 6, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
    life: t => (t > ANS_QI.b ? { headYaw: -.14 * Math.sin(t * 2.1 + 2), armR: [.1 * Math.sin(t * 6.1 + 1), 0] } : {}) });
  const play = (f, mark, p, t) => { const r = A.resolve(f, mark, p); act(f, r, t, r.q); return r; };
  // the host behind the three, soft: each man answers on his own beat (crowdShotsFilm.js lines 190-191, cineArmy's brandish)
  const cheerOf = (to, t) => f => { const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), on = smooth(to + .45 + .7 * h, to + .8 + .7 * h, t); if (on > 0) { f.brandish = on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h) + h * 9))); f.expr = 'fierce'; } return f; };
  const QI_HOST = AB.makeUnit({ id: 'qiHost', side: 'ally', rows: 3, cols: 9, anchor: W2('qi', 99.2, 33.8), facing: [1, 0], spacing: 1.3, rowGap: 1.5, jitter: .14, seed: 11, knots: noKnots });
  // ================================================================== Jin: the host answers the order (the same A staging, no leaders: the whole host)
  const GJ = G_.jin(10, -72), TO_JIN = S.jin - .65;
  const JIN_HOST = AB.makeUnit({ id: 'jinHost', side: 'ally', rows: 3, cols: 7, anchor: W2('jin', 10, -70.4), facing: [0, 1], spacing: 1.3, rowGap: 1.5, jitter: .14, seed: 13, knots: noKnots });
  // ================================================================== Chu: the archers' rank (archeryMoves.js Act III, lines 91-117)
  const GC = G_.chu(-78, 43), NAR = chuArchers.length, TO_CHU = S.chu + .1;
  const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
  const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const kits = chuArchers.map((f, i) => { const hand = i % 4 === 2 ? 'R' : 'L'; if (f.props.bow) f.props.bow.removeFromParent(); const k = { fig: f, hand, t: 0 };
    k.archer = AR.createArcher(f, { hand, root: scene, cheek: .055, quiver: false, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(f, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; });
  const standBody = (k, mark, toward, seed) => { const Rz = A.resolve(k.fig, { x: mark.x, z: mark.z, yaw: sideOn(k.hand, mark, toward), y: GC }, STANCE);
    return s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: GC, lean: .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) }); };
  const BX = -72.4, BZ = [41.6, 43.8, 46.0], bales = [];
  const hayMat = [stage.M.hay, stage.M.hay, stage.M.hayTop, stage.M.hayTop, stage.M.hay, stage.M.hay];
  for (const z of BZ) { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), hayMat); m.castShadow = m.receiveShadow = true; m.position.set(...AT.chu(BX, Math.max(G_.chu(BX, z), GC) + .5, z)); m.visible = false; scene.add(m); m.updateMatrixWorld(true); bales.push(m); }
  const HAYBOX = { min: [-.5, -.5, -.5], max: [.5, .5, .5] };
  const marks = Array.from({ length: NAR }, (_, i) => { const [x, z] = W2('chu', -78, 40.2 + 1.3 * i); return { x, z }; });
  const bodies = kits.map((k, i) => standBody(k, marks[i], [bales[i % 3].position.x, bales[i % 3].position.z], 5 + i));
  const ORD = AR.rankOrder(NAR, { order: TO_CHU, react: [.2, .5], seed: 5, since: TO_CHU - 1.6 });
  const seqs = kits.map((k, i) => { const b = bales[i % 3], aim = hash(i, 9);
    return k.archer.shots([{ release: ORD[i].release, speed: 43 + 4 * aim, arc: 'low', beats: { ...ORD[i].beats }, bodyAt: bodies[i], sink: .12, name: `Chu: ${chuArchers[i].name}`,
      target: [b.position.x - .5, b.position.y + .3 * (hash(i, 11) - .5), b.position.z + .5 * (hash(i, 12) - .5)], stick: { part: b, poseAt: () => {}, box: HAYBOX, sink: .12 } }]); });
  AR.solveShots(seqs);
  // arrows already standing in the hay from the loosings before (placed by seatArrow, as its own doc has a film do by hand)
  const standing = [];
  bales.forEach((b, j) => { for (let n = 0; n < 2; n++) { const mesh = AR.makeWarArrow({}); scene.add(mesh); const aimed = b.position.clone().add(v(-.5, .32 * (n ? -1 : 1) + .08 * j, .3 * (n ? 1 : -1) + .06 * (j - 1))), dir = v(1, .01 + .015 * n, .06 * (j - 1) - .03 * n).normalize(), pos = aimed.clone().addScaledVector(dir, -.4);
    AR.seatArrow(b, { box: HAYBOX }, pos, dir, { len: .98, aimed, sink: .12 }); AR.placeArrow(mesh, pos, dir); mesh.visible = false; standing.push(mesh); } });
  // ================================================================== Yan: a troop wheels (horseRidingMoves.js Act V, lines 228-241)
  for (const s of scouts) for (const k of ['spear', 'crossbow']) if (s.props[k]) s.props[k].visible = false;   // (a wheel is ridden: nothing else is carried)
  const wolves = [0, 1, 2].map(i => { const w = R.createRideBeast({ kind: 'wolf', name: `wolfDrill${i}`, size: 1.8, collar: '#4a5a6a' }); scene.add(w); w.visible = false; return w; });
  let RT = 0; const poser = f => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw, phase: 0, stride: 0 }, RT, rest); };
  const mounts = scouts.map((s, i) => R.createMount(wolves[i], s, poser(s)));
  const groundAt = (x, z) => stage.groundAt(x, z);
  const V5 = clamp(R.gaitSpeed('gallop', 1.8), R.sharedSpeed(wolves, 'gallop', .02), R.sharedSpeed(wolves, 'gallop', .98)), q5 = V5 / 11.58, T5 = S.yan + .45 - 3.9;
  const LEAD0 = [[0, 0, 0], [1.9, 22, 0], [2.9, 33.1, -3], [3.9, 41.1, -11.1], [4.9, 44, -22.2], [5.9, 40.9, -33.3]], X0 = 88 - 41.1 * q5, Z0 = -46 + 11.1 * q5;
  const LEAD = LEAD0.map(([t, x, z]) => { const [wx, wz] = W2('yan', X0 + x * q5, Z0 + z * q5); return [T5 + t, wx, wz]; });
  const SLOTS = R.wedge(3, { horses: wolves, gap: 1.04, depth: 1.41, seed: 4 });
  const P5 = R.troopKeys(LEAD, SLOTS, { groundAt, size: 1.8 }).map((keys, i) => R.ridePath(keys, { groundAt, horse: wolves[i], phase: SLOTS[i].phase, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09 }));

  // ---- what is drawn at t
  const hideAll = () => { for (const a of Object.values(crowds)) a.hide(); for (const b of bales) b.visible = false; for (const m of standing) m.visible = false; for (const q of seqs) q.hideArrows(); for (const w of wolves) w.visible = false; };
  function show(name, t) {
    hideAll(); RT = t;
    if (name === 'qin') { qin.draw(qinMen(t)); play(captain, { x: W2('qin', -84, .6)[0], z: W2('qin', -84, .6)[1], yaw: SOUTH, y: G_.qin(-84, .6) }, capStand(t), t); }
    else if (name === 'chu') { for (const b of bales) b.visible = true; for (const m of standing) m.visible = true; kits.forEach((k, i) => { k.t = t; seqs[i].at(t, bodies[i](t)); }); }
    else if (name === 'qi') { play(qCap, QI_AT.cap, capAct(t), t); play(qA, QI_AT.a, aAct(t), t); play(qB, QI_AT.b, bAct(t), t); qi.draw(CS.standing(QI_HOST, t, { y: GI }).map(cheerOf(TO_QI, t))); }
    else if (name === 'jin') jin.draw(CS.standing(JIN_HOST, t, { y: GJ }).map(cheerOf(TO_JIN, t)));
    else if (name === 'yan') mounts.forEach((m, i) => { wolves[i].visible = scouts[i].visible = true; const st = P5[i].at(t); wolves[i].pose(st); m.put(m.keys(st, { hands: 'reins', path: P5[i] })); });
  }
  // ---- the lenses: a move on every hold (camera-shots)
  const fl = (place, a, b, t0, t1, fov0, fov1 = fov0) => CS.flight([{ t: t0, pos: P(place, ...a[0]).toArray(), look: P(place, ...a[1]).toArray(), fov: fov0 }, { t: t1, pos: P(place, ...b[0]).toArray(), look: P(place, ...b[1]).toArray(), fov: fov1 }]);
  const gq = GQ, gc = GC, gi = GI, gj = GJ;
  const leadAt = t => { const s = P5[0].at(t); return [s.x, s.z]; };
  const cams = {
    qin: fl('qin', [[-96, gq + 1.0, 10.2], [-84, gq + 1.2, 5.2]], [[-96, gq + 1.1, 7.2], [-84, gq + 1.2, 3.8]], S.qin, S.qin + .9, 46),
    chu: fl('chu', [[-81.8, gc + 3.3, 38.2], [-75.0, gc + .6, 43.6]], [[-80.8, gc + 3.0, 39.8], [-73.6, gc + .6, 43.8]], S.chu, S.chu + .85, 58),
    qi: fl('qi', [[108.6, gi + 1.7, 37.8], [101.6, gi + 1.4, 34.0]], [[107.6, gi + 1.7, 36.2], [101.8, gi + 1.4, 33.8]], S.qi, S.qi + .8, 46),
    yan: CS.flight([0, .3, .6, .9].map(k => { const t = S.yan + k, [lx, lz] = leadAt(t + .12), g = groundAt(lx, lz); return { t, pos: [lx - 6.5 + 1.2 * k, g + 1.9, lz + 12], look: [lx, g + 1.0, lz], fov: 50 }; })),
    jin: fl('jin', [[8.5, gj + .8, -65.8], [10, gj + 1.5, -71.5]], [[11.5, gj + .9, -66.2], [10, gj + 1.5, -71.8]], S.jin, S.jin + .95, 48),
  };
  const focus = { qin: () => [P('qin', -84, gq + 1.2, 4.2)], chu: () => [P('chu', -75.5, gc + 1.2, 43.5)], qi: () => [qCap, qA, qB], yan: () => { const [x, z] = leadAt(S.yan + .45); return [v(x, groundAt(x, z) + 1.0, z)]; }, jin: () => [P('jin', 10, gj + 1.4, -72)] };
  return { show, cams, focus };
}
