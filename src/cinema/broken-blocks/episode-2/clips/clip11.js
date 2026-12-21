import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import { frameFor, framedShot, pushIn, shotKind, twoSharp, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as Camera from '../../../cineCrowdShots.js';
import { lensCull } from '../../../cineCrowd.js';
import * as AB from '../../../cineArmyBattle.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip11/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S as SH, SHOTS } from './clip11/timeline.js';
import { MIX, makeSound } from './clip11/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 11 (III.2, Corin's three questions). Round B-24 (2026-12-14, the user's notes; S/clips/clip11/ANNOTATED_STORY.md "Round B-24"): Qi's column marching on Luvale's highway (CROWD S10-S12: CS.marching over
// AB.makeUnit, three templates, as crowdShotsFilm.js:259-276 and clip 17's `out`; the flank riders by CS.riding; the banners and the upright swords as clip 12's), under a turning wide (CROWD B1) and a travelling
// lens (CAMERA travelCam); the user's window keeps the dust; captions name the palace and each new face (the story's labels); under each line the scene it names, every verb its kit's: the bread and the silk
// by ARM_ACTING G4's pickUp -> give -> take (armActingMoves.js:116-119), the offering by putDown and pray (G4, G11: armActingMoves.js:119, 186), the ruling by point (G2: armActingMoves.js:100), the bows as
// body keys (BODY), the people by CROWD A3 (crowdShotsFilm.js:186-193), the faces by faceScript (FACIAL S3/S6), the horse at the gate by the horse kit's standState (clip 12's standing horse).
// Kept: the lines and their order; the user's fixes of 2026-12-10 2 (s2 over Lucian's shoulder), 4 (l2 the vow) and 5 (the gate's faces, raised arms and sparkles); fix 1 (the host as a far line through
// the window) is replaced by the march, the window keeps the dust; fix 3 (t3, Lucian's face with no jamb) is replaced by the hall of judgement. Lucian keeps his cast look (the breastplate) in every scene.
// Hand-made (clips/INVENTIONS.md I11-1..I11-8): the carpet, the banners, the gate's leaves and bar, Corin's sheathed sword, the column's dust, the crowd's cheer, the two rooms, the folded silk.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const RW = (x, z) => [x + OX, z + OZ];
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
const smooth = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const NORTH = 0, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2, F_ = 1 / FPS;
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - Math.floor(s); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// which scene a time is in (a figure is posed where that scene puts it, and shown only there)
const GROUP = { march: 'march', palace: 'palace', host: 'window', wall: 'wall', store1: 'store', store2: 'store', people: 'people', temple: 'temple', judge1: 'judge', judge2: 'judge', g1: 'gate', g2: 'gate' };
const groupAt = t => GROUP[shotAt(t).name] ?? 'hall';

// ================================================================== the cast
const apron = (c, d) => ({ bodyFront: g => { g.r(1 / 8, 2 / 12, 6 / 8, 9 / 12, c); g.r(1 / 8, 2 / 12, 6 / 8, 1 / 12, d); }, bodySide: g => g.r(0, 5 / 12, 1, 1 / 12, d), bodyBack: g => g.r(0, 5 / 12, 1, 1 / 12, d) });
const stole = c => ({ bodyFront: g => g.r(3 / 8, 0, 2 / 8, 1, c), bodyBack: g => g.r(3 / 8, 0, 2 / 8, 1, c) });
const COATS = [apron('#7a5a32', '#5a4020'), stole('#6b3f86'), apron('#ece8e0', '#d4cec4'), apron('#3a3430', '#26211e'), { bodyFront: g => g.r(0, 0, 1, 1, '#e8e6dc'), bodyBack: g => g.r(0, 0, 1, 1, '#e8e6dc') }, { bodyFront: g => g.r(1 / 8, 0, 6 / 8, 1, '#3f7a46'), bodyBack: g => g.r(1 / 8, 0, 6 / 8, 1, '#3f7a46') }];
// (a cap or a hood on each: the game's villager has a bare skin cube at the back of its head, which reads as a block from behind)
const HEADS = [['#d8c070', '#4a3322'], ['#6b3f86', null], ['#ece8e0', '#3a2a1c'], ['#2c2826', '#2c2826'], [null, '#7a7468'], ['#3f7a46', '#3f7a46']];
const citizen = async (k, name = `cit${k}`) => { const f = await EC.gameMob('villager', { name, tall: .93 + (k % 3) * .02, legLen: .45, over: COATS[k] }); const [hw, hh, hd] = f.spec.head.size, [cap, hair] = HEADS[k];
  const box = (w, h, d, c, x, y, z, n) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.position.set(x, y, z); m.name = n; m.castShadow = true; f.head.add(m); };
  if (cap) box(hw + .04, .1, hd + .04, cap, 0, hh / 2 + .03, 0, 'cap'); if (hair) box(hw + .02, hh * .72, .05, hair, 0, hh * .1, hd / 2 + .02, 'hood'); return f; };
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [lucian, corin, ...crowd] = await Promise.all([
  K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' }),
  copy('luShield0', () => EC.luShield(0), 'c0'), copy('luSwordsman0', () => EC.luSwordsman(1), 'c1'), copy('luSwordsman0', () => EC.luSwordsman(2), 'c2'),
  copy('luSwordsman0', () => EC.luSwordsman(3), 'c3'), copy('luShield0', () => EC.luShield(1), 'c4'),
]);
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip'];
for (const f of [lucian, ...crowd]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;      // (the hall is at peace: nothing in a hand but what the story gives)
// Corin's copper sword stays sheathed at his right hip, hilt up, never drawn (INVENTIONS I11-3): the kit's sword on a belt at the hips, its blade down and back, in a dark leather sheath
const sword = corin.props.sword; corin.legR.add(sword); sword.position.set(0, 0, 0);   // (its hanging found on the thigh's frame first, then moved to the belt below)
{ let best = null; corin.updateMatrixWorld(true);
  for (const r of [[PI / 2, 0, 0], [-PI / 2, 0, 0], [0, 0, PI / 2], [0, 0, -PI / 2], [PI, 0, 0], [0, 0, 0]]) { sword.rotation.set(...r); corin.updateMatrixWorld(true); const b = new T.Box3().setFromObject(sword), o = sword.getWorldPosition(V(0, 0, 0)); const score = (b.max.y - b.min.y) + (o.y - (b.min.y + b.max.y) / 2); if (!best || score > best.score) best = { r, score }; }
  sword.rotation.set(...best.r); }
{ corin.updateMatrixWorld(true); const len = new T.Box3().setFromObject(sword).getSize(V(0, 0, 0)).y, h = Math.max(.2, len - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .7 })); sh.name = 'sheath';
  // (2026-12-16, the scout's WORN: hung straight down the right thigh, the blade's end stood 15 cm and the sheath's 26 cm in the floor through the whole clip. Now worn at the
  //  belt on the hips, angled back 43 degrees, as clip 23's Bors wears his (its sheathed(): the hilt 6 cm over the hip line beside the right thigh); it no longer swings with the thigh)
  const belt = new T.Group(); belt.name = 'swordBelt'; belt.position.copy(corin.legR.position).add(V(.17, .06, .01)); belt.rotation.set(-.75, 0, 0); corin.hips.add(belt);
  const r = sword.rotation.clone(); belt.add(sword); sword.position.set(0, 0, 0); sword.rotation.copy(r);
  sh.position.set(0, -.22 - h / 2, 0); belt.add(sh); }
const grip = () => sword.getWorldPosition(V(0, 0, 0)).add(V(0, .03, 0));
for (const f of [lucian, ...crowd]) for (const o of Object.values(f.props ?? {})) if (o && (o.parent === f.handR || o.parent === f.handL)) o.visible = false;   // (and the riding crop in Lucian's fist: no prop is in a hand unless the story gives it)
// the citizens before the crowd (CROWD A3's three, crowdShotsFilm.js:186-193): the people looking on (co-shake1), two of them the farmers of the hall of judgement (f0, f2), all three at the gate
const front = await Promise.all([0, 2, 5].map((k, i) => citizen(k, 'f' + i)));
// Lucian's horse at the gate (the horse kit's, chestnut as clips 12-15 give him; standing, saddled, riderless)
const hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: 1.68 }); scene.add(hLu);
// the three who lead Qi's column (CROWD D1, the B-28 round): a frontier captain who calls back to his men, the man on his right who lifts his shield to the call, the man on his left who looks back down the column;
// and the watchman on Luvale's wall who shades his eyes toward the dust (ARM_ACTING G5 shade), a full figure in the five's place w2
const [qiCapt, qiVan1, qiVan2, watch] = await Promise.all([copy('frontierCaptain0', () => EC.frontierCaptain(0), 'qiCapt'), copy('qiSwordsman0', () => EC.qiSwordsman(1), 'qiVan1'),
  copy('qiSwordsman0', () => EC.qiSwordsman(3), 'qiVan2'), copy('luSwordsman0', () => EC.luSwordsman(4), 'watch')]);
for (const k of HANDS_OFF) if (watch.props?.[k]) watch.props[k].visible = false;
for (const o of Object.values(watch.props ?? {})) if (o && (o.parent === watch.handR || o.parent === watch.handL)) o.visible = false;
for (const k of ['sword', 'weapon']) if (qiVan1.props?.[k]) qiVan1.props[k].visible = false;
const VANF = [qiCapt, qiVan1, qiVan2];
const cast = [lucian, corin, ...crowd, ...front, ...VANF, watch];
const story = { id: 'broken-blocks-2-clip11', subsEndAtCut: true, title: '临淄', englishTitle: "Corin's Three Questions", noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.march + 4.2, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { lucian: live(81, REST, .05), corin: live(82, REST, .02) };
crowd.forEach((c, i) => { idle['c' + i] = live(90 + i, A.addPose(REST, { lean: (i % 2 ? .01 : -.01), tilt: (i - 2) * .01 }), .035 + .01 * (i % 3)); });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
let tNow = 0;

// ================================================================== places and routes (hall marks: the door x -29.5, z -12 (wall -12..-11); the crowd flanks it)
const DOOR = { x: -29.5, z: -12.45 }, STOPL = { x: -29.5, z: -14.15 };
const rt = (t, x, z, yaw) => [t, W2(x, z).x, W2(x, z).z, ...(yaw !== undefined ? [{ yaw }] : [])];
const wL = route([rt(0, STOPL.x, -25.2, SOUTH), rt(E.WALK, STOPL.x, -25.2, SOUTH), rt(E.STOP, STOPL.x, STOPL.z), rt(E.STOP + .4, STOPL.x, STOPL.z, SOUTH), rt(END, STOPL.x, STOPL.z, SOUTH)], { leg: lucian });
const C0 = { x: -26.3, z: -15.6 }, YAW1 = 2.06;
const wC = route([rt(0, C0.x, C0.z, NORTH), rt(E.OUT, C0.x, C0.z, NORTH), rt(E.OUT + .35, C0.x, C0.z, YAW1), rt(E.BLOCK - .45, DOOR.x, DOOR.z), rt(E.BLOCK, DOOR.x, DOOR.z, NORTH), rt(END, DOOR.x, DOOR.z, NORTH)], { leg: corin });
const STAND = [[-34.6, -16.0, NORTH], [-33.2, -17.6, NORTH], [-25.5, -16.9, NORTH], [-23.7, -18.0, NORTH], [-26.6, -18.4, NORTH]];
const wX = [
  route([rt(0, ...STAND[0].slice(0, 2), NORTH), rt(E.OUT + .5, ...STAND[0].slice(0, 2), NORTH), rt(E.OUT + 1.2, -35.0, -16.7)], { leg: crowd[0] }),                       // c0 steps back
  route([rt(0, ...STAND[1].slice(0, 2), NORTH), rt(END, ...STAND[1].slice(0, 2), NORTH)], { leg: crowd[1] }),                                                          // c1 glances at c0
  route([rt(0, ...STAND[2].slice(0, 2), NORTH), rt(E.OUT + .8, ...STAND[2].slice(0, 2), NORTH), rt(E.OUT + 1.3, ...STAND[2].slice(0, 2), 1.15), rt(END, ...STAND[2].slice(0, 2), 1.15)], { leg: crowd[2] }),   // c2 turns to look
  route([rt(0, ...STAND[3].slice(0, 2), NORTH), rt(END, ...STAND[3].slice(0, 2), NORTH)], { leg: crowd[3] }),                                                          // c3 lowers his head
  route([rt(0, ...STAND[4].slice(0, 2), NORTH), rt(E.OUT + 1.0, ...STAND[4].slice(0, 2), NORTH), rt(E.OUT + 1.6, ...STAND[4].slice(0, 2), .5), rt(END, ...STAND[4].slice(0, 2), .5)], { leg: crowd[4] }),     // c4 turns, leaning in
];
// the scenes' marks (local x, z, yaw): the storehouse (Lucian before his table, the captains facing him), the temple (before the altar), the hall of judgement (its north end), the street (the people), the gate
const STORE = { lucian: [-78.55, 47.2, SOUTH], c1: [-79.15, 48.55, NORTH], c2: [-77.95, 48.7, NORTH], c3: [-78.55, 49.9, NORTH] };
const TEMPLE = [-64.0, 47.35, NORTH];
const JUDGE = { lucian: [-29.5, -28.4, SOUTH], f0: [-31.4, -25.5, NORTH - .35], f2: [-27.6, -25.5, NORTH + .35] };   // (the two before him, apart, turned a little to each other)
const PEOPLE = [[-39.9, -2.2, NORTH + .06], [-38.5, -1.8, NORTH], [-37.1, -2.3, NORTH - .06]];
const FRONT = [[-21.0, -.6, EAST + .1], [-21.3, .5, EAST - .05], [-20.9, 1.6, EAST - .12]], CHEER_D = [.05, .32, .6];
const HORSE_AT = [-34.8, 1.5];
const toCor = () => headOf(corin), toLuc = () => headOf(lucian);
const stand = (f, perf, idl, [lx, lz, yaw], t, y = F) => { const [x, , z] = at(lx, y, lz), w = { x, z, yaw }; act(f, { ...w, y }, t, perf.pose(t, w, { ...idl(t), y })); };

// ================================================================== the things the hands give (ARM_ACTING G4's bread, the game's item stood as armActingFilm.js:112-115 stands it; the folded silk, I11-8)
const standItem = (geometry, size) => { geometry.rotateX(PI / 4); geometry.rotateY(PI / 2); geometry.center(); geometry.computeBoundingBox(); const b = geometry.boundingBox, k = size / max(b.max.x - b.min.x, b.max.y - b.min.y); geometry.scale(k, k, 1); return geometry; };   // (armActingMoves.js:270)
const item = async (name, size) => { const g = await createMinecraftSword(null, name, { length: 1, depth: .05, metalness: 0, roughness: .9 }); const mesh = g.children[0]; standItem(mesh.geometry, size); mesh.removeFromParent(); mesh.castShadow = true; const grp = new T.Group(); grp.add(mesh); scene.add(grp); return grp; };
const [bread, ...loaves] = await Promise.all([0, 1, 2, 3].map(() => item('bread', .3)));
const offering = await item('wheat', .36);
const silkMat = new T.MeshStandardMaterial({ map: sets.silkTex, roughness: .7 });
const bolt = () => { const m = new T.Mesh(new T.BoxGeometry(.34, .075, .24), silkMat); m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); scene.add(g); return g; };
const silk = bolt(), silk0 = bolt();
const FLAT = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), QY = a => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const BREAD_REST = P(-79.2, F + 1.03, 47.5), BREAD_AT = P(-79.2, F + 1.115, 47.5), SILK_REST = P(-79.25, F + 1.115, 46.95), SILK_AT = P(-79.25, F + 1.17, 46.95);
const MEET1 = P(-78.85, F + 1.26, 47.85), MEET2 = P(-78.3, F + 1.26, 47.95), OFFER_REST = P(-64.05, F + 1.035, 46.72), OFFER_AT = P(-64.05, F + 1.12, 46.72);
[[-79.6, 47.8, .5], [-79.55, 46.3, -.3], [-79.75, 47.15, 1.2]].forEach(([x, z, a], i) => { loaves[i].position.copy(P(x, F + 1.03, z)); loaves[i].quaternion.copy(QY(a)).multiply(FLAT); });
silk0.position.copy(P(-79.35, F + 1.04, 46.9)); silk0.quaternion.copy(QY(.12));

// ================================================================== Lucian's gestures
const pL = G.perform(lucian), pC = G.perform(corin), pX = crowd.map(c => G.perform(c)), pF = front.map(f => G.perform(f));
const spotKey = (name, side, f, o = {}) => ({ f, spot: name, of: lucian, side, gap: .035, ...o });
const tug = (name, side, f0) => { const h = { palm: 'in' }; return [spotKey(name, side, f0 + 11, { ease: 'inout', bow: .1, hand: h }), spotKey(name, side, f0 + 17, { off: [0, -.05, 0], ease: 'soft', bow: 0, hand: h }), spotKey(name, side, f0 + 23, { ease: 'in', bow: 0, hand: h }), spotKey(name, side, f0 + 29, { off: [0, -.05, 0], ease: 'soft', bow: 0, hand: h }), spotKey(name, side, f0 + 35, { ease: 'in', bow: 0, hand: h })]; };
const gBuckle = { L: [{ f: 0, rest: true }, ...tug('belly', 'L', 0), { f: 48, rest: true, ease: 'inout', bow: .06, poleLead: 2 }], R: [{ f: 3, rest: true }, ...tug('sternum', 'R', 3), { f: 50, rest: true, ease: 'inout', bow: .06, poleLead: 2 }], marks: { tug1: 17, tug2: 29, end: 50 }, frames: 50 };
pL.add(E.WALK + .2, gBuckle);
// a bow (BODY: the trunk and the head go down together, the arms stay as they are), held, then up
const BOW = (deep = 1, hold = 12) => { const v = { lean: .26 * deep, spine: .12 * deep, headPitch: -.16 * deep }; return { body: [{ f: -3, v: {} }, { f: 10, v, ease: 'inout' }, { f: 10 + hold, v }, { f: 22 + hold, v: {}, ease: 'inout' }], marks: { down: 10, up: 10 + hold }, frames: 22 + hold }; };
// lu-answer1, the storehouse (ARM_ACTING G4, armActingMoves.js:116-119: pickUp -> give -> take): the loaf to the first captain, who bows; the folded silk to the second, who bows
const CARRY = [.02, -.5, .5], m = {};
m.pick1 = pL.add(E.PICK1, G.pickUp(lucian, { side: 'R', at: BREAD_AT, lean: .12, carry: CARRY }));
m.give1 = pL.add(m.pick1.carried + .05, G.give(lucian, { side: 'R', to: MEET1, turn: -.12, lean: .03, look: () => G.spot(crowd[1], 'nose', { by: lucian }), lookAmt: .6, from: { arm: CARRY } }));
m.pick2 = pL.add(E.PICK2, G.pickUp(lucian, { side: 'R', at: SILK_AT, lean: .12, carry: CARRY }));
m.give2 = pL.add(m.pick2.carried + .05, G.give(lucian, { side: 'R', to: MEET2, turn: .25, lean: .03, look: () => G.spot(crowd[2], 'nose', { by: lucian }), lookAmt: .6, from: { arm: CARRY } }));
// lu-answer2, the temple (G4 putDown, G11 pray: armActingMoves.js:119, 186): the offering in his hand, set on the altar, the hands together, the head bowed
G.hold(pL, E.HOLD, 'R', { arm: CARRY });
m.put = pL.add(E.PUT, G.putDown(lucian, { side: 'R', at: OFFER_AT, from: { arm: CARRY }, lean: .12 }));
m.pray = pL.add(E.PRAY, G.pray(lucian, { hold: 30, bow: .34 }));
// the vow (2026-12-10, the user's fix 4): the right forearm upright, the hand above head height BESIDE the head, the elbow out at about shoulder height, the flat of the hand turned to Corin
const sideOf = (f, x) => { f.updateMatrixWorld(true); return V(x, 0, 0).applyQuaternion(f.getWorldQuaternion(new T.Quaternion())); };
const vow = () => headOf(lucian).add(sideOf(lucian, .34)).add(V(0, .3, 0)).add(sideOf(lucian, 0).add(V(0, 0, -.06).applyQuaternion(lucian.getWorldQuaternion(new T.Quaternion()))));
const VOW = { world: vow, elbow: 'out', hand: { palm: 'fwd' } };
const OATH = { R: [{ f: 0, rest: true }, { f: 16, ...VOW, ease: 'inout', bow: .06 }, { f: 86, ...VOW, live: .003 }, { f: 102, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
  body: [{ f: -6, v: {} }, { f: 12, v: { lean: -.02, headPitch: -.03, look: toCor, lookAmt: .8 }, ease: 'inout' }, { f: 86, v: { lean: -.02, look: toCor, lookAmt: .8 } }, { f: 102, v: {}, ease: 'inout' }], marks: { up: 16, down: 86, end: 102 }, frames: 102 };
pL.add(E.OATH - .1, OATH);
// lu-answer3, the hall of judgement: he leans in to hear each farmer in turn, then rules (ARM_ACTING G2 point, armActingMoves.js:100) at the one in the right
const handW = (f, s) => { f.updateMatrixWorld(true); return f['hand' + s].getWorldPosition(V(0, 0, 0)); };
const speaker = () => (tNow < E.A3 + 1.45 ? handW(front[0], 'R') : tNow < m.fp1.end ? handW(front[2], 'L') : tNow < m.fp2.end ? handW(front[2], 'R') : headOf(front[0]));   // (his eyes go from one pointing hand to the other)
pL.add(E.LEAN, { body: [{ f: -6, v: {} }, { f: 14, v: { lean: .12, spine: .04, headPitch: -.05, look: speaker, lookAmt: .85 }, ease: 'inout' }, { f: 140, v: { lean: .12, spine: .04, headPitch: -.05, look: speaker, lookAmt: .85 } }, { f: 154, v: {}, ease: 'inout' }], marks: { in: 14, end: 154 }, frames: 154 });
const chestOf = f => () => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, -.45, 0)); };
m.point = pL.add(E.POINT, G.point(lucian, { side: 'R', at: chestOf(front[0]), hold: 40, lean: .05 }));
function lucianAt(t, g) {
  if (g === 'store') return stand(lucian, pL, idle.lucian, STORE.lucian, t);
  if (g === 'temple') return stand(lucian, pL, idle.lucian, TEMPLE, t);
  if (g === 'judge') return stand(lucian, pL, idle.lucian, JUDGE.lucian, t);
  const w = wL(t); act(lucian, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, pL.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idle.lucian(t), y: F }));
}

// ================================================================== Corin's: the head shakes, the hand on the grip
const shake = () => ({ body: [{ f: -4, v: {} }, { f: 3, v: { headYaw: .5 }, ease: 'inout' }, { f: 12, v: { headYaw: -.5 }, ease: 'inout' }, { f: 21, v: { headYaw: .5 }, ease: 'inout' }, { f: 30, v: { headYaw: -.4 }, ease: 'inout' }, { f: 39, v: { headYaw: 0 }, ease: 'inout' }, { f: 46, v: {} }], marks: { end: 46 }, frames: 46 });
pC.add(E.SHAKE1, shake()); pC.add(E.SHAKE2, shake());
const mGrip = pC.add(E.GRIP - .4, { R: [{ f: 0, rest: true }, { f: 12, world: grip, ease: 'inout', bow: .08, drag: .4, hand: { palm: 'in' } }, { f: 17, world: grip, ease: 'land', bow: 0, drag: 0, hand: { palm: 'in' } }, { f: 24, world: grip, off: [0, -.012, 0], ease: 'soft', bow: 0, drag: 0, hand: { palm: 'in' } }, { f: 120, world: grip, drag: 0, hand: { palm: 'in' } }, { f: 136, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
  body: [{ f: -6, v: {} }, { f: 12, v: { lean: .03, look: toLuc, lookAmt: .6 }, ease: 'inout' }, { f: 120, v: { lean: .03, look: toLuc, lookAmt: .6 } }, { f: 136, v: {}, ease: 'inout' }], marks: { on: 17, end: 136 }, frames: 136 });
function corinAt(t) { const w = wC(t); act(corin, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, pC.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idle.corin(t), y: F })); }

// ================================================================== the five in the hall answer Corin's step (c0 steps back, c1 glances at c0, c2 turns to look, c3 lowers his head, c4 leans in); three of them are the captains of the storehouse
const gaze = (to, amt, hold, extra = {}) => ({ body: [{ f: -6, v: {} }, { f: 8, v: { look: to, lookAmt: amt, ...extra }, ease: 'inout' }, { f: 8 + hold, v: { look: to, lookAmt: amt, ...extra } }, { f: 20 + hold, v: {}, ease: 'inout' }], marks: {}, frames: 20 + hold });
pX[1].add(E.OUT + .5, gaze(() => headOf(crowd[0]), .85, 40));
pX[3].add(E.OUT + .7, { body: [{ f: -6, v: {} }, { f: 10, v: { headPitch: -.25, lean: .03 }, ease: 'inout' }, { f: 110, v: { headPitch: -.25, lean: .03 } }, { f: 130, v: { headPitch: -.06 }, ease: 'inout' }], marks: {}, frames: 130 });
pX[4].add(E.OUT + 1.8, { body: [{ f: -6, v: {} }, { f: 12, v: { lean: .14, look: toLuc, lookAmt: .8 }, ease: 'inout' }, { f: 70, v: { lean: .14, look: toLuc, lookAmt: .8 } }, { f: 90, v: { lean: .04 }, ease: 'inout' }], marks: {}, frames: 90 });
m.take1 = pX[1].add(m.give1.taken - 16 * F_, G.take(crowd[1], { side: 'R', at: MEET1, off: [.11, 0, .03], lean: .04, carry: CARRY }));
pX[1].add(m.take1.carried + .05, BOW(.6, 12));     // (a shallower bow: he stands near the Duke)
pX[1].add(m.take1.carried + 1.25, G.toRest(crowd[1], { side: 'R', from: { arm: CARRY }, frames: 16 }));
m.take2 = pX[2].add(m.give2.taken - 16 * F_, G.take(crowd[2], { side: 'L', at: MEET2, off: [.1, 0, .03], lean: .04, carry: CARRY }));
pX[2].add(m.take2.carried + .05, BOW(1, 10));
pX[2].add(m.take2.carried + 1.2, G.toRest(crowd[2], { side: 'L', from: { arm: CARRY }, frames: 14 }));
function crowdAt(i, t, g) {
  if (g === 'store' && i >= 1 && i <= 3) return stand(crowd[i], pX[i], idle['c' + i], STORE['c' + i], t);
  const w = wX[i](t); act(crowd[i], { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, pX[i].pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idle['c' + i](t), y: F }));
}

// ================================================================== the citizens before the crowd: the people looking on; the two farmers (they argue in turn, f2 bows to the ruling); the cheer at the gate
const idleF = front.map((f, i) => live(120 + i, A.addPose(REST, { lean: .02 * (i - 1) }), .04));
// the quarrel over a field's boundary (B-28, the OPPS list's row 2: ARM_ACTING II's points, skillTests/armActingMoves.js:100-101: the head first, the arm out straight on the line to a far thing, a near thing jabbed):
// the first farmer points out through the hall's east windows at the field; the second jabs at him, then points at the same field
const FIELD = P(40, F + 1.5, -22);
m.fp0 = pF[0].add(E.A3 + .15, G.point(front[0], { side: 'R', at: FIELD, hold: 26, lean: .05 }));
m.fp1 = pF[2].add(E.A3 + 1.45, G.point(front[2], { side: 'L', at: chestOf(front[0]), jab: true, hold: 14 }));
m.fp2 = pF[2].add(m.fp1.end + .05, G.point(front[2], { side: 'R', at: FIELD, hold: 20, lean: .05 }));
pF[2].add(E.BOWF, BOW(1.15, 26));
front.forEach((f, i) => { pF[i].add(E.CHEER + CHEER_D[i], G.cheer(f, { side: i % 2 ? 'L' : 'R', hold: 30 + 6 * i })); pF[i].add(E.CHEER + CHEER_D[i] + 3.4, G.cheer(f, { side: i % 2 ? 'R' : 'L', hold: 40 })); });
function frontAt(i, t) {
  if (ON.people(t)) return stand(front[i], pF[i], idleF[i], PEOPLE[i], t);
  if (ON.judge(t)) { if (i !== 1) stand(front[i], pF[i], idleF[i], JUDGE['f' + i], t); return; }
  const [lx, lz, yaw] = FRONT[i], [x, , z] = at(lx, F, lz), w = { x, z, yaw }; act(front[i], { ...w, y: F }, t, pF[i].pose(t, w, { ...idleF[i](t), y: F }));
}
// Lucian's horse, standing at the gate (clip 12's standing horse: it breathes, its ears and tail go; it blows at the cut and tosses its head at the roar)
const bump = (t, a, len) => (t < a || t > a + len ? 0 : sin(PI * (t - a) / len));
function horseAt(t) { const [x, , z] = at(HORSE_AT[0], F, HORSE_AT[1]), st = R.standState(1.68, { x, z, yaw: EAST, G: F }); st.t = t; const b = bump(t, SH.g1 + .6, 1.0) + bump(t, E.CHEER + 2.5, 1.1);
  st.neck = .72 + .025 * sin(t * 1.3) - .06 * b; st.headDown = .56 + .05 * sin(t * .8) + .3 * b; st.headYaw = .1 * sin(t * .37) + .14 * b * sin(t * 26);
  st.ears = [.12 + .25 * max(0, sin(t * 1.9)) + .4 * b, .12 + .25 * max(0, sin(t * 2.3 + 3)) + .4 * b]; st.tailSide = .28 * sin(t * 2.1); st.tail = [.2 + .06 * sin(t * 1.1), -.2, -.12]; hLu.pose(st); }

// ================================================================== Qi's column on the highway (CROWD S10-S12, crowdShotsFilm.js:259-276; clip 17's `out`): CS.marching over AB.makeUnit, three templates of the cast's Qi swordsman,
// the banners in the bearers' fists (clip 12's), the flank riders by CS.riding with their swords upright in the fist (clip 12's swordUp, B-12). The templates are plain copies (no floor light, merged: clip 12's
// and clip 17's draws fix), so the crowd draws in few calls; createSurfacedArmy puts the floor back on the merged crowd.
const plainFor = (cached = new Map()) => mt => { if (!mt?.isMeshStandardMaterial || mt.transparent || mt.alphaTest || (mt.emissiveMap && !mt.userData.surfaceFloor)) return mt;
  if (!cached.has(mt)) { const mat = mt.clone(); mat.normalMap = null; mat.roughnessMap = null; if (mt.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(mt, mat); } return cached.get(mt); };
const plain = (root, make = plainFor()) => { root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return root; };
const SC = [.7, .85, .32];
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const swordArm = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const CARRY_B = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const qiArmy = async (makers, n, { keep = [], army = {}, prep = null, shadow = true } = {}) => {
  const templates = await Promise.all(makers), make = plainFor();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon', 'bow', 'mace']) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
    plain(template, make);
    for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {}); prep?.(template);
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['grim'], ...army });
  for (const mesh of meshes) { mesh.frustumCulled = false; if (!shadow || mesh.geometry?.type === 'PlaneGeometry') mesh.userData.casts = false; }   // (the face's flat parts and the few bearers cast no shadow: the march's draws)
  return { army: a, templates, meshes };
};
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return plain(h); };
const qiFoot = await qiArmy([0, 1, 3].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'tplQi' + k)), 110, { keep: ['shield', 'sword', 'weapon'] });
const qiFootB = await qiArmy([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplQiBearer')], 8, { keep: ['shield', 'banner'], prep: uprightFor(CARRY_B.foot), shadow: false });
const qiCav = await qiArmy([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplQiCav')], 26, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const qiCavB = await qiArmy([withBanner('qiCavalry0', () => EC.qiCavalry(1), 'tplQiCavB', { h: 3.4, below: .22 })], 4, { keep: ['banner'], prep: uprightFor(CARRY_B.horse), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const HOSTS = [qiFoot, qiFootB, qiCav, qiCavB];
const headX = t => E.HEAD0 - E.MARCH * t;                                           // the column's first rank (local x)
const ROAD = Camera.pathOf(Array.from({ length: 116 }, (_, i) => RW(200 - 2 * i, 0)));   // the highway west to the gate (s: metres west of local x 200)
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };                          // crowdShotsFilm.js:161
const COL = AB.makeUnit({ id: 'qiCol', side: 'enemy', rows: 26, cols: 4, anchor: [0, 0], facing: [-1, 0], spacing: 1.25, rowGap: 1.6, jitter: .1, seed: 61, knots: noKnots });   // crowdShotsFilm.js:262 (26 ranks of its 54)
const isBearer = key => { const n = +key.split(':')[1], r = Math.floor(n / 4), c = n % 4; return r % 6 === 1 && c === (r % 12 === 1 ? 1 : 2); };
const FILES = [-5.4, 5.4].map((z, k) => ({ z, unit: AB.makeUnit({ id: 'qiFile' + k, side: 'enemy', kind: 'horse', rows: 12, cols: 1, anchor: [0, 0], facing: [-1, 0], spacing: 2, rowGap: 3.5, jitter: .12, seed: 71 + k, knots: noKnots }) }));
const fileKeys = z => [[-20, ...RW(E.HEAD0 + 1 + 20 * E.MARCH, z)], [40, ...RW(E.HEAD0 + 1 - 40 * E.MARCH, z)]];
function hostLists(t) {
  const foot = Camera.marching(ROAD, COL, 200 - headX(t), t, { y: F, speed: E.MARCH, t0: -4 }).map(f => ({ ...f, y: F, expr: 'grim' }));
  const footB = foot.filter(f => isBearer(f.key)).map((f, j) => ({ ...f, armR: CARRY_B.foot[0] + .028 * sin(t * 1.3 + j), elbowR: CARRY_B.foot[1], armRz: CARRY_B.foot[2] }));
  const riders = FILES.flatMap(({ z, unit }) => Camera.riding(unit, fileKeys(z), t, { y: F, size: 1.68 }).map((f, j) => ({ ...f, y: F, expr: 'stern', stride: .45, gallop: 0, row: j })));
  return { footA: foot.filter(f => !isBearer(f.key)), footB, cavA: riders.filter(f => f.row > 0).map((f, j) => ({ ...f, ...swordArm(j) })), cavB: riders.filter(f => f.row === 0).map(f => ({ ...f, armR: CARRY_B.horse[0], elbowR: CARRY_B.horse[1], armRz: CARRY_B.horse[2] })) };
}
function drawHost(t, on, far = false) {     // (far: from the window and the wall the column is a line under its dust: the foot only, no shadows cast, so the frame stays in its draws)
  if (!on) { for (const h of HOSTS) { h.army.draw([]); for (const mh of h.meshes) mh.visible = false; } return; }
  const L = hostLists(t), lists = [L.footA, L.footB, L.cavA, L.cavB];   // (every man of the column drawn wherever a lens can see him: B-27)
  HOSTS.forEach((h, k) => { h.army.draw(lists[k]); for (const mh of h.meshes) { mh.visible = lists[k].length > 0; mh.castShadow = !far && mh.userData.casts !== false; } });
}
// the dust the column raises, a broad low cloud over it seen from far (the window, the wall: INVENTIONS I11-4, the game's dust puffs)
const dust = A.createDustInstanced(scene, { color: 0xc9b48c, max: 7000, life: 3.6, size: 30, opacity: .5 });
for (let t = 4.0; t <= 18.4; t += .3) for (let b = 2; b <= 44; b += 6) for (const zz of [-4.5, 0, 4.5]) {
  const lx = headX(t) + b, lz = zz + (b % 4) * .5; dust.burst({ t, kind: 'skid', at: [...at(lx, F + .5, lz)], dir: [1, 0], strength: 1.2, n: 5, low: 14, size: 1 }); }
const colMark = new T.Object3D(); scene.add(colMark);
// the three before the column (CROWD D1, skillTests/crowdShotsFilm.js:261-275, the names changed, not the calls): nine metres ahead of the first rank, walking with it; the call at E.CALL
const VAN_GAP = 9, vanX = t => headX(t) - VAN_GAP, tDv = [-4, SH.ca1 + 2];
const VAN = [[qiCapt, 0, 0], [qiVan1, -1.6, -.7], [qiVan2, 1.65, -.5]].map(([fig, side, back]) => ({ fig, go: route([rt(tDv[0], vanX(tDv[0]) - back, side), rt(tDv[1], vanX(tDv[1]) - back, side)], { leg: fig }) }));
const T_CALL = E.CALL, bob = (w, k = 1) => sin((w.phase ?? 0) - .35) * k, glance = (t, a, len = .42) => smooth(a, a + 5 * F_, t) * (1 - smooth(a + len, a + len + 6 * F_, t));
const D_ACT = [   // (the captain carries no weapon: the test's axe on the shoulder is left out, his right arm swings with the walk)
  (t, w) => { const g = smooth(T_CALL - .2, T_CALL, t) * (1 - smooth(T_CALL + .75, T_CALL + 1.05, t)); return { headYaw: .55 * g, twist: .14 * g, armL: [.25 + .9 * g, -.2 - .3 * g], elbowL: .3 + .5 * g }; },
  (t, w) => { const g = smooth(T_CALL + .12, T_CALL + .3, t) * (1 - smooth(T_CALL + 1.2, T_CALL + 1.5, t)); return { armL: [.58 + .08 * bob(w) + .5 * g, -.3], elbowL: .95 - .17 * bob(w), wristL: [-.72, .22, -.18], headYaw: -.6 * g }; },   // (no sword: his right arm swings with the walk)
  (t, w) => { const g = glance(t, E.WITH + .95, .7); return { armL: [.58 + .08 * bob(w), -.3], elbowL: .95 - .17 * bob(w), wristL: [-.72, .22, -.18], armR: [.45 + .12 * bob(w), .25], elbowR: 1.2 + .2 * bob(w), wristR: [-1.75, 0, -.2], headYaw: -.95 * g, twist: -.25 * g }; },
];
function vanAt(t) { VAN.forEach(({ fig, go }, i) => { const w = go(t); act(fig, { ...w, y: F }, t, { ...A.runStyle(w, { who: {} }), ...D_ACT[i](t, w) }); }); }
// the watchman (ARM_ACTING III shade, skillTests/armActingMoves.js:102): the flat of the hand at the brow, the head turning slowly along the dust
const WATCH = [-16.5, 19.0, EAST], pW = G.perform(watch), idleW = live(131, REST, .03);
m.shade = pW.add(SH.wall + .3, G.shade(watch, { side: 'R', at: P(108, F + 4, 0), hold: 70, scan: .2 }));
function watchAt(t) { stand(watch, pW, idleW, WATCH, t, 13); }
const gateMark = new T.Object3D(); gateMark.position.set(...at(-16.5, F + 3, 0)); scene.add(gateMark);

// ================================================================== the city's people (INVENTIONS I11-5): the game's own villagers in six aprons and coats, mixed with a few of Luvale's soldiers; instanced copies.
// At the gate they face it and cheer on the bar's lift (the user's fix 5); in the street they look on, empty-handed (co-shake1); on the wall, Luvale's few (co-ask)
const armyOf = async (makers, n) => {
  const templates = await Promise.all(makers), cached = new Map();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k]) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = mt => { if (!mt?.isMeshStandardMaterial || mt.transparent || mt.alphaTest || mt.emissiveMap) return mt; if (!cached.has(mt)) { const mat = mt.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(mt, mat); } return cached.get(mt); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {});
  }
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null });
  for (const mesh of meshes) mesh.frustumCulled = false;
  return { army, templates, meshes };
};
const CITY_MAKERS = [...COATS.map((over, k) => citizen(k)),
  copy('luSwordsman0', () => EC.luSwordsman(4), 'cit6'), copy('luSwordsman0', () => EC.luSwordsman(5), 'cit7'), copy('luShield0', () => EC.luShield(0), 'cit8')];
const city = await armyOf(CITY_MAKERS, 360);
const cull = lensCull(scene, [...HOSTS.flatMap(h => h.meshes), ...city.meshes], { radius: 2 });   // (the draws are cut only where no man of a mesh is in that render's lens: film/README.md "Nobody vanishes or pops in")
const MIXT = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5, 6, 7, 8];     // the mix of templates: four citizens in five, a soldier in five
const sparks = A.createDustInstanced(scene, { color: 0x4cd964, max: 4200, life: 1.2, size: .22, opacity: .9 });
const CROWD = { x0: -22.2, rows: 9, cols: 15, sp: 1.2, rg: 1.25 };
const citySpot = i => { const r = Math.floor(i / CROWD.cols), c = i % CROWD.cols;
  return [CROWD.x0 - r * CROWD.rg + (hsh(i, 1) - .5) * .6, (c - (CROWD.cols - 1) / 2) * CROWD.sp + (hsh(i, 2) - .5) * .6 + .5]; };
for (let i = 0; i < CROWD.rows * CROWD.cols; i++) if (MIXT[i % MIXT.length] < 6 && i % 2 === 0) for (let t = E.CHEER + .15; t < END; t += .45 + hsh(i, 9) * .3) {
  const [lx, lz] = citySpot(i); sparks.burst({ t, kind: 'skid', at: at(lx, 5.9 + (hsh(i, 5) * .5), lz), dir: [0, 0], strength: 1.6, n: 3, size: 1 }); }
const cityList = t => { const list = []; const k = lin(t, E.CHEER - .1, E.CHEER + .5);
  for (let i = 0; i < CROWD.rows * CROWD.cols; i++) {
    const [lx, lz] = citySpot(i), [x, , z] = at(lx, F, lz), jump = k * max(0, sin(t * (6 + 3 * hsh(i, 3)) + hsh(i, 4) * 6)) * .2;
    const pump = .25 * sin(t * (5 + 2 * hsh(i, 5)) + hsh(i, 6) * 6), vil = MIXT[i % MIXT.length] < 6;
    // (B-42, FROZEN: until the cheer each copy stands as the crowd kit's standing() stands him: cineArmyBattle.copyPose, his own arm, weight and head, none a statue, and its slow look about; then the cheer takes the arms by k)
    const st = AB.copyPose({ x, y: F + jump, z, yaw: EAST + (hsh(i, 7) - .5) * .25, speed: 0, phase: 0, stride: 0, tall: 1 + (hsh(i, 8) - .5) * .08 }, { i, t }), cR = 2.6 + pump, cL = (vil ? 2.45 : 2.5) - pump * .8;
    list.push({ ...st, key: `c${i}`, template: MIXT[i % MIXT.length], expr: k > .5 ? 'joy' : 'stern',
      armR: st.armR + k * (cR - st.armR), armL: (st.armL ?? .22) + k * (cL - (st.armL ?? .22)), elbowR: st.elbowR + k * (.26 - st.elbowR), elbowL: (st.elbowL ?? .16) + k * (.26 - (st.elbowL ?? .16)), headPitch: (st.headPitch ?? 0) * (1 - k) - .1 * k,
      guard: (st.guard ?? 0) * (1 - k), lean: (st.lean ?? 0) * (1 - k), headYaw: (1 - k) * .25 * sin(t * (.45 + .4 * hsh(i, 32)) + hsh(i, 33) * 6.283) }); } return list; };
// the common people of Luvale in the street, empty-handed, looking on toward the palace (co-shake1: CROWD A3's soft band behind the three)
const peopleList = t => { const list = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) { const i = r * 11 + c, lx = -44.4 + c * 1.2 + (hsh(i, 1) - .5) * .5 + (r % 2) * .6, lz = -.7 + r * 1.3 + (hsh(i, 2) - .5) * .4, [x, , z] = at(lx, F, lz);
  list.push({ x, y: F, z, yaw: NORTH + (hsh(i, 7) - .5) * .3, phase: 0, stride: 0, tall: 1 + (hsh(i, 8) - .5) * .08, key: `p${i}`, template: i % 6, expr: 'stern', armR: .22, armL: .22, elbowR: .16, elbowL: .16, headYaw: .2 * sin(t * (.4 + .3 * hsh(i, 5)) + hsh(i, 6) * 6), headPitch: .02 }); } return list; };
// Luvale's few on the city wall's walk south of the gate (co-ask), facing the road
const WALLMEN = [[-16.5, 14.6], [-16.55, 16.0], [-16.5, 19.0], [-16.5, 20.4], [-16.55, 23.0]];   // (two left of the lens's line down the road, the rest right: the road and the column between them)
const wallList = t => WALLMEN.map(([lx, lz], i) => { const [x, , z] = at(lx, 13, lz); return { x, y: 13, z, yaw: EAST + (hsh(i, 3) - .5) * .2, phase: 0, stride: 0, tall: 1, key: `w${i}`, template: 6 + (i % 3), expr: 'stern', armR: .2, armL: .2, elbowR: .2, elbowL: .2, headYaw: .12 * sin(t * .6 + i * 2), headPitch: -.05 }; }).filter(w => w.key !== 'w2');   // (w2 is the watchman, a full figure)

// ================================================================== where each thing is (the test's things(): on the table, in the giver's hand, in the taker's; on the altar)
const _h = V(0, 0, 0), _q = new T.Quaternion();
const hand = (f, side, out = V(0, 0, 0)) => f['hand' + side].getWorldPosition(out);
function things(t, g) {
  const store = g === 'store', temple = g === 'temple';
  for (const o of [bread, ...loaves, silk, silk0]) o.visible = store; offering.visible = temple;
  if (store) {
    if (t < m.pick1.grab) { bread.position.copy(BREAD_REST); bread.quaternion.copy(QY(-.4)).multiply(FLAT); }
    else { const k = smooth(m.give1.taken - F_, m.give1.taken + 3 * F_, t), holder = k < .5 ? lucian : crowd[1]; hand(lucian, 'R', bread.position).lerp(hand(crowd[1], 'R', _h), k);
      bread.quaternion.copy(FLAT).slerp(holder.getWorldQuaternion(_q), smooth(m.pick1.grab, m.pick1.grab + 9 * F_, t)); }
    if (t < m.pick2.grab) { silk.position.copy(SILK_REST); silk.quaternion.copy(QY(.05)); }
    else { const k = smooth(m.give2.taken - F_, m.give2.taken + 3 * F_, t), holder = k < .5 ? lucian : crowd[2]; hand(lucian, 'R', silk.position).lerp(hand(crowd[2], 'L', _h), k); silk.position.y -= .045; silk.quaternion.copy(holder.getWorldQuaternion(_q)); }
  }
  if (temple) { if (t < m.put.down) { hand(lucian, 'R', offering.position); offering.quaternion.copy(lucian.getWorldQuaternion(_q)); } else { offering.position.copy(OFFER_REST); offering.quaternion.copy(QY(.3)).multiply(FLAT); } }
}

// ================================================================== the scene's bodies, scene by scene
const NEAR0 = stage.camera.near;     // the window's lens is 140 m from the column: its near plane out to 60 m there, so the depth buffer orders the copies' coplanar layers (the scout's FLICKER of 2026-12-10)
const NEAR = { window: 60, wall: 1.0, march: .25 };
// who is where goes by the story's clock, never by the shot (B-27; film/README.md "Nobody vanishes or pops in"): a man placed stays drawn while he is there, whichever lens looks;
// Lucian and the three captains are moved to the storehouse, the temple and the north end of the hall for the scenes under his answers, and stand in the hall otherwise
const ON = { host: t => t < SH.ca1, people: t => t >= SH.people && t < SH.temple, judge: t => t >= SH.judge1 && t < SH.n1, gate: t => t >= SH.n1 };
function bodies(t, name) {
  tNow = t; const g = groupAt(t);
  lucianAt(t, g); corinAt(t); for (let i = 0; i < crowd.length; i++) crowdAt(i, t, g); for (let i = 0; i < front.length; i++) frontAt(i, t);
  vanAt(t); watchAt(t); if (ON.gate(t)) horseAt(t);
  lucian.visible = corin.visible = watch.visible = true; crowd.forEach(c => { c.visible = true; });
  front.forEach((f, i) => { f.visible = ON.people(t) || ON.gate(t) || (ON.judge(t) && i !== 1); });
  hLu.visible = ON.gate(t); for (const f of VANF) f.visible = ON.host(t);
  { const nn = NEAR[g] ?? NEAR0; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } }
  drawHost(t, ON.host(t), g !== 'march');
  const cl = [...wallList(t), ...(ON.people(t) ? peopleList(t) : []), ...(ON.gate(t) ? cityList(t) : [])]; city.army.draw(cl); for (const mh of city.meshes) mh.visible = cl.length > 0;
  dust.update(g === 'window' || g === 'wall' ? t : 99); sparks.update(g === 'gate' ? t : -99);
  const k = lin(t, E.BAR, E.BAR + 2.0), o = lin(t, E.BAR + 1.6, E.BAR + 3.6); sets.gate.set(o * o * (3 - 2 * o), k * k * (3 - 2 * k));
  colMark.position.set(...at(headX(t) + 20, F + 1.5, 0));
  things(t, g);
}

// grave, not the scowl: brows level, lids a little lowered, the mouth shut and straight (a pose object, cineFaceAct's)
const GRAVE = { lidU: .3, lidL: .12, browY: .0, browTilt: 0, smile: -.05, mouthW: 1.7, headPitch: -.03, stare: .8 };
// ================================================================== faces (facial-acting: S6 a ruler and a commoner, S3 a dialogue); the scenes under the lines have their own script, with no lips moving to the lines
const actors = { lucian, corin, c0: crowd[0], c1: crowd[1], c2: crowd[2], c3: crowd[3], c4: crowd[4], f0: front[0], f1: front[1], f2: front[2], qiCapt, qiVan1, qiVan2 };
const toGate = () => P(-16.5, 6.2, .5), CUTS = SHOTS.slice(1).map(s => s.at);
const face = faceScript({ cast: actors, duration: END, cuts: CUTS,
  opening: { lucian: 'resolve', corin: 'calm', c0: 'calm', c1: 'calm', c2: 'calm', c3: 'calm', c4: 'calm', f0: 'calm', f1: 'calm', f2: 'calm' },
  beats: [
    { who: 'lucian', t: SH.host + .3, emotion: 'resolve', amount: .5, look: () => P(-29.5, 5.3, -12) },
    { who: 'lucian', t: E.STOP, emotion: 'alarm', amount: .35, look: toCor },
    { who: 'lucian', t: E.A1 - .2, emotion: 'resolve', amount: .55, look: toCor },
    { who: 'lucian', t: E.S1 + 1.0, emotion: 'doubt', amount: .35, look: toCor },
    { who: 'lucian', t: E.A2 - .2, emotion: GRAVE, amount: 1, look: toCor },
    { who: 'lucian', t: E.S2 + 1.0, emotion: 'doubt', amount: .45, look: toCor },
    { who: 'lucian', t: E.A3 - .2, emotion: 'resolve', amount: .85, look: toCor },
    { who: 'lucian', t: E.NOD - .2, emotion: 'doubt', amount: .3, look: toCor },
    { who: 'lucian', t: E.NOD + 3.4, emotion: 'joy', amount: .55, look: toCor },
    { who: 'corin', t: SH.host + .3, emotion: 'calm', amount: .3, look: () => P(-29.5, 5.3, -20) },
    { who: 'corin', t: E.BLOCK, emotion: 'calm', amount: .4, look: toLuc },
    { who: 'corin', t: E.S1 + .3, emotion: 'calm', amount: .3, look: toLuc },
    { who: 'corin', t: E.S2 + .3, emotion: 'calm', amount: .3, look: toLuc },
    { who: 'corin', t: E.EYES, emotion: 'joy', amount: .7, look: toLuc },
    { who: 'corin', t: E.GRIP, emotion: 'resolve', amount: .6, look: toLuc },
    { who: 'c0', t: E.OUT + .5, emotion: 'alarm', amount: .3, look: toCor },
    { who: 'c1', t: E.OUT + .5, emotion: 'doubt', amount: .3, look: () => headOf(crowd[0]) }, { who: 'c1', t: E.CA + 3, emotion: 'listening', amount: .4, look: toLuc },
    { who: 'c2', t: E.OUT + 1.0, emotion: 'listening', amount: .4, look: toCor },
    { who: 'c3', t: E.OUT + .6, emotion: 'doubt', amount: .3, look: () => P(-24.5, 4.3, -16) },
    { who: 'c4', t: E.OUT + 1.5, emotion: 'listening', amount: .45, look: toLuc },
    ...[0, 1, 2].flatMap(i => [{ who: 'f' + i, t: SH.g1 + .1, emotion: 'listening', amount: .4, look: toGate }, { who: 'f' + i, t: E.CHEER + CHEER_D[i] - .1, emotion: 'joy', amount: .9, look: toGate }]),
  ],
  lines: [{ ...LINES[0], to: 'lucian', emotion: 'calm', amount: .4, after: 'calm' }, { ...LINES[1], to: 'corin', emotion: 'resolve', amount: .55, after: 'resolve' }, { ...LINES[2], to: 'lucian', emotion: 'calm', amount: .4, after: 'calm' },
    { ...LINES[3], to: 'corin', emotion: GRAVE, amount: 1, after: GRAVE }, { ...LINES[4], to: 'lucian', emotion: 'calm', amount: .4, after: 'calm' }, { ...LINES[5], to: 'corin', emotion: 'resolve', amount: .75, after: 'resolve' },
    { ...LINES[6], to: 'lucian', emotion: 'joy', amount: .5, after: 'joy' }] });
// the scenes under the lines: the faces of what is done there (the farmers' quarrel has its own murmured lines, a made-up rhythm: nobody's words are heard but Lucian's voice over them)
const palace = () => P(-30, 7, -12);
const faceB = faceScript({ cast: actors, duration: END, cuts: CUTS,
  opening: { lucian: 'calm', c1: 'calm', c2: 'calm', c3: 'calm', f0: 'calm', f1: 'calm', f2: 'calm', qiCapt: 'resolve', qiVan1: 'calm', qiVan2: 'calm' },
  beats: [
    { t: T_CALL - .12, who: 'qiCapt', emotion: 'shout', blink: false }, { t: T_CALL + .85, who: 'qiCapt', emotion: 'smile' }, { t: T_CALL + .2, who: 'qiVan1', emotion: 'smile', blink: false }, { t: E.WITH + 1.0, who: 'qiVan2', emotion: 'notice', blink: false },   // (D1's faces: crowdShotsFilm.js:298-301)
    { who: 'lucian', t: E.A1 - .1, emotion: 'smile', amount: .45, look: () => headOf(crowd[1]) }, { who: 'lucian', t: E.PICK2 - .05, emotion: 'smile', amount: .45, look: () => headOf(crowd[2]) },
    { who: 'c1', t: E.A1, emotion: 'listening', amount: .4, look: toLuc }, { who: 'c1', t: m.take1.taken, emotion: 'joy', amount: .45, look: toLuc },
    { who: 'c2', t: E.A1, emotion: 'listening', amount: .4, look: toLuc }, { who: 'c2', t: m.take2.taken, emotion: 'joy', amount: .45, look: toLuc },
    { who: 'c3', t: E.A1, emotion: 'calm', amount: .35, look: toLuc },
    { who: 'f0', t: E.S1 - .1, emotion: 'doubt', amount: .35, look: palace }, { who: 'f1', t: E.S1 - .1, emotion: 'grief', amount: .25, look: palace }, { who: 'f2', t: E.S1 - .1, emotion: 'doubt', amount: .3, look: palace },
    { who: 'lucian', t: E.A2 - .1, emotion: GRAVE, amount: 1, look: () => OFFER_REST }, { who: 'lucian', t: E.PRAY + .4, emotion: 'calm', amount: .5, look: () => OFFER_REST },
    { who: 'lucian', t: E.A3 - .1, emotion: 'listening', amount: .55, look: () => headOf(front[0]) }, { who: 'lucian', t: E.POINT - .2, emotion: 'resolve', amount: .8, look: () => headOf(front[0]) },
    { who: 'f0', t: E.A3 - .1, emotion: 'fury', amount: .4, look: () => headOf(front[2]) }, { who: 'f2', t: E.A3 - .1, emotion: 'fury', amount: .35, look: () => headOf(front[0]) },
    { who: 'f0', t: E.A3 + 3.7, emotion: 'listening', amount: .5, look: toLuc }, { who: 'f2', t: E.A3 + 3.7, emotion: 'doubt', amount: .4, look: toLuc },
    { who: 'f0', t: E.POINT + .4, emotion: 'joy', amount: .55, look: toLuc }, { who: 'f2', t: E.POINT + .3, emotion: 'doubt', amount: .5, look: toLuc }, { who: 'f2', t: E.BOWF + 1.3, emotion: 'calm', amount: .45, look: toLuc },
  ],
  lines: [{ id: 'quarrel1', face: 'f0', start: E.A3 + .1, est: 1.15, emotion: 'fury', amount: .45, to: 'f2', after: 'fury' }, { id: 'quarrel2', face: 'f2', start: E.A3 + 1.4, est: 1.15, emotion: 'fury', amount: .45, to: 'f0', after: 'fury' },
    { id: 'quarrel3', face: 'f0', start: E.A3 + 2.7, est: .9, emotion: 'fury', amount: .4, to: 'f2', after: 'listening' }] });
const HALLF = ['lucian', 'corin', 'c0', 'c1', 'c2', 'c3', 'c4'];
const FACES = { buckle: HALLF, step: HALLF, ca1: HALLF, ca2: HALLF, s1: HALLF, l2: HALLF, s2: HALLF, n1: HALLF, n2: HALLF, g1: ['f0', 'f1', 'f2'], g2: ['f0', 'f1', 'f2'] };
const FACESB = { march: ['qiCapt', 'qiVan1', 'qiVan2'], store1: ['lucian', 'c1', 'c2', 'c3'], store2: ['lucian', 'c1', 'c2', 'c3'], temple: ['lucian'], judge1: ['lucian', 'f0', 'f2'], judge2: ['lucian', 'f0', 'f2'], people: ['f0', 'f1', 'f2'] };
function applyFaces(t, n) { const a = FACES[n] ?? [], b = FACESB[n] ?? []; for (const k of [...a, ...b]) actors[k].updateMatrixWorld(true); if (a.length) face.apply(t, a, { headShare: .22 }); if (b.length) faceB.apply(t, b, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const directors = { keep: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, n); } };

// ================================================================== the lenses (camera-shots: frameFor on the figures as they stand at the beat, a push on every hold; focus on the face; the wides at f/8, B1's deepLens)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .03, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t, 'x'); } return c(t, k); }; };
const framed = (subj, t0, o, { from = t0, rate = .08, arc = 0 } = {}) => lazy(() => { bodies(t0, 'x'); const q = frameFor(subj, o); return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: q.roll ?? 0 }), { from, rate, arc }); });
const followed = (subj, keys, rate = 0) => lazy(() => { const c = framedShot({ pose: t => bodies(t, 'x'), subject: subj, keys }); return rate ? pushIn(c, { from: keys[0].t, rate }) : c; });
const few = (cam, figs, behind = 4) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(headOf), { behind });
const CU = o => ({ ...shotKind('closeUp'), tilt: 0, ...o });
const two = cam => twoSharp(cam, lucian, corin);
// D1 (CROWD_SHOTS, skillTests/crowdShotsFilm.js:347-351): high and off the road, drifting round, the column coming on rank by rank under its banners; then down to the three at its head with no cut; then backing before them
const leadAt = t => { const [x, z] = RW(headX(t) + 1, -5.4); return { x, z }; };
const lerp = (a, b, k) => a + (b - a) * k;
const highD = Camera.flight([{ t: 0, pos: at(71, F + 26, 44), look: at(151, F + 5, -3), fov: 34, roll: 0 }, { t: .95, pos: at(76, F + 24.5, 39), look: at(147, F + 4.5, -2), fov: 34, roll: 0 }, { t: E.DOWN, pos: at(81, F + 22.5, 33), look: at(144, F + 4, -1), fov: 34, roll: 0 }]);   // (ahead of the column and off the road, as the test's high view: the crane then comes down in front of the three, never through them)
const closeD = t => { const x = vanX(t), s = t - E.WITH; return { pos: P(x - 4.7 + .45 * s, F + 1.45 + .03 * s, .9 - .12 * s), look: P(x, F + 1.62, 0), fov: 40, roll: -2 * PI / 180 }; };
const craneD = Camera.craneInto(highD, closeD, { from: E.DOWN, to: E.WITH });
const marchCam = t => { const c = craneD(t), few = Camera.fewLens(c, headOf(qiCapt), { behind: VAN_GAP - .5, min: .12 }), k = smooth(E.DOWN, E.DOWN + .5 * (E.WITH - E.DOWN), t);
  return { ...c, lens: { fstop: +Math.exp(lerp(Math.log(9), Math.log(few.lens.fstop), k)).toFixed(2), focus: few.lens.focus } }; };
const riderHeads = t => [0, 1, 2].map(j => V(...RW(headX(t) + 1 + j * 3.5, -5.4).flatMap((v, k) => (k ? [F + 2.7, v] : [v]))));
const CAMS = {
  // the march: CROWD D1 (above), one shot from the big view down into the three
  march: marchCam,

  // the user's window (fix 1's place): the long lens through the south-east window, the column far down the road under its dust; an even pan (B1's rate)
  // the palace (the lead's note on B-24): CAMERA_SHOTS' establishing a place (`film/guides/CAMERA_SHOTS.md:172`, 3-4.5 s slowly moving; here 2.6 s), a crane up from the road outside the east wall and in:
  // the gate shut under its towers, Luvale's few on the wall-walk, and over the wall the war hall's stone; half an even rate, half eased
  palace: t => { const u = min(1, max(0, (t - SH.palace) / (SH.host - SH.palace))), k = .5 * u + .5 * u * u * (3 - 2 * u), L3 = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    return { pos: P(...L3([19, F + 9, 13], [14, F + 15, 11])), look: P(...L3([-20, F + 6, -5], [-24, F + 5, -8])), fov: 44 - 2 * k, roll: 0 }; },
  host: t => { const k = (t - SH.host) / (SH.buckle - SH.host); return { pos: P(-21.5, 8.6, -16.5 + .2 * k), look: P(128, 7.4, -2 + 4 * k), fov: 13 - .5 * k, roll: 0 }; },
  buckle: followed(lucian, [{ t: SH.buckle + .2, size: .9, side: 'frontLeft', height: 'chest', fov: 34 }, { t: SH.step - .2, size: .9, side: 'frontLeft', height: 'chest', fov: 34 }], .03),
  step: few(framed([corin, lucian], E.BLOCK + .3, { size: .4, side: 'front', facing: .63, height: 'over', fov: 46 }, { from: SH.step, rate: .03 }), [corin, lucian, crowd[0], crowd[4]], 3),
  // co-ask: Qi's many against Luvale's few: over the backs of the men on the wall-walk, down the highway to the column under its dust, an even pan (B1), deep
  wall: t => { const k = (t - SH.wall) / (SH.ca1 - SH.wall); return { pos: P(-21.2, 15.6, 18.6 - .3 * k), look: P(108 - 5 * k, 6.4, 0), fov: 30 - 1.2 * k, roll: 0 }; },
  ca1: framed(corin, SH.ca1 + .5, CU({ size: 1.6, side: 'frontLeft', fov: 27 })),   // (parity round 2026-12-15: FACIAL S3c's close-up lens, fov 27 at the eyes, facialActingFilm.js:290)
  ca2: two(framed([corin, lucian], SH.ca2 + .5, { size: .8, side: 'front', facing: WEST, height: 'eye', fov: 30 }, { rate: .05 })),   // (parity round: FACIAL S6's pair lens, a two-shot at the eyes' height, fov 30, facialActingFilm.js:307-309)
  // lu-answer1: the storehouse; the give to the first captain from Lucian's left, then the second captain's face over Lucian's shoulder (G4's two lenses, armActingMoves.js:233-234)
  store1: few(fixed([-82.4, F + 1.75, 46.3], [-78.85, F + 1.3, 47.9], 34, .03, SH.store1), [lucian, crowd[1]], 2.5),   // (across the table, square to the line between the two: both in profile, the loaf between them, the next captain waiting behind)
  store2: few(fixed([-74.7, F + 1.75, 46.5], [-78.25, F + 1.3, 47.95], 34, .03, SH.store2), [crowd[2], lucian], 2.5),   // (the lead's note: from the side, square to the line between the two, as G4's give lens: the bolt passes between the hands in profile, the bow after)
  // co-shake1: CROWD A3 (crowdShotsFilm.js:186-193, 323-324): the three before the people, sharp; the people a soft band behind them
  people: few(framed(front[1], SH.people + .8, { size: .55, side: 'front', height: 'chest', fov: 40, also: [front[0], front[2]] }, { rate: .03, arc: 1 }), front, 1.5),
  s1: framed(corin, SH.s1 + .5, CU({ size: 1.4, side: 'frontRight', fov: 27 })),
  // lu-answer2: the temple (G11's lens: armActingMoves.js:246): from his right before the altar, the altar and its candles in the picture; one face, the look rig's focus
  temple: framed(lucian, E.PUT + .5, { size: .75, side: 70, height: 'chest', fov: 38, also: [OFFER_REST] }, { from: SH.temple, rate: .03, arc: .8 }),
  l2: fixed([-31.3, 6.1, -10.4], [-29.7, 5.75, -14.15], 26, .04, SH.l2),      // (the user's: from the doorway's west side, past Corin's shoulder: his face, and the hand raised beside it, the palm to Corin)
  s2: fixed([-26.6, 5.5, -16.8], [-29.5, 5.85, -12.45], 20, .04, SH.s2),      // (the user's: over Lucian's shoulder, Corin's face whole)
  // lu-answer3: the hall of judgement; the quarrel from Lucian's right, the ruling from his left (the point across the picture, the loser's bow nearest the lens)
  judge1: few(fixed([-29.5, F + 2.6, -21.4], [-29.5, F + 1.35, -27.6], 36, .03, SH.judge1), [lucian, front[0], front[2]], 3),     // (from behind the two, between them: the Duke in the middle)
  judge2: few(fixed([-24.2, F + 1.75, -26.9], [-29.8, F + 1.3, -26.8], 40, .025, SH.judge2), [lucian, front[0], front[2]], 3),     // (from the side: the point across the picture, the bow nearest)
  n1: framed(corin, SH.n1 + .5, CU({ size: 1.1, side: 'frontLeft', fov: 27, also: [watch] })),
  // co-nod: B1's turning wide over the citizens' backs and the Duke's horse, round the gate as its bar lifts and its leaves open, deep
  g1: (() => { const w = Camera.turningWide({ at: SH.g1, len: SH.n2 - SH.g1, centre: at(-17.5, 5.6, .5), az: [-100, -79], r: [24, 22.5], h: [2.0, 1.6], fov: 46, roll: [-1, 1] }); return t => deep(w(t)); })(),
  // co-nod, the grip: on Corin's face as he says it (FACIAL S3, skillTests/facialActingFilm.js:283), his sword hand at the hilt in it
  n2: framed(corin, SH.n2 + .4, CU({ size: 1.3, side: 'frontRight' })),
  // A3: the three before the crowd from the knee, their raised fists inside, a small arc and push; the three sharp, the crowd 1.2 m behind them a soft band (the user's fix 5)
  g2: few(framed(front, SH.g2 + .6, { size: .6, height: 'knee', side: 'front', fov: 46, headroom: .3, margin: .1 }, { rate: .03, arc: 1.5 }), front, 1.2),
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));
for (const [n, v] of Object.entries(OV)) CAMS[n] = sharpOn(fixed(v.slice(0, 3), v.slice(3, 6), v[6], .01, SH[n]), [lucian, corin][v[7] ?? 0]);
const DEEP = new Set(['palace', 'host', 'wall', 'g1']);
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens || !DEEP.has(shot.name) ? o : deep(o); } }));
const SUBJ = { march: [qiCapt], palace: [gateMark], host: [colMark], wall: [colMark], buckle: [lucian], step: [lucian, corin], ca1: [corin], ca2: [lucian, corin], store1: [lucian, crowd[1]], store2: [crowd[2], lucian],
  people: front, s1: [corin], temple: [lucian], l2: [lucian], s2: [corin], judge1: [lucian, front[0], front[2]], judge2: [lucian, front[0], front[2]], n1: [corin], g1: front, n2: [corin], g2: front };
const CLOSE = ['ca1', 's1', 'l2', 's2', 'n1', 'n2'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name) } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1111, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, shotAt(t).name), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, at, sets, lucian, corin, crowd, front, hLu, sword, grip, wL, wC, wX, hosts: HOSTS, hostLists, city, dust, marks: m, mGrip, bread, silk, offering, renderer: stage.renderer, poseAt: t => directors.keep(t) } });
