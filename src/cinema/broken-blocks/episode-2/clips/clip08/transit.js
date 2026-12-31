import * as T from 'three';
import { route } from '../../../../cineGait.js';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import * as R from '../../../../cineRide.js';
import * as SF from '../../../../cineSwordFight.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { travelCam, pushIn, whipIn, frameFor } from '../../../../cineShots.js';
import { impactCam } from '../../../../cineCamera.js';
import * as C from '../../../../brokenCastGemini4.js';
import { blockTex } from '../../../../claudeStage.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';
import { DAIS, NAVE } from '../clip09/sets.js';
import { E, S, END, DRY, RIDE, xOf, stopOf } from './timeline.js';

// Clip 8's transition to clip 9 (B-23, the user, 2026-12-14; STORY.md I.8 "The Crown and the Cold Tea"), with the lead's fixes and the coordinator's scene-max rows (NOTES B-28: "use the scenes in the
// skill tests as much as possible"; build-critic/scene-max/OPPS-clip08.md rows 1-4 and 7). Each shot is a copy of a test scene (file:line at its lens below; INVENTIONS IB-15..IB-21 where it is not exact):
//   the crowning, in the Gilded Throne Hall (clip 9's hall: clip09/sets.js dressHall in this world's Goldport): Haldor strides up the carpet's steps (cineGait route, clip 9's stepY), turns to his
//   court and kneels on the third step (A.collapse 'knees', as the court's); the eldest noble (clip 5's noble0) lifts Xander's crown off the cushion (G.pickUp), walks down the dais to behind him,
//   raises it in both hands over his head and sets it on (both hands on the rim: INVENTIONS IB-18); the court goes down on "Hail", each man on his own beat into his own rest (BODY_ACTING II's
//   answers, skillTests/bodyActingMoves.js:179-181, seen on FACIAL_ACTING S5's dolly, skillTests/facialActingFilm.js:301); Haldor rises and pats his buckle (G.handOn, as clip05.js:168).
//   Why he kneels on the step (B-23 fix): the figures' heads are 0.625 m and their arms 0.8 m; with his head 0.9 m under the noble's shoulders the crown is held under the noble's chin and no
//   forearm crosses a face (on the dais it went up over the noble's face).
//   Dryford, the tea camp's set six days later: Haldor in gilded armour (castIndex haldorArmour) on the warhorse in gold (cast.js warhorse) at the head of three Qi riders (qiCavalry0): his order
//   (ARMY_RUSH S2, the sword up in 3 frames), the ride-out (S7 cavRide), over the riders' backs as the column breaks and runs (CROWD_SHOTS C1 / ARMY_RUSH S24), Jasper's cup, a tea-bearer bowled
//   over his own table by the horse's shoulder (HORSE_RIDING VIII bowl8 / ARMY_RUSH S22), three who run at the lens (CROWD_SHOTS C2's whip), the rear in the wreck (ARMY_RUSH S23 / HORSE_RIDING S5).
//   The blades upright in the fist (clip12.js:176-179's swordUp, done each frame: INVENTIONS IB-15); the tables, kettles and cups hand-made (IB-16). No man is thinned or culled: the column's 48
//   stand where they stood until they run from there, the bowled man lies where he fell (build-critic/longspoon/VANISH.md).
export const HALL = ['hall', 'crown', 'kneel', 'hail'], DRYFORD = ['camp', 'order', 'charge', 'rout', 'cup', 'crash', 'flee', 'rear'];
export async function makeTransit({ scene, sets, GY, haldor, galen, jasper, stain, berries, act, infantry, feet }) {
  const { PI, sin, cos, atan2, min, max, exp, sqrt } = Math;
  const V = (x, y, z) => new T.Vector3(x, y, z), UPV = V(0, 1, 0);
  const EAST = -PI / 2, WEST = PI / 2;
  const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a))), smoothK = k => k * k * (3 - 2 * k);
  const P = (x, y, z) => V(...sets.atG(x, y, z)), L = (x, y, z) => V(...sets.atL(x, y, z));
  const yawTo = (a, b) => atan2(-(b.x - a.x), -(b.z - a.z));
  const angD = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const fwdOf = y => V(-sin(y), 0, -cos(y)), rightOf = y => V(cos(y), 0, -sin(y));   // (a figure at yaw y faces fwdOf(y); yaw 0 faces -z)
  const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };   // (clip08.js's)
  const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
  let tNow = 0;

  // ================================================================== the cast (cast.html's figures, by the same calls)
  const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
  const [noble0, n1, n2, n3, n4, g0, g1, haldorA, cav0, cav1, cav2, bearer0, bearer2] = await Promise.all([
    ...[0, 1, 2, 3, 4].map(k => copy('qiNoble0', () => EC.qiNoble(k), `noble${k}`)),      // (clip05.js:43: the five nobles of the coup; noble0 cut Wylan down)
    ...[0, 1].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `guard${k}`)),       // (clip05.js:44)
    K.makeFigure('haldorArmour', { name: 'haldorA' }),
    ...[0, 1, 2].map(k => copy('qiCavalry0', () => EC.qiCavalry(k), `cav${k}`)),
    ...[1, 2].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `bearer${k === 1 ? 0 : 2}`)),   // (the camp's two tea-bearers: men of the column without their arms, cast.html's luSwordsman)
  ]);
  const court = [n1, n2, n3, n4, g0, g1], cav = [cav0, cav1, cav2];
  for (const f of [noble0, ...court, bearer0, bearer2]) { for (const k of ['sword', 'weapon', 'shield', 'mace', 'stick', 'staff', 'spear', 'bow', 'banner']) if (f.props?.[k]) f.props[k].visible = false; f.userData.hold = null; }   // (no blades at court: B-02)
  for (const f of [haldorA, ...cav]) { for (const k of ['shield', 'bow', 'banner', 'spear', 'mace', 'staff']) if (f.props?.[k]) f.props[k].visible = false; f.userData.hold = null; }
  const crown = C.crown(haldor.head, .625, { c: '#e4bc3c', gem: false, w: .54 }); crown.rotation.z = .17; crown.position.x = .03;   // (cast.js:169-170, Xander's: castIndex haldorCrowned fits it the same way)
  const HOME = { pos: crown.position.clone(), quat: crown.quaternion.clone(), scale: crown.scale.clone() };
  haldor.updateMatrixWorld(true); const WS = crown.getWorldScale(V(0, 0, 0)).clone();
  const RIM = (b => max(b.max.x - b.min.x, b.max.z - b.min.z) / 2)(new T.Box3().setFromObject(crown)) + .07;   // (where a fist's middle holds it: its rim and half a fist out)
  crown.visible = false;
  // the dent in the buckle (clip09.js's, INVENTIONS I9-1): from the crowning on (the arrow struck it in clip 7)
  const dent = (() => { const plate = haldor.props.buckle.getObjectByName('gold buckle'); plate.geometry.computeBoundingBox(); const b = plate.geometry.boundingBox, d = new T.Mesh(new T.BoxGeometry(.045, .045, .012), new T.MeshStandardMaterial({ color: 0x6a4a0a, metalness: .6, roughness: .5 }));
    d.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.min.z - .002); plate.add(d); d.visible = false; return d; })();

  // ================================================================== the crowning (film time t)
  const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });   // (clip09.js:79)
  const GX = P(0, 0, 0).x, STEP3 = NAVE + 1.5;
  const stepY = x => NAVE + [[8.55, 9.45], [9.55, 10.45], [10.55, 11.45], [11.55, 12.45]].reduce((y, [a, b]) => y + .5 * lin(x, a, b), 0);   // (clip09.js's carpet steps, hall x)
  const CROWN_AT = P(15.57, DAIS + .58, 32.21);   // where clip 5 left it: clip05.js:170-172 (LAND, rolled .4 m along ROUL's way, lying flat)
  const GRAB = P(15.45, DAIS + .63, 32.21);       // its near rim, where the noble's hand closes
  // Haldor: from the nave up the carpet's steps to the third (0.5 m under the dais), where he kneels facing the hall. The noble: at the throne (the pickUp), then down the dais to stand at its edge
  // behind Haldor and to his left (0.68 m, 15 degrees off his back: the crown over his head in reach of both hands, the noble's face to the side of it from the lens), then back and aside
  // (walked backwards, 1.5 m) to kneel clear of him
  const HA0 = P(8.55, NAVE, 32.05), HA1 = P(11.5, STEP3, 32.05), N0 = P(14.95, DAIS, 32.1), N2 = P(12.3, DAIS, 32.25), N3 = P(12.9, DAIS, 33.6);
  const YN = yawTo(N2, HA1), YB = yawTo(N3, N2), YK = yawTo(N3, HA1);
  const N_IN = max(E.N_ARR, E.NCROWN + .3);   // (he raises the crown in his last step: raised at his stand it came up through the back of Haldor's hair)
  const rN = route([[E.NPICK - 3, N0.x, N0.z, { yaw: EAST }], [E.NTURN, N0.x, N0.z, { yaw: WEST }], [E.N_GO, N0.x, N0.z], [N_IN, N2.x, N2.z], [N_IN + .05, N2.x, N2.z, { yaw: YN }],
    [E.NBACK, N2.x, N2.z, { yaw: YB }], [E.NBACK + .7, N2.x, N2.z, { back: true }], [E.NBACK + 1.7, N3.x, N3.z], [E.NBACK + 1.8, N3.x, N3.z, { yaw: YK }]], { leg: noble0, turnTime: .7 });
  const rH = route([[E.H_GO - 3, HA0.x, HA0.z, { yaw: EAST }], [E.H_GO, HA0.x, HA0.z], [E.H_AT, HA1.x, HA1.z], [E.HTURN, HA1.x, HA1.z, { yaw: WEST }]], { leg: haldor, turnTime: .7 });
  const CROWN_CARRY = [.05, -.14, .5];   // (clip10.js:92's, lower: before his chest; at .1 the crown stood in his chin, at -.32 it came up through Haldor's hair)
  const pN = G.perform(noble0);
  const mPk = pN.add(E.NPICK, G.pickUp(noble0, { side: 'R', at: GRAB, carry: CROWN_CARRY, lean: .28, reach: 12, wait: 4 }));
  // the crown in his right fist, by its rim: ahead of the fist as it comes off the cushion, then turned across his front (its middle a rim's width to the fist's left) as he walks
  const heldPos = t => { const y = rN(t).yaw, k = smoothK(lin(t, mPk.grab + .3, E.N_GO + .6)); return handOf(noble0, 'R').add(fwdOf(y).multiplyScalar(.08 * (1 - k))).add(rightOf(y).multiplyScalar(-RIM * k)).add(V(0, .02, 0)); };
  const onHead = () => { haldor.updateMatrixWorld(true); return { pos: haldor.head.localToWorld(HOME.pos.clone()), quat: haldor.head.getWorldQuaternion(new T.Quaternion()).multiply(HOME.quat) }; };
  // its way in both hands (frames from E.NCROWN; INVENTIONS IB-18): up before his chest to the height it is held at over Haldor's head (0-8) as it goes forward over the head, 0.15 m above it
  // (0-17), held (17-20), down onto it (20-29: on). Level and turned with the noble, then turned to sit as the head wears it. All of it under the noble's chin: no hand passes a face.
  let C0 = null, C0busy = false, cNow = null;
  const LIFT = .15;
  const crownPath = t => { const u = (t - E.NCROWN) * 30, on = onHead(), C1 = on.pos.clone().add(V(0, LIFT, 0)), k = smoothK(max(0, min(1, u / 17)));
    const p = u < 17 ? V(C0.x + (C1.x - C0.x) * k, C0.y + (C1.y - C0.y) * smoothK(max(0, min(1, u / 8))), C0.z + (C1.z - C0.z) * k) : u < 20 ? C1 : u < 29 ? C1.clone().lerp(on.pos, smoothK((u - 20) / 9)) : on.pos;
    return { pos: p, quat: new T.Quaternion().setFromAxisAngle(UPV, rN(t).yaw).slerp(on.quat, smoothK(lin(u, 9, 29))) }; };
  const rim = s => () => cNow.pos.clone().add(rightOf(rN(tNow).yaw).multiplyScalar(s * RIM));   // (a world key: the gesture asks for it each frame)
  const W = s => ({ world: rim(s), drag: 0, elbow: 'down' });
  // clip 10's gCrown (clip10.js:95-96) to the crown's rim in both hands: the R fist already on the rim, the L comes up to the other side; both let go 6 frames after it sits
  const gSet = {
    R: [{ f: 0, arm: CROWN_CARRY }, { f: 3, ...W(1), ease: 'inout', bow: 0 }, { f: 31, ...W(1) }, { f: 35, ...W(1), off: [0, .07, 0], ease: 'soft', bow: 0 }, { f: 46, rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
    L: [{ f: 0, rest: true }, { f: 7, ...W(-1), ease: 'inout', bow: .1 }, { f: 31, ...W(-1) }, { f: 35, ...W(-1), off: [0, .07, 0], ease: 'soft', bow: 0 }, { f: 46, rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
    body: [{ f: -2, v: {} }, { f: 12, v: { lean: .06 }, ease: 'inout' }, { f: 29, v: { lean: .08 } }, { f: 46, v: {}, ease: 'inout' }], marks: { crown: 29, end: 46 }, frames: 46 };
  const mSet = pN.add(E.NCROWN, gSet);
  const pHh = G.perform(haldor);
  pHh.add(E.HC - .1, G.handOn(haldor, { side: 'R', of: haldor, spot: 'belt', hold: 30, pats: 2, lean: .03 }));   // (ha-crown: "patting his buckle")
  const UP = { headPitch: .3, headRoll: 0, headYaw: 0, tilt: 0, twist: 0, lean: .12, spine: .08 };   // (clip09.js:192: the kneeling man's head up to the throne)
  const kneelPose = (f, mark, ground) => A.collapse(f, { at: 0, kind: 'knees', from: REST, mark, stay: true, ground })(5);
  const kneeled = (f, mark, ground, top, k, t, life = null) => { const st = { ...REST, x: mark.x, z: mark.z, yaw: mark.yaw, y: ground };
    const p = k >= 1 ? (life ? life(t) : top) : k <= 0 ? st : A.blendPose(st, top, smoothK(k), f), r = A.resolve(f, {}, p);
    f.visible = true; act(f, { x: r.x, z: r.z, yaw: r.yaw, y: r.q.y ?? ground }, t, r.q); };
  let kneelSeed = 0;   // (FROZEN, B-42: a held kneel is one pose object every frame; cineActing.js idle() lays a breath, a weight shift and a glance over it, each man on his own seed, small as clip 12's wallPose)
  const kneeler = (f, mark, ground, at, dur = .7, v = {}) => { const top = { ...kneelPose(f, mark, ground), ...UP, ...v }; const life = A.idle(61 + 17 * kneelSeed++, { base: top, energy: .2, alive: .7, kinds: ['glance'], arms: .3 }); return t => kneeled(f, mark, ground, top, lin(t, at, at + dur), t, life); };
  // the court: BODY_ACTING II's four answers (bodyActingMoves.js:179, ANSWER = [7, 16, 11, 22] frames: never together; each ends in its own rest, :181), here six men about 7 frames apart, front to back,
  // each down in his own time with his own head and back (the front pair first: the hall's wave from the dais to the doors)
  const COURT = [[6.7, 31.0], [6.7, 33.2], [8.2, 31.1], [8.2, 33.1], [4.8, 30.4], [4.8, 33.8]];   // (the nave, both sides of the carpet; the braziers 3 m off)
  const OFF = [20, 13, 6, 0, 34, 27], DUR = [.7, .6, .75, .55, .8, .65];
  const VAR = [{ headPitch: .3, lean: .12 }, { headPitch: .22, lean: .16, spine: .1, headYaw: .08 }, { headPitch: .34, lean: .08, spine: .05, headRoll: .05 }, { headPitch: .18, lean: .2, spine: .12 },
    { headPitch: .28, lean: .1, spine: .06, headYaw: -.1 }, { headPitch: .25, lean: .14, spine: .09, headRoll: -.04 }];
  const kneels = court.map((f, i) => { const p = P(COURT[i][0], NAVE, COURT[i][1]); return kneeler(f, { x: p.x, z: p.z, yaw: EAST }, NAVE, E.HAIL + OFF[i] / 30, DUR[i], VAR[i]); });
  const N_KNEEL = E.NBACK + 2.5, kneelN0 = kneeler(noble0, { x: N3.x, z: N3.z, yaw: YK }, DAIS, N_KNEEL, .7, { headPitch: .22 });
  // Haldor: down on both knees on the step facing his court (0.7 s), up again on "Hail" (0.7 s); his head level, the grin to the hall
  const HK = { x: HA1.x, z: HA1.z, yaw: WEST }, HTOP = { ...kneelPose(haldor, HK, STEP3), headPitch: .06, headRoll: 0, headYaw: 0, tilt: 0, twist: 0, lean: .03, spine: .02 };
  function haldorAt(t) {
    const k = lin(t, E.HKNEEL, E.HKNEEL + .7) * (1 - lin(t, E.HRISE, E.HRISE + .7));
    if (k > 0) { haldor.visible = true; kneeled(haldor, HK, STEP3, HTOP, k, t); return; }
    const w = rH(t), y = stepY(w.x - GX), base = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y }; act(haldor, base, t, pHh.pose(t, base, { y }));
  }
  function crownAt(t) {
    crown.visible = true;
    const world = () => { if (crown.parent !== scene) scene.add(crown); crown.scale.copy(WS); };
    if (t < mPk.grab) { world(); crown.position.copy(CROWN_AT); crown.quaternion.identity(); }
    else if (t < E.NCROWN || !cNow) { world(); crown.position.copy(heldPos(t)); crown.quaternion.setFromAxisAngle(UPV, rN(t).yaw); }
    else if (t < mSet.crown) { world(); crown.position.copy(cNow.pos); crown.quaternion.copy(cNow.quat); }
    else { if (crown.parent !== haldor.head) haldor.head.add(crown); crown.position.copy(HOME.pos); crown.quaternion.copy(HOME.quat); crown.scale.copy(HOME.scale); }
  }
  function hallAt(t) {
    if (!C0 && !C0busy) { C0busy = true; hallAt(E.NCROWN - 1 / 60); C0 = heldPos(E.NCROWN - 1 / 60); C0busy = false; }   // (where the right fist holds it as both hands go up)
    tNow = t; infantry().army.draw([]);
    for (const o of [haldorA, ...cav, ...horses, cup, kettle0, bearer0, bearer2, ...props]) o.visible = false;
    haldor.visible = true; stain.visible = true; berries.visible = false; dent.visible = true;
    haldorAt(t);
    cNow = t >= E.NCROWN && C0 ? crownPath(t) : null;
    if (t < N_KNEEL) { const w = rN(t), base = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: DAIS }; noble0.visible = true; act(noble0, base, t, pN.pose(t, base, { y: DAIS })); }
    else kneelN0(t);
    kneels.forEach(k => k(t)); crownAt(t);
  }

  // ================================================================== Dryford (film time t)
  const hHA = EC.warhorse({ name: 'hHaldorA', coat: 'white' }), hCav = ['brown', 'chestnut', 'creamy'].map((coat, i) => EC.warhorse({ name: 'hCav' + i, coat }));
  const horses = [hHA, ...hCav]; for (const h of horses) { scene.add(h); h.visible = false; }
  const wxz = (x, z) => { const p = L(x, GY, z); return [p.x, p.z]; };
  // each horse's way (timeline.js RIDE: standing at the head of the road, the gallop, the skid to a stand), sampled every 0.25 s for cineRide's ridePath; Haldor's rears in the wreck
  const keysOf = o => { const k = [[E.GOH - 30, ...wxz(o.x0, o.z), { stop: true }], [o.go, ...wxz(o.x0, o.z)]]; const s1 = stopOf(o);
    for (let t = o.go + .25; t < s1 - .05; t += .25) k.push([t, ...wxz(xOf(o, t), o.z)]); k.push([s1, ...wxz(o.xs, o.z), { stop: true }], [END + 3, ...wxz(o.xs, o.z)]); return k; };
  const RIDERS = [[haldorA, hHA], [cav0, hCav[0]], [cav1, hCav[1]], [cav2, hCav[2]]].map(([f, h], i) => ({ f, h, o: RIDE[i],
    path: R.ridePath(keysOf(RIDE[i]), { horse: h, groundAt: () => GY, yaw0: WEST, skids: [[stopOf(RIDE[i]) - .75, stopOf(RIDE[i])]], rears: i ? [] : [{ at: E.REAR, up: 9, hold: 16, down: 7 }] }) }));
  let QH = 2.9; try { const m = R.mountMeasure(hHA); if (m?.head > 1.5) QH = m.head; } catch (e) { /* (the cast's warhorse without a ride measure: the test's 2.9 m) */ }
  const put = f => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, rest); };   // (clip08.js:101's, with no gesture)
  for (const r of RIDERS) r.m = R.createMount(r.h, r.f, put(r.f));
  // the blade upright in the fist each frame (clip12.js:176-179's swordUp, which turns a template's sword once for a fixed arm: here the fist is the IK's, so it is done after the pose)
  // render pass, 2026-12-17: the blade cleared of his head and chest: it leans out from the body (a roll of ROLL away from the rider's right, more while the fist hangs low by the thigh, where the arm hangs straight under the blade) and the fist is set OUT from the shoulder (FISTOUT m); Haldor only, the three riders' swords are as before
  const ROLL = .42, LOWROLL = .38, LOWLEAN = .28, FISTOUT = .1;
  const upright = (f, yaw, tilt = .22, roll = ROLL) => { const s = f.props?.sword ?? f.props?.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== f.handR) o = o.parent; if (o.parent !== f.handR) return;
    f.updateMatrixWorld(true); const inv = f.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv.multiply(new T.Quaternion().setFromEuler(new T.Euler(-tilt, yaw, -roll, 'YXZ')))); o.updateMatrixWorld(true); };
  // Haldor's sword: ARMY_RUSH S2's order (armyRushBattleFilm.js:594-603 orderMan: a breath low for 8 frames, straight up over the head in 3, held 13, down in 18) on "CHARGE!", from the carry before
  // his right shoulder (R.armedCarry, as clip14.js:388) and back to it; up again for the rear (5 frames), held. The fist is the mount's IK target (INVENTIONS IB-20: the test raises it on foot)
  const swordOf = t => { const c = E.CH, low = t < c + 3 / 30 ? 1 : 0;   // (the fist rests low on his thigh, the blade upright, until the order: the test's 'a breath low' held from the shot's start)
    const order = t < c ? 0 : t < c + 3 / 30 ? smoothK((t - c) * 10) : t < c + 16 / 30 ? 1 : 1 - smoothK(lin(t, c + 16 / 30, c + 34 / 30));
    return { low, up: max(order, smoothK(lin(t, E.REAR - 6 / 30, E.REAR - 1 / 30))) }; };
  function ridersAt(t) { for (const [i, r] of RIDERS.entries()) { const st = r.path.at(t); r.h.visible = r.f.visible = true; r.h.pose(st); const q = r.m.keys(st, { hands: 'left', path: r.path });
    const hw = q._seat.hipsW, s = r.f.baseScale ?? 1, f = fwdOf(st.yaw), rt = rightOf(st.yaw), carry = R.armedCarry(r.f, hw, st.yaw); let up = 0, roll = 0, lean = 0;
    if (!i) { const w = swordOf(t), low = hw.clone().addScaledVector(UPV, .14 * s).addScaledVector(rt, .44 * s).addScaledVector(f, .12 * s), high = hw.clone().addScaledVector(UPV, 1.42 * s).addScaledVector(rt, .26 * s).addScaledVector(f, .08 * s);
      q.ikR = carry.clone().addScaledVector(rt, FISTOUT * s).lerp(low, w.low).lerp(high.addScaledVector(rt, FISTOUT * s), w.up).toArray(); up = w.up; roll = ROLL + LOWROLL * w.low * (1 - w.up); lean = LOWLEAN * w.low * (1 - w.up); } else q.ikR = carry.toArray();
    r.m.put(q); upright(r.f, st.yaw, .22 - .18 * up + lean, roll); } }
  const sand = A.createDustInstanced(scene, { color: 0x8a7350, max: 900, life: .8, size: .55, opacity: .5 });
  for (const r of RIDERS) for (const e of R.dustEvents(r.path, { from: S.order - .5, to: END, amount: 1 })) sand.burst({ ...e, color: 0x8a7350 });
  // Luvale's column: the halted host stands as the camp's shots stand it (clip08.js:243, CROWD_SHOTS standing), then breaks and runs west (CROWD_SHOTS S7 fleeing, as clip17.js:204) at 5.6-6.5 m/s
  // (B-26), each man from where he stood: his fleeing slot is the one whose start is nearest his place, offset onto it, his turn and his first strides eased (no man jumps, none is culled: VANISH.md)
  const HALT = (([x, , z]) => [x, z])(sets.atL(33, GY, 0)), ROUT_AT = (([x, , z]) => [x, z])(sets.atL(17, GY, 0)), TAU0 = .35;
  const FLEE = { from: E.ROUT, at: ROUT_AT, fan: .15, own: .1, speed: [6.0, 6.5], y: GY };   // (narrower than the test's .45/.25: the column keeps ahead of Jasper's three; IB-21)
  let ROUTU = null, MAP = null;
  function routAt(t) { const I = infantry(), U = I.unit; ROUTU ??= { ...U, facing: [-1, 0] };
    const st = Camera.standing(U, min(t, E.ROUT), { y: GY, at: HALT, facing: [1, 0] });
    if (t <= E.ROUT) { I.army.draw(st.map((f, i) => ({ ...f, template: i % feet.length }))); return; }
    const f0 = Camera.fleeing(ROUTU, E.ROUT, FLEE);
    if (!MAP) { const used = new Set(); MAP = st.map(s => { let b = -1, bd = Infinity; f0.forEach((g, j) => { if (used.has(j)) return; const d = (g.x - s.x) ** 2 + (g.z - s.z) ** 2; if (d < bd) { bd = d; b = j; } }); used.add(b); return b; }); }
    const dt = t - E.ROUT, go = 1 - exp(-dt / TAU0), fl = Camera.fleeing(ROUTU, E.ROUT + dt - TAU0 * go, FLEE), k = smoothK(min(1, dt / .4));
    I.army.draw(st.map((s, i) => { const a = fl[MAP[i]], b = f0[MAP[i]], ox = s.x - b.x, oz = s.z - b.z;
      return { ...a, x: a.x + ox, z: a.z + oz, y: GY, yaw: s.yaw + angD(a.yaw, s.yaw) * k, speed: a.speed * go, stride: a.stride * go, ...(a.drop ? { drop: { ...a.drop, x: a.drop.x + ox, z: a.drop.z + oz } } : {}), template: i % feet.length, expr: 'fear' }; })); }
  // ---- the camp's things (INVENTIONS IB-16): trestle tables of the game's oak planks, an iron kettle and two clay cups on each. The first is the bowled tea-bearer's (his body takes it over), the
  // second stands at the edge of Haldor's lane (his horse's shoulder strikes it as he reins in); Jasper's own stands by the fire, untouched
  const planks = await blockTex('oak_planks.png'), wood = new T.MeshStandardMaterial({ map: planks, roughness: .85 }), iron = new T.MeshStandardMaterial({ color: 0x3a3d42, metalness: .55, roughness: .5 }), clay = new T.MeshStandardMaterial({ color: 0xe8e0cc, roughness: .7 });
  const box = (w, h, d, m, x, y, z, g) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  const table = () => { const g = new T.Group(); box(1.1, .07, .7, wood, 0, .72, 0, g); for (const [x, z] of [[-.48, -.28], [.48, -.28], [-.48, .28], [.48, .28]]) box(.07, .7, .07, wood, x, .35, z, g); scene.add(g); return g; };
  const kettle = () => { const g = new T.Group(); box(.24, .2, .24, iron, 0, .1, 0, g); box(.06, .05, .16, iron, 0, .14, -.18, g); box(.14, .04, .04, iron, 0, .24, 0, g); scene.add(g); return g; };
  const cupM = (s = 1) => { const g = new T.Group(); box(.08 * s, .1 * s, .08 * s, clay, 0, .05 * s, 0, g); scene.add(g); return g; };
  let seed = 4127; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // the bowled man (HORSE_RIDING VIII, horseRidingMoves.js:345-351): he stands at the edge of the lane, the horse's barrel half and 0.27 m off its line, facing the riders, a kettle hanging in his fist
  const B0z = DRY.LANE - ((R.MODEL?.barrelHalf ?? .32) * (RIDERS[0].path.size ?? 1.4) + .27), B0 = L(DRY.B0[0], GY, B0z);
  const ITEMS = [], props = [];
  for (const [i, [tx, tz, hit, v]] of [[DRY.B0[0], B0z - .78, DRY.T0HIT, [-.6, 1.5, -.9]], [...DRY.T1, DRY.T1HIT, [-2.4, 1.8, -2.4]], [...DRY.JTABLE, Infinity, [0, 0, 0]]].entries()) {
    const at = L(tx, GY, tz), tb = table(); props.push(tb);
    ITEMS.push({ o: tb, p0: at, hit, v, spin: [3 + 2 * rnd(), 0, 1.5 * rnd()], rest: [PI / 2, 0, .3], h: .35 });
    for (const [k, [dx, dz]] of [[-.25, 0], [.2, -.15], [.3, .18]].entries()) { const o = k ? cupM() : kettle(); props.push(o); ITEMS.push({ o, p0: at.clone().add(V(dx, .755, dz)), hit: hit + .04 + .03 * k, v: [-2 - 2 * rnd(), 2.6 + 1.2 * rnd(), -(1.6 + 1.4 * rnd())], spin: [8 * rnd(), 6 * rnd(), 8 * rnd()], rest: [PI / 2 * (rnd() > .5 ? 1 : 0), rnd() * PI, 0], h: k ? .04 : .1 }); }
    if (i === 2) props.at(-1).userData.jasper = true;
  }
  // each thing: still until struck; then thrown (gravity 9.8), tumbling, down onto the clay once with a small bounce, a short slide, and lying still (the same every frame it is asked for)
  const flown = (it, t) => { const u = t - it.hit, o = it.o; if (!(u > 0)) { o.position.copy(it.p0); o.rotation.set(0, 0, 0); return; }
    const [vx, vy, vz] = it.v, y0 = it.p0.y, g = 9.8, tl = (vy + sqrt(vy * vy + 2 * g * max(0, y0 - (GY + it.h * .4)))) / g;
    const uf = min(u, tl), slide = u > tl ? (1 - exp(-(u - tl) * 6)) * .35 : 0, bounce = u > tl ? .18 * max(0, sin(min(PI, (u - tl) * 9))) * exp(-(u - tl) * 4) : 0, k = min(1, u / (tl + .25));
    o.position.set(it.p0.x + vx * (uf + slide * .3), max(GY, y0 + vy * uf - g * uf * uf / 2) + bounce, it.p0.z + vz * (uf + slide * .3));
    o.rotation.set(it.spin[0] * uf * (1 - k) + it.rest[0] * k, it.spin[1] * uf * (1 - k) + it.rest[1] * k, it.spin[2] * uf * (1 - k) + it.rest[2] * k); };
  // ---- the bowled tea-bearer: SF.knockdown with the test's numbers (dist 1.9, apex .35, slide .5, air 10 frames: horseRidingMoves.js:349), thrown back and away from the lane over his own table;
  // he lies where he lands (rise: null) to the end of the clip. His kettle leaves his fist on the blow and flies with him
  const B0M = { x: B0.x, z: B0.z, yaw: EAST }, bearerLife = A.idle(47, { base: REST, energy: .25, alive: .7, kinds: ['glance'], arms: .3 }), rb0 = A.resolve(bearer0, B0M, bearerLife(E.TB));   // (alive until the blow: B-42, FROZEN)
  const knock = SF.knockdown(bearer0, { at: E.TB, from: [B0.x, B0.z], dir: [-.45, -.89], dist: 1.9, apex: .35, slide: .5, ground: GY, yaw: EAST, air: 10, from0: { x: rb0.x, z: rb0.z, yaw: rb0.yaw, y: GY, ...rb0.q } });
  const kettle0 = kettle(); let k0 = null;
  const bearerAt = t => { bearer0.visible = true; if (t < E.TB) { const r = A.resolve(bearer0, B0M, bearerLife(t)); act(bearer0, { x: r.x, z: r.z, yaw: r.yaw, y: GY }, t, r.q); return; } const { x, z, yaw, ...rest } = knock(t); act(bearer0, { x, z, yaw, phase: 0, stride: 0 }, t, rest); };
  const kettleIn = () => { const p = handOf(bearer0, 'R').sub(V(0, .25, 0)); kettle0.position.copy(p); kettle0.rotation.set(0, EAST, 0); };
  const kettle0At = t => { kettle0.visible = true; if (t < E.TB) { kettleIn(); return; }
    if (!k0) { bearerAt(E.TB - 1e-3); kettleIn(); k0 = { o: kettle0, p0: kettle0.position.clone(), hit: E.TB, v: [-3.0, 3.0, -1.4], spin: [7, 4, 6], rest: [PI / 2, 1, 0], h: .1 }; bearerAt(t); }
    flown(k0, t); };
  // ---- Jasper's cup: in his right hand at a carry (G.hold; the cup kit's cupFrame turns it in the fist), let go at E.DROP (A.dropPath), smashed at his feet (white dust, a few shards)
  const cup = cupM(1.3), CUP_ARM = [.05, -.3, .55], pJ2 = G.perform(jasper);
  G.hold(pJ2, S.order - .5, 'R', { arm: CUP_ARM }); pJ2.add(E.DROP, G.toRest(jasper, { side: 'R', from: { arm: CUP_ARM }, frames: 10 }));
  const shards = A.createDustInstanced(scene, { color: 0xe8e0cc, max: 160, life: .6, size: .35, opacity: .9 });
  // the three run west over the verge and the grass beside the road (CROWD_SHOTS C2's three: Galen first, moving before Jasper's line is out; the second tea-bearer from the fire), 5.6-6.4 m/s,
  // each at his own speed so that by the flee shot they run abreast (within a metre of one another along the way), 1.4-1.7 m apart across it: ARMY_RUSH S25's three at the lens
  const JD = L(36.6, GY, 4.9), GD = L(36.2, GY, 6.0), BD = L(38.6, GY, 6.8), JTO = L(-2.0, GY, 4.0), GTO = L(-3.0, GY, 6.0), BTO = L(-1.0, GY, 7.8), AIMR = L(70, GY, 1.6);
  const runner = (f, D, TO, at, v) => route([[S.order - .5, D.x, D.z, { yaw: yawTo(D, AIMR) }], [at, D.x, D.z, { yaw: yawTo(D, TO) }], [at + .45, D.x, D.z], [at + .45 + D.distanceTo(TO) / v, TO.x, TO.z]], { leg: f, turnTime: .45 });
  const rJ = runner(jasper, JD, JTO, E.JRUN, 6.15), rG = runner(galen, GD, GTO, E.GRUN, 5.6), rB = runner(bearer2, BD, BTO, E.BRUN, 6.4);   // (the column runs at 6.0-6.5 on headings within 0.25 rad of west, at least 5.81 m/s west, from 1 s before Jasper: it keeps 5 m or more ahead of the three, behind the flee lens)
  const mid3 = t => { const a = rJ(t), b = rG(t), c = rB(t); return { x: (a.x + b.x + c.x) / 3, z: (a.z + b.z + c.z) / 3 }; };
  const baseOf = w => ({ x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY });
  const jasperAt = t => { const base = baseOf(rJ(t)); jasper.visible = true; act(jasper, base, t, pJ2.pose(t, base, { y: GY })); };
  const galenAt = t => { galen.visible = true; act(galen, baseOf(rG(t)), t, { y: GY }); };
  const bearer2At = t => { bearer2.visible = true; act(bearer2, baseOf(rB(t)), t, { y: GY }); };
  const cupInHand = () => { const p = handOf(jasper, 'R').add(V(0, .07, 0)), q = G.cupFrame(jasper, 'R'); /* (first build: at .03 the fist hid it) */ return { pos: p, quat: q }; };
  let drop = null, smashT = null;
  const dropOf = t => { if (drop) return drop; jasperAt(E.DROP - .001); const from = cupInHand(); jasperAt(t); drop = A.dropPath({ from, at: E.DROP, ground: GY, dir: [.25, .4], frames: 9, far: .25 });
    smashT = E.DROP + 9 / 30; const p = drop(smashT + .01).pos; shards.burst({ t: smashT, kind: 'land', at: [p.x, GY + .02, p.z], dir: [0, 0], strength: .8, n: 16, low: .15, back: 0, size: .12, color: 0xe8e0cc }); return drop; };
  function cupAt(t) { if (t < E.DROP) { const c = cupInHand(); cup.visible = true; cup.position.copy(c.pos); cup.quaternion.copy(c.quat); return; } const d = dropOf(t)(t); cup.visible = !!d && t < smashT; if (d) { cup.position.copy(d.pos); cup.quaternion.copy(d.quat); } }
  function dryAt(t) {
    tNow = t; for (const o of [noble0, ...court, crown]) o.visible = false; dent.visible = false;
    routAt(t); ridersAt(t); jasperAt(t); galenAt(t); bearer2At(t); bearerAt(t); kettle0At(t); cupAt(t);
    for (const o of props) o.visible = true; for (const it of ITEMS) flown(it, t);
    sets.camp.update(t, { whistle: false }); sand.update(t); shards.update(t);
  }

  // ================================================================== the lenses (each a copy of its test scene's; the numbers that changed are in INVENTIONS IB-19..IB-21)
  const hW = t => RIDERS[0].path.at(t), STOPW = L(DRY.XS, GY, DRY.LANE);
  const cams = {
    // hall: from the nave behind the court, up the carpet to the dais: he strides up the steps, the noble lifts the crown off the cushion (both sharp: twoSharp in clip08.js)
    hall: pushIn(() => ({ pos: P(4.0, NAVE + 3.4, 36.2), look: P(12.6, DAIS + .8, 32.1), fov: 36, roll: 0 }), { from: S.hall, rate: .04 }),
    // crown: FACIAL_ACTING's two of different rank (S9) from the court's side, three-quarter on Haldor (25 degrees off his facing), the noble behind him and 0.47 m to the lens's right of him
    // (not between him and the lens; 40 degrees off the lens, so both his hands are seen, one each side of the crown), the crown over Haldor's head and down onto it. From above (2.8 m over the
    // dais, 5.8 m off, looking down 18 degrees): the noble's eyes stand over the crown, and the two windows behind the dais are above the picture (B-23 fix: one stood behind the crown)
    crown: pushIn(() => ({ pos: P(6.25, DAIS + 2.8, 34.5), look: P(11.65, DAIS + 1.05, 32.05), fov: 34, roll: 0 }), { from: S.crown, rate: .03 }),
    // kneel: FACIAL_ACTING S5's dolly (facialActingFilm.js:301 lineCam: along the line in its own time, at chest height, the look square to it, fov 30) behind the court's south side: the nobles near,
    // going down on "Hail" each on his beat, Haldor crowned beyond them on the step (the look turned 3 degrees to him: IB-19)
    kneel: t => { const u = smoothK(lin(t, S.kneel, S.hail)) * .7 + lin(t, S.kneel, S.hail) * .3, z = 35.0 - 1.6 * u;
      return Camera.fewSharp({ pos: P(1.2, NAVE + 2.2, z), look: P(11.0, NAVE + 2.4, z - 1.0), fov: 34, roll: 0 }, [headOf(court[1]), headOf(haldor)], { behind: 3 }); },
    // hail: from low in the nave on the carpet, through the kneeling court (soft, near) up at him on the step, pushed in through his line
    hail: pushIn(() => ({ pos: P(3.2, NAVE + 1.5, 32.1), look: P(11.5, DAIS + 1.0, 32.05), fov: 26, roll: 0 }), { from: S.hail, rate: .07 }),
    // order: ARMY_RUSH S2 `haldor` (armyRushBattleMoves.js:89 leaderCam, :119 its numbers d 4.3, h 1.2, up 2.1, side .4, fov 40, rate .3, roll .05) for a man on a horse: 5 m ahead of the horse's middle,
    // the lens at 1.5 m and the look at his chest, 7 m off, so the horse, the man and the raised sword are all in it (IB-20); it stays where it stood when the horse goes, so the horse comes at it
    // camp (rule 15/16, 2026-12-15): Dryford established after the six days' jump, ARMY_RUSH S1's `plan` (armyRushBattleMoves.js:114, highWide: high behind one side, looking down over the field to the other):
    // high over the tea camp's west end, the tables, kettles and Jasper's party below, the column at rest along the road, Qi's riders standing on the road beyond; a slow push (the camp's own pushIn)
    // (first build: from the south-west looking east the kept wheat strip (x 44..62, z -9..-7, B-24) stood in the middle of it and the riders were specks: now from east of the camp, high, looking west over the
    //  tables and the column at rest beyond, the strip behind the lens; the riders come in `order`. highWide's own sum: the lens from a to b, the look from la to lb, turning about the look at `turn` degrees a second (5, not 15: 2.4 s))
    camp: (() => { const a = [52, 8, 10], b = [50.5, 7.4, 9], la = [26, 1, 1.5], lb = [27, 1, 1.5], turn = 5;
      return t => { const k = smoothK(lin(t, S.camp, S.order)), Lk = [0, 1, 2].map(i => la[i] + (lb[i] - la[i]) * k), Pk = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), ang = turn * Math.PI / 180 * (t - S.camp), dx = Pk[0] - Lk[0], dz = Pk[2] - Lk[2], c = Math.cos(ang), s_ = Math.sin(ang);
        return { pos: L(Lk[0] + dx * c - dz * s_, GY + Pk[1], Lk[2] + dx * s_ + dz * c), look: L(Lk[0], GY + Lk[1], Lk[2]), fov: 40, roll: 0 }; }; })(),
    order: t => { const m = hW(min(t, E.GOH)), f = fwdOf(WEST), r = rightOf(WEST), k = max(.9, 7.0 - .3 * max(0, t - S.order));
      return Camera.fewLens({ pos: V(m.x + f.x * k + r.x * .4, GY + 1.5, m.z + f.z * k + r.z * .4), look: V(m.x, GY + 2.75, m.z), fov: 44, roll: .05 }, headOf(haldorA), { behind: 4.5 }); },
    // charge: ARMY_RUSH S7 `cavRide` (armyRushBattleMoves.js:153: travelCam beside and ahead, side -1, dist 2.4, height .64 and look .56 of the mounted head, fov 30, ahead 8.4, gain -.5, aim 1): the ride-out
    // at the lens, his riders behind him
    charge: (() => { const c = travelCam(hW, { side: -1, dist: 2.4, height: .64 * QH, lookUp: .56 * QH, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY, from: S.charge });
      return (t, k) => Camera.fewLens(c(t, k), headOf(haldorA), { behind: 9 }); })(),
    // rout: CROWD_SHOTS C1 (crowdShotsFilm.js:338-339: overTheMass from behind the riders, gaining on them, deepLens ahead; ARMY_RUSH S24 the same) for four riders: 6 m back closing to 4, 3.6 m up to 3.3
    // (just over their backs), the look 18-14 m ahead down the road into the camp and at the column running (low, so the fields are a band at the picture's sides: B-24; IB-21)
    rout: (() => { const massAt = t => { const p = hW(t); return { x: p.x, z: L(0, GY, .8).z, dir: [-1, 0] }; };
      const over = Camera.overTheMass(massAt, { at: S.rout, len: S.crash - S.rout, back: [7.5, 5.5], up: [3.8, 3.4], side: [0, 0], ahead: [16, 12], lookY: [1.5, 1.4], fov: 36, roll: [4, -2], ground: GY });
      return t => { const m = massAt(t); return Camera.deepLens(over(t), V(m.x - 16, GY + 1, m.z), 6); }; })(),
    // cup: Jasper from the front at the riders' side, knees to crown with the cup at the picture's middle (the subtitles cover its foot), let go and falling; Galen beside him; both sharp (fewSharp)
    cup: (() => { const c = pushIn(() => ({ pos: L(39.6, GY + 1.6, 6.4), look: L(36.6, GY + 1.4, 4.9), fov: 36, roll: 0 }), { from: S.cup, rate: .03 });
      return (t, k) => Camera.fewSharp(c(t, k), [headOf(jasper), headOf(galen)], { behind: 3 }); })(),
    // crash: HORSE_RIDING VIII `bowl8` (horseRidingMoves.js:555: impactCam, 4.6 m up the riders' way from the man and 3.4 m off on the side he is thrown to, at 1 m, looking at him and down the way,
    // fov 44; ARMY_RUSH S22 strikeBowl the same, focused on him): the horses come past the lens into the camp, the man over his table, the tables, kettles and cups flying (3.0 m off: IB-21)
    crash: (() => { const IMP = [{ t: E.TB, weight: 2, stop: 0, at: [B0.x, GY + 1.2, B0.z], dir: [-1, 0, -.6], by: haldorA.name, to: bearer0.name, res: 'hit' }];
      const c = impactCam(t => { const k = lin(t, S.crash, S.flee); return { pos: V(B0.x + 4.6 - .4 * k, GY + 1.0, B0.z - 3.0), look: V(B0.x - .6, GY + 1.2, B0.z + .2), fov: 44, roll: 0 }; }, IMP);
      return (t, k) => Camera.fewLens(c(t, k), headOf(bearer0), { behind: 8 }); })(),
    // flee: CROWD_SHOTS C2 (crowdShotsFilm.js:341-343: the cut lands on the man's face, held, and the lens whips out in 11 frames to a lens ahead of the three, giving ground a little slower than they come)
    // framed as ARMY_RUSH S25's three: the lens on their middle line 4.2 m ahead of them, knee-high, fov 44, the three abreast and spread across the picture, all sharp (fewSharp), the riders reined up soft
    // behind them (held 6 frames, not 2: his face reads first; IB-21)
    flee: (() => { const ahead3 = travelCam(mid3, { side: 1, dist: 0, height: .9, ground: GY, lookUp: 1.2, ahead: 4.2, gain: 0, aim: 1, fov: 44, tilt: 0, from: S.flee });
      const whip = whipIn(ahead3, { at: S.flee, frames: 11, hold: 6, from: () => frameFor(jasper, { size: 2.5, height: 'chest', side: 'frontRight', tilt: 9, fov: 30 }) });   // (from his right, the road's side: Galen runs at his left)
      return (t, k) => t < S.flee + 17 / 30 ? Camera.fewLens(whip(t, k), headOf(jasper), { behind: 7 }) : Camera.fewSharp(whip(t, k), [headOf(jasper), headOf(galen), headOf(bearer2)], { behind: 7 }); })(),
    // rear: ARMY_RUSH S23 `rear` (HORSE_RIDING S5's rear lens, horseRidingMoves.js:515, as S23 has it: from his right, 1.95 mounted heads off (S5: 1.55) closing a little, half a head up, the look at 0.74 of it;
    // here 1.6 heads off, and the look at 0.8, so the raised sword is in the picture: IB-21), low, so the field behind him is a strip under the sky
    rear: t => { const u = lin(t, S.rear, END), f = fwdOf(WEST), r = rightOf(WEST), s = STOPW, h = QH, side = (1.6 - .065 * u) * h;
      return Camera.fewLens({ pos: V(s.x + f.x * .2 * h + r.x * side, GY + .5 * h, s.z + f.z * .2 * h + r.z * side), look: V(s.x + f.x * .25 * h, GY + .8 * h, s.z + f.z * .25 * h), fov: 44, roll: 0 }, headOf(haldorA), { behind: 5 }); },
  };
  const toCourt = () => P(5, NAVE + 1.4, 32.1), toCamp = () => L(37, GY + 1.6, 3), toRiders = () => headOf(haldorA);
  const beats = [
    { who: 'haldor', t: S.hall, emotion: 'joy', amount: .6, look: () => headOf(noble0) },
    { who: 'noble0', t: S.hall, emotion: 'calm', amount: .5, look: () => crown.getWorldPosition(V()) },
    { who: 'haldor', t: E.HTURN + .4, emotion: 'smile', amount: .8, look: toCourt },
    { who: 'noble0', t: E.N_ARR, emotion: 'resolve', amount: .5, look: () => headOf(haldor) },
    { who: 'noble0', t: E.NCROWN, emotion: 'resolve', amount: .5, look: () => crown.getWorldPosition(V()) },
    { who: 'haldor', t: E.NCROWN + .5, emotion: 'smile', amount: 1, look: toCourt },   // (the grin: FACIAL_ACTING's smile, the mouth closed)
    { who: 'noble0', t: E.NBACK, emotion: 'calm', amount: .4, look: () => headOf(haldor) },
    // the order (armyRushBattleFilm.js:651's beats: fury a breath before, the shout on it, resolve after), a mocking grin before it; the rear, the shout again
    { who: 'haldorA', t: S.order, emotion: 'joy', amount: .8, look: toCamp },
    { who: 'haldorA', t: E.CH - .35, emotion: 'fury', amount: 1, blink: false, look: toCamp },
    { who: 'haldorA', t: E.CH - .05, emotion: 'shout', amount: 1, blink: false, look: toCamp },
    { who: 'haldorA', t: E.CH + .8, emotion: 'resolve', amount: .8, look: toCamp },
    { who: 'haldorA', t: E.REAR - .3, emotion: 'shout', amount: 1, blink: false, look: () => JTO.clone().setY(GY + 1.6) },
    { who: 'jasper', t: S.order, emotion: 'joy', amount: .3, look: () => AIMR.clone().setY(GY + 1.5) },
    { who: 'galen', t: S.order, emotion: 'calm', amount: .3, look: () => AIMR.clone().setY(GY + 1.5) },
    { who: 'bearer0', t: S.order, emotion: 'calm', amount: .3, look: () => AIMR.clone().setY(GY + 1.5) },
    { who: 'bearer2', t: S.order, emotion: 'calm', amount: .3, look: () => AIMR.clone().setY(GY + 1.5) },
    { who: 'jasper', t: S.cup - .3, emotion: 'surprise', amount: 1, look: toRiders },
    { who: 'jasper', t: E.JF - .05, emotion: 'fear', amount: 1.5, blink: false, look: toRiders },   // (terror: "He's ALIVE?!")
    { who: 'galen', t: S.cup, emotion: 'alarm', amount: .8, look: toRiders },
    { who: 'galen', t: E.GRUN, emotion: 'resolve', amount: .6, look: () => GTO.clone().setY(GY + 1.5) },
    { who: 'bearer2', t: S.cup, emotion: 'fear', amount: .9, look: toRiders },
    { who: 'bearer2', t: E.BRUN + .4, emotion: 'fear', amount: 1, look: () => BTO.clone().setY(GY + 1.5) },
    { who: 'jasper', t: E.JRUN, emotion: 'fear', amount: 1.2, look: () => JTO.clone().setY(GY + 1.5) },
    { who: 'bearer0', t: S.crash - .4, emotion: 'fear', amount: 1, blink: false, look: toRiders },
    { who: 'bearer0', t: E.TB, emotion: 'pain', amount: 1, blink: false, look: null },
  ];
  const faces = { camp: [], hall: ['haldor', 'noble0'], crown: ['haldor', 'noble0'], kneel: ['haldor'], hail: ['haldor', 'noble0'], order: ['haldorA'], charge: ['haldorA'], rout: [], cup: ['jasper', 'galen'], crash: ['bearer0', 'haldorA', 'jasper'], flee: ['jasper', 'galen', 'bearer2'], rear: ['haldorA'] };
  const subj = { camp: [jasper, galen], hall: [haldor, noble0], crown: [haldor, noble0], kneel: [haldor], hail: [haldor], order: [haldorA], charge: [haldorA], rout: [haldorA], cup: [jasper], crash: [bearer0, haldorA], flee: [jasper, galen], rear: [haldorA] };
  const sharp = { hall: [haldor, noble0], crown: [haldor, noble0] };
  const all = [noble0, ...court, haldorA, ...cav, bearer0, bearer2, ...horses, crown, cup, kettle0, ...props];
  return {
    cast: [noble0, ...court, haldorA, ...cav, bearer0, bearer2], actors: { noble0, haldorA, bearer0, bearer2 }, cams, beats, faces, subj, sharp, own: ['hail'],
    has: name => HALL.includes(name) || DRYFORD.includes(name), hall: name => HALL.includes(name),
    pose(name, t) { if (HALL.includes(name)) hallAt(t); else dryAt(t); },
    crownAt,   // (the throne flash under ja-tea4, 2026-12-15: before the pick-up the crown lies on the cushion)
    hide() { for (const o of all) o.visible = false; dent.visible = false; },
    debug: { noble0, court, haldorA, cav, bearer0, bearer2, horses, crown, cup, kettle0, RIDERS, ITEMS, mPk, mSet, kneels, rN, rH, rJ, rG, rB, RIM, QH, B0, knock, C0: () => C0, cNow: () => cNow, onHead, stepY, MAP: () => MAP },
  };
}
