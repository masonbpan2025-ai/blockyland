import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { frameFor, framedShot, pushIn, rackFocus, shotKind, travelCam, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as AB from '../../../cineArmyBattle.js';
import * as Gait from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { lensCull } from '../../../cineCrowd.js';   // (B-27, the vanish sweep: draws cut only from what is not in the frame)
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure, wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import * as AR from '../../../cineArchery.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as B from './clip12/battle.js';
import { makeSets, shadeFloor, F, SUN } from './clip12/sets.js';
import { BT, E, END, FPS, FRAMES, KIT, LINES, S as SH, SHOTS, shotAt } from './clip16/timeline.js';
import { MIX, makeSound } from './clip16/sound.js';

export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 16 of "The Age of Broken Blocks", episode 2 (III.6, the tracks and the banners), the last clip of the re-made Battle of Longspoon (NOTES B-06, the full order, 2026-12-12). Plan: clip16/ANNOTATED_STORY.md.
// The battle is one battle for clips 12-16 (clip12/battle.js, played once by cineArmyBattle): this clip is its seconds 96 to 138, and the film runs with the battle from the first frame to the last (battle time =
// 96 + film time), so every copy is where the record has him: the rout, the halt at the mud's edge (the record's own: its men stand from 106 to the horn at 128), the pursuit.
// Skills: army-rush-battle (the record's men as instanced copies of the cast's own figures, the riders' strides, the riderless horses, the dust); horse-riding (the game's horse at 1.68: ridePath with its sliding
// stop, the seat, the duck onto the neck (S6), the quick dismount off a moving horse (S14), standing in the stirrups); arm-gestures (cineGesture: the whip thrown up (cheer), a hand
// closing on a wrist by a world key, the hand over the eyes (shade)); body-acting (kneelBeside); facial-acting (faceScript); camera-shots and crowd-shots (travelCam, pushIn, rackFocus, twoSharp, fewSharp).
// Hand-made (clips/INVENTIONS.md I16-1..): the banners thrown down and lying, the hoof prints, the swords put away on the hip (clip 26's armWith), the horses' standing life.
const sets = await makeSets();
const { stage, scene, at, groundAt, OX, OZ } = sets;
const { PI, sin, cos, min, max, floor, hypot, atan2, round } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const cl = (v, a = 0, b = 1) => min(b, max(a, v));
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };
const gW = (wx, wz) => groundAt(wx - OX, wz - OZ);              // the ground under a place given in the world's own metres
const headingOf = (dx, dz) => atan2(-dx, -dz);

// ================================================================== the battle (clip12/battle.js): the whole record; never with options of its own
const battle = B.makeBattle();
const lead = (unit, bt) => battle.state(unit + ':0', bt);             // (a leader's copy is hidden: list() leaves him out, state() has him)
const UNIT_OF = new Map(battle.men.map(m => [m.id, m]));
const QF = B.QI_FOOT.map(u => u[0]), LU_RES = [...B.LU_RES, 'luFill'];
const count = units => battle.men.filter(m => units.includes(m.unit)).length;

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
// a sword put away (clip 26's armWith, as clips 20 and 26 arm Haldor: the game's sword, sheathed on the right hip in a scabbard on the thigh): Haldor's golden sword while he clings to his horse's neck (NOTES B-10:
// "it does not vanish"): INVENTIONS I16-3
async function armWith(f, item, length) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, item, { length, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = length; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); f.userData.hold = null; sw.visible = true;
  const hip = { pos: V(.17, -.06, .01), rot: new T.Euler(PI, 0, 0) }, h = max(.2, length - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .8 }));
  sh.position.set(hip.pos.x, hip.pos.y - .22 - h / 2, hip.pos.z); sh.castShadow = true; f.legR.add(sh);
  f.legR.add(sw); sw.position.copy(hip.pos); sw.rotation.copy(hip.rot); delete sw.userData.hold;          // (sheathed for the whole clip: it is not a thing held)
  return sw;
}
shadeFloor(await armWith(haldor, 'golden_sword', .98));
// Corin's copper sword: the cast's own, in its place at his LEFT hip, hilt up, as in every Longspoon clip (the lead's decision, BATTLE-CHANGES 2026-12-13 00:05; clip 13's I13-16 and its `stow`, copied):
// he reads the tracks, he does not fight, so it stays there (before, this clip sheathed a sword made again on his right hip)
function stow(obj, part, pos, dir) {
  part.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); part.updateWorldMatrix(true, true);
  const inv = part.matrixWorld.clone().invert(), box = new T.Box3();
  obj.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); } });
  obj.quaternion.setFromUnitVectors(box.getCenter(V()).normalize(), V(...dir).normalize()); obj.position.set(...pos); obj.userData.hold = null;
}
{ let o = corin.props.sword ?? corin.props.weapon; if (o) { while (o.parent && o.parent !== corin.handR) o = o.parent; if (o.parent === corin.handR) stow(o, corin.hips, [-.31, .1, .02], [-.12, -.5, .87]); } }      // (slung 60 degrees back, not clip 13's 17: down on his right knee at the tracks his hips are 0.5 m lower, and hanging as in clip 13 its point went into the mud)
// Bors rides with his sword and his board in his fists, carried as clip 12 carries them (its I12-10; `check-film-grips`: side on, the cross-guard lay 3 cm into the forearm, and the board came into his hip):
// the sword canted a little off the forearm, its broad face to the front; the board set by the clip, the same every frame: the rig's side carry turned 0.9 rad about the upright and 3 cm further off its grip.
bors.userData.carry = { ...(bors.userData.carry ?? {}), cant: .16 };
{ let o = bors.props.sword, big = null; while (o.parent && o.parent !== bors.handR) o = o.parent; o.updateWorldMatrix(true, true);
  o.traverse(c => { if (c.isMesh && (!big || c.geometry.attributes.position.count > big.geometry.attributes.position.count)) big = c; }); big.geometry.computeBoundingBox();
  const sz = big.geometry.boundingBox.getSize(new T.Vector3()), n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(1, 0, 0) : sz.z <= sz.y ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  n.transformDirection(new T.Matrix4().copy(o.matrixWorld).invert().multiply(big.matrixWorld)); if (Math.hypot(n.x, n.z) > .3) o.userData.edgeDir = [n.x, 0, n.z]; }
const boardOff = (() => { let n = null; const v = new T.Vector3(), bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(), inv = new T.Matrix4(), sz = new T.Vector3(), c = new T.Vector3(), fq = new T.Quaternion(), hq = new T.Quaternion();
  const SIDE = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0))).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -.9));
  return (fig, d = .065) => { const sh = fig.props.shield;      // (6.5 cm off its grip: at 3 cm the board came 3 cm into his chest and arm at the gallop's lean, check-film-grips of 22:45)
 if (!sh || sh.parent !== fig.handL) return; const p0 = (sh.userData.pos0 ??= sh.position.clone());
    if (!n) { sh.updateWorldMatrix(true, true); inv.copy(sh.matrixWorld).invert(); bb.makeEmpty(); sh.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bb.union(b2.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld))); });
      bb.getSize(sz); bb.getCenter(c); n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(Math.sign(c.x) || 1, 0, 0) : sz.y <= sz.z ? new T.Vector3(0, Math.sign(c.y) || 1, 0) : new T.Vector3(0, 0, Math.sign(c.z) || 1); }
    fig.getWorldQuaternion(fq); fig.handL.getWorldQuaternion(hq); sh.quaternion.copy(hq.invert().multiply(fq).multiply(SIDE));
    sh.position.copy(p0).add(v.copy(n).applyQuaternion(sh.quaternion).multiplyScalar(d)); }; })();
// (B-28, OPPS-clip16 row 1: ARM_ACTING G13, the overarm throw, armActingMoves.js:144-147 (cineGesture throwOver), as clip 17 throws the helmet): the last man of Qi's foot at the lens in `banner` is a figure of
// the cast's own kind for that shot (his army copy is left out there), his banner in his fist (clip 12's carried banner); he throws it at the lens and runs on
const lowMan = await copy('qiSwordsman0', () => EC.qiSwordsman(2), 'lowBearer');
for (const k of ['sword', 'weapon', 'bow', 'mace']) if (lowMan.props?.[k]) lowMan.props[k].visible = false;
lowMan.props.banner = sets.banner(lowMan.handR); lowMan.visible = false;
const cast = [haldor, bors, lucian, corin, lowMan];
const story = { id: 'broken-blocks-2-clip16', subsEndAtCut: true, title: '长勺', englishTitle: 'The Tracks and the Banners', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.scan + .9, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the horses and their ways (horse-riding: ridePath; the game's horse at 1.68, Haldor's in the cast's gilded barding)
const SIZE = B.CAV.size;
const hHa = EC.warhorse({ name: 'hHaldor', coat: 'white' }), hBo = R.createRideHorse({ name: 'hBors', coat: 'brown', size: SIZE }), hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: SIZE }), hCo = R.createRideHorse({ name: 'hCorin', coat: 'brown', size: SIZE });
for (const h of [hHa, hBo, hLu, hCo]) scene.add(h);
const K3 = (t, x, z, o) => (o ? [t, x + OX, z + OZ, o] : [t, x + OX, z + OZ]);
/** A leader's way as the record has it (a key every half second of the battle), in the film's time: where he stands, two keys at one place. */
function engRoute(unit, b0, b1, first = null) {
  const out = [];
  for (let b = b0; b <= b1 + 1e-6; b += .5) { const s = lead(unit, b), k = K3(b - BT, s.x, s.z), p = out.at(-1);
    if (!p && first) { k[1] = first[0] + OX; k[2] = first[1] + OZ; k[3] = { stop: true }; }
    if (p && hypot(k[1] - p[1], k[2] - p[2]) < .08) { k[1] = p[1]; k[2] = p[2]; k[3] = { stop: true }; p[3] = { stop: true }; if (out.length > 1 && out.at(-2)[1] === p[1] && out.at(-2)[2] === p[2]) { out[out.length - 1] = k; continue; } }
    out.push(k); }
  return out;
}
// Haldor and Bors in flight (the record's 95-99.5): far ahead of their host
const pHa = R.ridePath(engRoute('haldor', 95, 99.5), { horse: hHa, groundAt: gW, phase: .1 }), pBo = R.ridePath(engRoute('bors', 95, 99.5), { horse: hBo, groundAt: gW, phase: .55, tempo: 1.05 });
// Lucian and Corin: the record's own ride out to 100, then on at a canter through the wall's opened middle (x 25.5-28.5) at a canter, pulled up side by side at the mud's edge (the hind hooves slide), on a few paces to the
// record's own marks, and from the horn the record's own gallop (to x 100 by about 134.5, where they turn to face their host). Side by side they are 1.55 m apart, Corin half a metre ahead: a hand reaches a wrist.
// (Battle change 3, 2026-12-12 23:55: the record rides them out at 3.4 m/s, at x 22 by 105.3 / 105.6, and stands them at 109.7 / 110.5. They are not seen from 96 to 103.4; from 100 (x 3.7 / 3.0) the clip canters
// them on at about 6 m/s, to pull up at the mud's edge at 104.6 / 104.9, five seconds ahead of the record, so that the halt, the two lines and the mount fit before the horn at 128. Their marks are the record's: Lucian (37.0, -1.6); Corin's horse 1.2 m short of (38.5, 1.8), for his landing beside it, and stood square to the east: turned
// to the south-east (as it was to (37.3, 2.05)) its standing forelegs reached across his run and his walk back, 16-24 cm from him, check-film-solids of 23:21 and the probe builder/p8.)
const LU_HALT = [33.9, -1.2], LU_END = [37.0, -1.6], CO_HALT = [34.4, .35], CO_MID = [36.2, 1.7], CO_END = [37.3, 1.75];      // (Corin's horse pulls up as he lands and he runs on past it: its legs keep 0.3 m from him (check-film-solids); it takes the record's line again at the horn)
const pLu = R.ridePath([...engRoute('lucian', 96, 100), K3(7.4, 24.5, -1.55), K3(E.SKID_LU[1], ...LU_HALT, { stop: true }), K3(E.LU_WALK[0], ...LU_HALT, { stop: true }), K3(E.LU_WALK[1], ...LU_END, { stop: true }), ...engRoute('lucian', 129, 138, LU_END)],
  { horse: hLu, groundAt: gW, phase: .2, skids: [E.SKID_LU] });
const pCo = R.ridePath([...engRoute('corin', 96, 100), K3(7.4, 23.6, 1.6), K3(E.SKID_CO[1], ...CO_HALT, { stop: true }), K3(E.GO, ...CO_HALT, { stop: true }), K3(E.GO + 1.25, ...CO_MID), K3(E.GO + 2.0, ...CO_END, { stop: true }), ...engRoute('corin', 129.5, 138, CO_END)],
  { horse: hCo, groundAt: gW, phase: .7, skids: [E.SKID_CO], tempo: .96 });
// a standing horse is never still (clip 12's I12-4): it breathes, its ears and tail go, its head turns a little
const alive = (st, t, seed) => { if ((st.v ?? 0) > .2) return st; const o = { ...st };
  o.neck = (st.neck ?? .72) + .02 * sin(t * 1.3 + seed); o.headDown = (st.headDown ?? .56) + .04 * sin(t * .8 + seed * 2); o.headYaw = (st.headYaw ?? 0) + .09 * sin(t * .37 + seed * 1.7);
  if (Array.isArray(st.ears)) o.ears = [st.ears[0] + .22 * max(0, sin(t * 1.9 + seed)), st.ears[1] + .22 * max(0, sin(t * 2.3 + seed * 3))]; o.tailSide = (st.tailSide ?? 0) + .26 * sin(t * 2.1 + seed * 5); return o; };

// ================================================================== the riders (createMount: the seat) and what their hands do that the story names (arm-gestures)
let tNow = 0;
const pL = G.perform(lucian), pC = G.perform(corin);
// (Lucian's right wrist stays the carry's through the raise, as Haldor's in clip 12: the crop stays stood in his fist)
const put = (f, Pf, keepWrist, after = null) => q => { const { x, z, yaw, ...rest } = q; const p = Pf ? Pf.pose(tNow, { x, z, yaw }, rest) : rest; if (Pf && keepWrist) { delete p.wristR; delete p.freeR; } act(f, { x, z, yaw }, tNow, p); after?.(f); };
const mHa = R.createMount(hHa, haldor, put(haldor, null)), mBo = R.createMount(hBo, bors, put(bors, null, false, boardOff)), mLu = R.createMount(hLu, lucian, put(lucian, pL, true)), mCo = R.createMount(hCo, corin, put(corin, pC, false));
// ---- Lucian's whip (the cheer's own keys: cocked low in 6 frames, up in 4, the arm straight; shaken once on "wipe"); then it comes down and out for the signal, and is caught there, held until Corin lets go
const fAt = (t, t0) => round((t - t0) * FPS);
const TOP = [.14, .985, .06], CAUGHT = [.78, .24, .5], LIFT = { liftR: .05, shrugR: .07 }, UPB = { ...LIFT, spine: -.07, lean: -.08, twist: .08, tilt: .05, headPitch: .12 };
{ const PUMP = fAt(E.PUMP, E.WHIP), C = fAt(E.CATCH, E.WHIP), REL = fAt(E.LET_GO, E.WHIP), held = { arm: CAUGHT, elbow: [.3, -1, .1], max: .93 };
  pL.add(E.WHIP, { R: [{ f: 0, rest: true }, { f: 6, arm: [.12, .12, .2], elbow: [.6, -.8, -.1], ease: 'inout', bow: [0, 0, .2] }, { f: 10, arm: TOP, elbow: 'out', ease: 'in', bow: 0, drag: 0, max: .997 }, { f: PUMP - 3, arm: TOP, elbow: 'out', live: .005 },
    { f: PUMP + 1, arm: [.16, .66, .12], elbow: 'out', ease: 'soft', bow: 0 }, { f: PUMP + 4, arm: TOP, elbow: 'out', ease: 'snap', bow: 0, drag: 0 }, { f: C - 5, arm: TOP, elbow: 'out', live: .005 },
    { f: C, ...held, ease: 'in', bow: 0, drag: 0 }, { f: REL, ...held }, { f: REL + 16, rest: true, ease: 'inout', bow: [0, 0, .1], poleLead: 2 }],
  body: [{ f: -2, v: {} }, { f: 6, v: { spine: .06, lean: .05, twist: -.1, headPitch: -.04 }, ease: 'inout' }, { f: 10, v: UPB, ease: 'in' }, { f: C - 5, v: UPB }, { f: C, v: { lean: .05, spine: .02, twist: .12, tilt: .04 }, ease: 'in' },
    { f: C + 5, v: { lean: -.03, spine: -.02, twist: .1, tilt: .03 }, ease: 'soft' }, { f: REL, v: { twist: .08 } }, { f: REL + 18, v: {}, ease: 'inout' }],
  marks: { up: 10, pump: PUMP + 4, caught: C, free: REL }, frames: REL + 18 }); }
// ---- the whip again on "drive them out", unhindered (cheer), held up into the gallop
const WHIP2_HOLD = fAt(33.9, E.WHIP2) - 26;
pL.add(E.WHIP2, G.cheer(lucian, { side: 'R', pumps: 1, hold: WHIP2_HOLD }));
// ---- Corin's left hand closes on the Duke's wrist (a world key on the wrist itself, so the hand is on it wherever the caught arm is), holds it, lets go
const wristOf = () => { lucian.updateMatrixWorld(true); const h = lucian.handR.getWorldPosition(V(0, 0, 0)), e = lucian.foreR.getWorldPosition(V(0, 0, 0)); return h.add(e.sub(h).setLength(.05)); };
const faceOfLu = () => headOf(lucian);
// (B-28, OPPS-clip16 row 3: BODY_ACTING S11, the grab, by its beats (bodyActingMoves.js:489-509: a wind with the arm drawn in, 2 frames of anticipation, 4 of strike to the forearm at full stretch with a dead stop
//  (over 0, sink 0), hold 4, settle 8 with the elbow folding as he bears down on it), on this rider's world keys (he is in the saddle: the test's stance search is for a man on his feet))
{ const ON = fAt(E.CATCH, E.REACH), REL = fAt(E.LET_GO, E.REACH), hand = { palm: 'down' }, near = { lean: .05, twist: -.2, tilt: -.1, shrugL: .04, look: faceOfLu, lookAmt: .8 }, bear = { ...near, lean: .1, spine: .04, headPitch: .06 };
  pC.add(E.REACH, { L: [{ f: 0, rest: true }, { f: ON - 4, arm: [.16, -.3, .4], elbow: 'down', ease: 'inout', bow: .08, hand }, { f: ON, world: wristOf, ease: 'out', bow: 0, hand, drag: 0, live: 0 }, { f: ON + 4, world: wristOf, hand, drag: 0, live: 0 },
    { f: ON + 12, world: wristOf, off: [0, -.02, 0], elbow: 'down', ease: 'inout', bow: 0, hand, drag: 0 }, { f: REL, world: wristOf, elbow: 'down', hand, drag: 0 },
    { f: REL + 5, world: wristOf, off: [0, .07, 0], ease: 'soft', bow: 0, hand }, { f: REL + 18, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
  body: [{ f: -4, v: {} }, { f: ON - 4, v: { ...near, lean: .02 }, ease: 'inout' }, { f: ON, v: near, ease: 'out' }, { f: ON + 4, v: near }, { f: ON + 12, v: bear, ease: 'inout' }, { f: REL, v: bear }, { f: REL + 18, v: {}, ease: 'inout' }], marks: { on: ON, off: REL }, frames: REL + 18 }); }
// ---- the hand over his eyes, standing in the stirrups (shade)
const farEast = () => P(120, F + 1, 0);
pC.add(E.SHADE, G.shade(corin, { side: 'R', at: farEast, hold: fAt(E.SHADE_DOWN, E.SHADE) - 11, scan: .18 }));
// ---- the seats: Haldor down on his horse's neck (the kit's duck), Bors looking back over his shoulder; Lucian and Corin with the reins in the left fist; Corin's left on the neck from the catch until he is up again
const lookBack = t => sm(.35, .75, t) * (1 - sm(1.55, 1.95, t));
const DUCK = R.duckKeys(1, 1);
// his arms round his horse's neck (STORY III.6: "clinging to his galloping horse's neck"): a hand on each side of the neck's root, the reins lying on it
const neckHold = () => { const nb = hHa.solids?.().find(o => o.name === 'neck')?.part; if (!nb) return null; nb.updateWorldMatrix(true, false); const o = hHa.getWorldPosition(V(0, 0, 0)), seat = hHa.seatWorld(), near = (p, q, to) => p.distanceTo(to) < q.distanceTo(to);
  const e = near(nb.localToWorld(V(0, -.35, 0)), nb.localToWorld(V(0, .35, 0)), o) ? -1 : 1, zs = near(nb.localToWorld(V(0, 0, -.19)), nb.localToWorld(V(0, 0, .19)), seat) ? -1 : 1;      // (the neck's root end, and its crest: the side that faces the rider)
  return [1, -1].map(sx => nb.localToWorld(V(sx * .15, e * .04, zs * .215)).toArray()); };      // (left, right: the horse's model faces the other way from a film's figure, so its +x is the rider's left)
const seatHa = t => { hHa.pose(pHa.at(cl(t, pHa.t0, pHa.t1))); hHa.updateMatrixWorld(true); const hold = neckHold(), extra = { ...DUCK, twist: 0, tilt: 0, headRoll: 0, lean: DUCK.lean + .1 + .03 * sin(t * 9), headPitch: DUCK.headPitch + .06 * sin(t * 4.1) };
  return hold ? { path: pHa, hands: 'none', extra: { ...extra, ikL: hold[0], ikR: hold[1] } } : { path: pHa, hands: 'reins', extra }; };
// (he looks back over his right shoulder, away from the board in his rein fist, with his head alone: over the left, his head went into it (check-film-grips of 22:45); with his body twisted after it,
// his left upper arm came 7 cm into it (23:32))
const seatBo = t => ({ path: pBo, hands: 'left', extra: { armR: [.45, .28], elbowR: 1.05, headYaw: -1.1 * lookBack(t), lean: .12 } });
const seatLu = t => ({ path: pLu, hands: 'left', extra: { spine: .012 * sin(t * 1.6 + 2) } });

// ================================================================== Corin: rides, swings down off the moving horse, kneels at the tracks, goes back to his horse's side; he is in the saddle again behind a cut (the kit
// mounts a horse of 1.68 only from a step of 0.49 m, and the field has none: cineRide.mountPlan), and stands in his stirrups
const off = R.getOff(hCo, corin, pCo, { at: E.OFF, groundAt: gW, quick: true, run: { speed: 2.6, turn: .3 } });
const BRAKE = .6, TB0 = off.free + .45, T_STOP = TB0 + BRAKE, mOf = s => { const x = max(0, s - TB0); return s < TB0 ? s : TB0 + min(x, BRAKE) - min(x, BRAKE) ** 2 / (2 * BRAKE); };
const standAt = off.track(TB0 + BRAKE / 2), standYaw = (() => { const a = off.track(TB0 + BRAKE / 2 - .1); return headingOf(standAt.x - a.x, standAt.z - a.z); })();
const KNEEL = { x: standAt.x, z: standAt.z, yaw: standYaw, y: gW(standAt.x, standAt.z) };
const kneelR = A.resolve(corin, KNEEL, A.POSES.kneelBeside), T_KNEEL = T_STOP + .15, T_DOWN = T_KNEEL + .6;
const STIRRUP = (() => { const h = pCo.at(E.RISE), d = [-sin(h.yaw), -cos(h.yaw)], l = [-cos(h.yaw), sin(h.yaw)]; return { x: h.x + l[0] * 1.75, z: h.z + l[1] * 1.75, yaw: headingOf(-l[0], -l[1]) }; })();   // (at his horse's near side, by the stirrup, facing the saddle)
// (back to its side round the front of its forelegs, never across them: a point 2.3 m ahead of its middle and 1.95 m out on its near side, then along its flank to the stirrup)
const AROUND = (() => { const h = pCo.at(E.RISE), d = [-sin(h.yaw), -cos(h.yaw)], l = [-cos(h.yaw), sin(h.yaw)]; return { x: h.x + d[0] * 2.3 + l[0] * 1.95, z: h.z + d[1] * 2.3 + l[1] * 1.95 }; })();
const walkIn = Gait.route([[E.RISE + .4, KNEEL.x, KNEEL.z], [E.RISE + 1.0, AROUND.x, AROUND.z], [E.BACK - .15, STIRRUP.x, STIRRUP.z], [E.BACK - .05, STIRRUP.x, STIRRUP.z, { yaw: STIRRUP.yaw }]], { leg: Gait.legOf(corin) });
const mixKeys = (a, b, k) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key], y = b[key];
  if (Array.isArray(x) || Array.isArray(y)) { const xa = Array.isArray(x) ? x : [x ?? 0, 0, 0], ya = Array.isArray(y) ? y : [y ?? 0, 0, 0]; o[key] = Array.from({ length: max(xa.length, ya.length) }, (_, i) => (xa[i] ?? 0) + ((ya[i] ?? 0) - (xa[i] ?? 0)) * k); }
  else if (typeof (x ?? y) === 'number') o[key] = (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k; else o[key] = k < .5 ? x ?? y : y ?? x; } return o; };
const kneelKeys = t => ({ ...(kneelR.q ?? {}), spine: (kneelR.q?.spine ?? 0) + .012 * sin(t * 1.7) });
const standW = { x: KNEEL.x, z: KNEEL.z, yaw: KNEEL.yaw };
function poseOnFoot(t, a, b, k) { const w = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: KNEEL.yaw }; act(corin, w, t, { ...mixKeys(a.q, b.q, k), y: KNEEL.y }); }
const standSeat = t => .2 * sm(E.STAND, E.STAND + .5, t) * (1 - sm(E.SHADE_DOWN + .1, E.SHADE_DOWN + .6, t));
const seatCo = t => ({ path: pCo, hands: t < E.REACH ? 'left' : t < E.BACK ? 'none' : 'left', stand: standSeat(t), extra: { spine: .012 * sin(t * 1.4 + 3) } });
function corinAt(t) {
  if (t < E.OFF) { mCo.ride(alive(pCo.at(t), t, 4), seatCo(t)); return; }
  if (t < T_STOP) { const m = mOf(t), q = off(m); hCo.pose(m < off.land + .3 ? off.horse(pCo.at(t), m) : pCo.at(t)); act(corin, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }
  hCo.pose(alive(pCo.at(t), t, 4));
  const st = { ...standW, q: {} }, kn = { x: kneelR.x, z: kneelR.z, q: kneelKeys(t) };
  if (t < T_KNEEL) { act(corin, standW, t, { y: KNEEL.y }); return; }
  if (t < E.RISE) { poseOnFoot(t, st, kn, sm(T_KNEEL, T_DOWN, t)); return; }
  if (t < E.RISE + .4) { poseOnFoot(t, kn, st, sm(E.RISE, E.RISE + .4, t)); return; }
  if (t < E.BACK) { const w = walkIn(t); act(corin, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run }, t, { y: gW(w.x, w.z) }); return; }
  mCo.ride(alive(pCo.at(t), t, 4), seatCo(t));
}

// ================================================================== the hosts: the record's men as instanced copies of the cast's own figures (army-rush-battle's crowds; clip 12's armyOf)
// A template's materials made plain for the crowd (clip 12's I12-11): cineCrowd draws a limb's pieces as one mesh only where their materials are plain lit surfaces; the floor is taken off the template's copies here and createSurfacedArmy gives the merged crowd its own again.
const plainFor = (cached = new Map()) => m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || (m.emissiveMap && !m.userData.surfaceFloor)) return m;
  if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; if (m.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(m, mat); } return cached.get(m); };
const plain = (root, make = plainFor()) => { root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return root; };
// the cavalry's swords are carried UPRIGHT in the fist (HORSE_RIDING S5, "carried upright"; the user, 2026-12-13: the riders held no sword / held it back along the arm): the template's sword is turned in its hand for the arm pose
// the copies carry it with (`uprightFor`'s way, for a sword), blade up and a little forward, so every copy shows it standing out of the fist
const SC = [1.2, .95, .05];
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const swordArm = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const armyOf = async (makers, n, { keep = [], army = {}, prep = null } = {}) => {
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
  return { army: a, templates, meshes, k: templates.length };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, F + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// a banner is in a man's hand until he throws it down (NOTES B-06; STORY III.6): the template holds it, stood upright for the arm the copies carry it with (clip 12's I12-1)
const CARRY = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return plain(h); };
const ARMS = ['shield', 'sword', 'weapon'];
const BEARERS = battle.men.filter(m => B.isBearer(m.id)), isCav = id => B.QI_CAV.includes(UNIT_OF.get(id).unit);
// (three templates a kind where Luvale's faces are read, at the lens in `dirt` and `horn`: the lead's lesson from clip 12's critic; the faces that answer their leaders: LU_FACES)
const LU_FACES = { expressions: ['grim', 'shock', 'angry'] };
const archer = k => copy('luArcher0', () => { const f = EC.luArcher(k); f.props.bow = AR.makeBow({ side: -1 }); f.handL.add(f.props.bow); f.props.bow.rotation.x = -PI / 2;   /* (round 08, the lead's leftovers (Gemini M-16-07, B-15): the archery kit's own bow (cineArchery.makeBow, as createArcher makes it) and its war arrow nocked, held as clips 12 and 14 hold theirs; the cast's hand-made bow lay flat) */
  const a = AR.makeWarArrow({ length: .8 }); a.visible = true; a.name = 'nockedArrow'; a.position.set(-.085, 0, -.3); f.props.bow.add(a); return f; }, `tplArcher${k}`);
// (round 08: the crowd poses an arm by angles and has no wrist, so the bow in the fist lay level across the forearm (fx/archq, from the side). As a banner is stood for its arm (clip 12's
//  uprightFor), the template's bow is turned in the fist for the carry arm below: its tips up, its string toward the man, the arrow on it; the grip stays in the fist)
const BOW_ARM = { aL: .3, eL: 1.35, flare: .13 }, AX3 = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)];
const bowUpFor = tpl => { try { const b = tpl.props.bow; if (!b) return; tpl.updateMatrixWorld(true);
  const TQ = tpl.getWorldQuaternion(new T.Quaternion()), toW = v => v.clone().applyQuaternion(TQ), toL = v => tpl.worldToLocal(v.clone()), fp = tpl.face?.plane;
  const fz = fp ? (Math.sign(toL(fp.getWorldPosition(new T.Vector3())).z - toL(tpl.head.getWorldPosition(new T.Vector3())).z) || -1) : -1;
  const inv = new T.Matrix4().copy(b.matrixWorld).invert(), box = new T.Box3(), skip = new Set(); b.traverse(c => { if (c.name === 'nockedArrow') c.traverse(d => skip.add(d)); });
  b.traverse(c => { if (!c.isMesh || skip.has(c)) return; c.geometry.computeBoundingBox(); box.union(c.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld))); });
  const sz = box.getSize(new T.Vector3()).toArray(), [iT, iD, iL] = [0, 1, 2].sort((i, j) => sz[i] - sz[j]), cen = box.getCenter(new T.Vector3()).toArray(), sD = Math.sign(cen[iD]) || 1;
  tpl.armL.rotation.set(BOW_ARM.aL, 0, -BOW_ARM.flare); tpl.foreL.rotation.set(BOW_ARM.eL, 0, 0); tpl.updateMatrixWorld(true);
  const L = new T.Matrix4().makeBasis(AX3[iL], AX3[iD].clone().multiplyScalar(sD), AX3[iL].clone().cross(AX3[iD].clone().multiplyScalar(sD))), up = toW(new T.Vector3(0, 1, 0)), back = toW(new T.Vector3(0, 0, -fz));
  const W = new T.Matrix4().makeBasis(up, back, up.clone().cross(back)), q = new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose()));
  b.quaternion.copy(tpl.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); b.updateMatrixWorld(true);
  console.info('clip16 r08 bow up', tpl.name, JSON.stringify({ fz, size: sz.map(v => +v.toFixed(2)), axes: [iT, iD, iL], sD }));
  tpl.armL.rotation.set(0, 0, 0); tpl.foreL.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true);
} catch (e) { console.info('clip16 r08 bow up FAILED', e.message); } };
const archCarry = (st, bt, e) => (st.dead > 0 || (st.speed ?? 0) > 2 ? e : { ...e, armL: .3 + .03 * sin(bt * 1.3 + st.idx), elbowL: 1.35, armR: .2, elbowR: .75 + .03 * sin(bt * 1.1 + st.idx * 2), draw: 0, guard: 0 });   // (clip 14's carry: the forearm before him, the bow standing up in the fist, as archer.carry stands it)
const wallA = await armyOf([copy('luShield0', () => EC.luShield(3), 'tplShieldA'), copy('luShield0', () => EC.luShield(4), 'tplShieldB'), copy('luShield0', () => EC.luShield(5), 'tplShieldC')], count(B.LU_WALL) + 2, { keep: ARMS, army: LU_FACES });
const archA = await armyOf([archer(0), archer(1), archer(2)], count(B.LU_ARCH) + 2, { keep: ['bow'], prep: bowUpFor, army: { weapon: 'bow', ...LU_FACES } });
const resA = await armyOf([copy('luSwordsman0', () => EC.luSwordsman(0), 'tplResA'), copy('luSwordsman0', () => EC.luSwordsman(1), 'tplResB'), copy('luSwordsman0', () => EC.luSwordsman(2), 'tplResC')], count(LU_RES) + 2, { keep: ARMS, army: LU_FACES });
// (change 3, the Kill Zone: Luvale's own horse, hidden behind the wall until the third drum, rides in the pursuit with the host)
const mkLuHorse = () => { const h = R.createRideHorse({ name: 'luHorse', coat: 'chestnut', size: SIZE }); h.props.tail = h.tail[0]; return plain(h); };   // (Luvale's own horse: no gilt barding, which is Qi's)
const luCavA = await armyOf([0, 2, 4].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'tplLuCav' + k)), count(B.LU_CAV) + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkLuHorse], weapon: 'sword', ...LU_FACES } });
const footA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'tplFoot0'), copy('qiSwordsman0', () => EC.qiSwordsman(1), 'tplFoot1'), copy('qiSwordsman0', () => EC.qiSwordsman(3), 'tplFoot3')], count(QF) + 2, { keep: ARMS });      // (three: the faces read beside the lens in `banner`)
const footB = await armyOf([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplBearer')], BEARERS.filter(m => !isCav(m.id)).length + 1, { keep: ['shield', 'banner'], prep: uprightFor(CARRY.foot) });
const cavA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplCav0'), copy('qiCavalry0', () => EC.qiCavalry(2), 'tplCav2')], count(B.QI_CAV) + 2, { keep: ['sword', 'weapon'], army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const cavB = await armyOf([withBanner('qiCavalry0', () => EC.qiCavalry(1), 'tplCavBearer', { h: 3.4, below: .22 }), withBanner('qiCavalry0', () => EC.qiCavalry(3), 'tplCavBearer3', { h: 3.4, below: .22 })], BEARERS.filter(m => isCav(m.id)).length + 1, { keep: ['banner'], prep: uprightFor(CARRY.horse), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
// a bearer who has thrown his banner down runs on with an empty hand (the banner was in his sword hand: no sword appears in it)
const footC = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(2), 'tplThrown')], BEARERS.filter(m => !isCav(m.id)).length + 1, { keep: ['shield'] });
const cavC = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(1), 'tplCavThrown'), copy('qiCavalry0', () => EC.qiCavalry(3), 'tplCavThrown3')], BEARERS.filter(m => isCav(m.id)).length + 1, { keep: [], army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const cavDown = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplCavDown')], count(B.QI_CAV) + 2, { keep: ['sword', 'weapon'] });
// the riderless horses: they stand where their riders were shot out of the saddle (BATTLE-CHANGES 1): horses with no rider, the cavalry's own
const loose = createSurfacedArmy(scene, createModelArmy, { n: count(B.QI_CAV) + 2, kind: 'horse', horses: [mkHorse], rider: false });
// Qi's fallen foot lie where the three assaults left them, far behind the two: one template draws them (nobody falls in this clip's window), so the living can have two
const footDown = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'tplFootDown')], count(QF) + 2, { keep: ARMS });
const ARMIES = { wallA, archA, resA, luCavA, footA, footB, footC, footDown, cavA, cavB, cavC, cavDown, loose };
lensCull(scene, Object.values(ARMIES).flatMap(a => a.meshes), { radius: 2 });   // (B-27, the vanish sweep: every army in every shot; an army none of whose men is in the lens costs no draw (cineCrowd lensCull), not a per-shot table)
// every horse's stride, integrated once over the record (army-rush-battle's crowds)
const PH = new Map();
{ const NF = battle.NF, dt = 1 / battle.fps, N = battle.N, SPD = battle.record.SPD;
  for (const m of battle.men) { if (!B.QI_CAV.includes(m.unit) && !B.LU_CAV.includes(m.unit)) continue; const a = new Float32Array(NF); let p = (m.phase0 ?? hsh(m.idx, 21)) * 2 * PI; for (let f = 0; f < NF; f++) { const sp = SPD[f * N + m.idx]; if (sp > .3) p += 2 * PI * dt / R.strideTime(max(.6, sp), SIZE); a[f] = p; } PH.set(m.idx, a); } }
const phAt = (i, bt) => { const arr = PH.get(i), fr = cl((bt - battle.from) * battle.fps, 0, battle.NF - 1), f0 = floor(fr), f1 = min(battle.NF - 1, f0 + 1); return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0); };
// ---- when each bearer throws his banner down (battle time): the first line's riders as the film opens, the second line's while `flee` looks at them, the foot as they run, the last man at the lens in `banner`
const DOWN_AT = new Map(battle.downs.map(d => [d.id, d.t]));
// (the man at the lens in `banner` is chosen from the record as this page plays it, never by a name read elsewhere: the record a browser builds is not to the last man the one node builds)
const LOW = BEARERS.filter(m => !isCav(m.id) && !DOWN_AT.has(m.id)).map(m => [m.id, battle.state(m.id, E.LOW_AT).x]).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
// the second line's bearers the lens rides with in `flee` (by their order in the line)
const FLEE = new Map(BEARERS.filter(m => m.unit === 'qiC3' && !(DOWN_AT.get(m.id) < BT + 8)).map((m, j) => [m.id, Object.values(E.FLEE)[[3, 0, 2, 1][j % 4]]]));
const FLEE_MID = [...FLEE.keys()][floor(FLEE.size / 2)] ?? battle.men.find(m => m.unit === 'qiC3' && !DOWN_AT.has(m.id)).id;
const crossAt = (id, X) => { for (let bt = BT + .6; bt < BT + 7; bt += .05) if (battle.state(id, bt).x >= X) return bt; return BT + 2; };
// (battle change 2: no rider of the first line carries a banner at 96 any more. The bearers of the foot throw theirs as they break, as they pass x 58 or in the first second and a half of the clip, each on his own
// beat: they lie across the plain 20-40 m before the halt, where Corin looks for them in `pov` and the host runs over them after the horn; the last man throws his at the lens in `banner`)
const LANE = new Map(BEARERS.filter(m => !isCav(m.id) && m.id !== LOW && !(DOWN_AT.get(m.id) < BT + 8)).map(m => [m.id, max(crossAt(m.id, 58), BT + .6 + .9 * hsh(m.idx, 33))]));
const THROW = new Map();
{ for (const m of BEARERS) { if (DOWN_AT.has(m.id) && DOWN_AT.get(m.id) < BT + 8) continue;
    THROW.set(m.id, FLEE.get(m.id) ?? (m.id === LOW ? E.LOW_AT : LANE.get(m.id) ?? 101.3 + 1.9 * hsh(m.idx, 31))); } }
const carries = (st, bt) => THROW.has(st.id) && bt < THROW.get(st.id) && !(st.dead > 0), thrownBy = (st, bt) => THROW.has(st.id) && bt >= THROW.get(st.id) && !(st.dead > 0);
// (B-42, 2026-12-17, the FROZEN finding: 1-12 copies stood perfectly still for 1-3.4 s in 13 shots: their only life was this glance, a turn of 15-30 s, and the riderless horses stamped once in 4.5-10.5 s) a glance every 7-12 s, the men have the kit's own standing life already (base: cineArmyBattle.copyPose: his arm, board, weight, breath and head), a horse's life below
const glance = (i, t, a = .16) => a * sin(t * (.45 + .4 * hsh(i, 3)) + hsh(i, 4) * 6) * (.4 + .6 * hsh(i, 5));
const base = (st, bt) => { const e = { ...AB.copyPose(st, { i: st.idx, t: bt }), key: st.id, idx: st.idx, template: 0 }; e.y = groundAt(st.x, st.z); e.x = st.x + OX; e.z = st.z + OZ; if (e.drop) e.drop = { ...e.drop, x: e.drop.x + OX, z: e.drop.z + OZ };
  if (st.dead > .6) { const h = hsh(st.idx, 41); if (e.drop) e.drop = { ...e.drop, u: 0 }; Object.assign(e, { armR: .1 + .3 * h, armRy: (h < .5 ? -1 : 1) * PI / 2, armRz: .25 + .25 * h, elbowR: .06 }); }   // (round 02, O16-07 / B-16-06: clips 13-14's I13-18 / I14-27: the dead man's sword arm down along him, turned a quarter round its length, the blade flat; the army kit's drop stood a cast figure's sword up)
  if (!(st.dead > 0) && (st.speed ?? 0) > 4) e.lean = (e.lean ?? 0) + .2 * sm(4.2, 6.2, st.speed);
  if (!(st.dead > 0) && !st.unseated && st.id.startsWith('lu')) { const h = hsh(st.idx, 47), s = bt - BT, on = sm(E.WHIP2 + .15 + .5 * h, E.WHIP2 + .5 + .5 * h, s) * (1 - sm(E.HORN + 1.6, E.HORN + 2.3, s)); if (on > 0) { e.brandish = max(e.brandish ?? 0, on * (.6 + .4 * Math.abs(sin(s * (2.2 + h) + h * 9)))); e.expr = 'fierce'; } }   // (round 03, O16-22 / S-16-05: the host answers "Now we pursue" as CROWD_SHOTS S3 does, crowdShotsFilm.js:190-191: weapons up, each man on his own beat, from the whip to the horn's charge)
  return e; };
// Qi's men run for their lives: fear on every face, and three in ten look back, each on his own beat
const qiMan = (st, bt) => { const e = base(st, bt); if (st.dead > 0) return e; e.expr = 'fear'; if (hsh(st.idx, 41) < .3 && (st.speed ?? 0) > 2) { const u = (bt * (.5 + .3 * hsh(st.idx, 42)) + hsh(st.idx, 43)) % 1; e.headYaw = (hsh(st.idx, 44) < .5 ? 1 : -1) * .95 * sm(0, .2, u) * (1 - sm(.45, .7, u)); } return e; };
// Luvale's men stand and watch the two who lead them (each with his own glance), and answer what they do (B-06, "everyone reacting"), each a beat late in his own way: eager when the Duke's whip goes up, a start
// when Corin's hand stops it, grim while he reads the ground, a roar on "Now we pursue"; from the horn they run, fierce. Faces and heads only: the story names no arm of theirs.
const luMood = (i, t) => t >= E.CO2 + 3.75 ? (hsh(i, 61) < .65 ? 'fierce' : 'angry') : t >= E.CATCH && t < E.CATCH + 1.3 ? (hsh(i, 62) < .55 ? 'shock' : 'stern') : t >= E.WHIP + .2 && t < E.CATCH ? (hsh(i, 63) < .55 ? 'fierce' : 'grim') : hsh(i, 2) < .5 ? 'grim' : 'stern';
const LEADERS_AT = t => { const a = pLu.at(cl(t, pLu.t0, pLu.t1)); return [a.x - OX, a.z - OZ]; };
const luMan = (st, bt) => { const e = base(st, bt); if (st.dead > 0) return e; const run = (st.speed ?? 0) > 2, t = bt - BT - .12 - .5 * hsh(st.idx, 64); e.expr = run ? 'fierce' : luMood(st.idx, t);
  if (!run) { let look = 0; if (t > SH.halt && t < E.HORN) { const [lx, lz] = LEADERS_AT(t); let d = headingOf(lx - st.x, lz - st.z) - st.yaw; d = atan2(sin(d), cos(d)); look = cl(d, -1, 1) * (.55 + .3 * hsh(st.idx, 65)) * (hypot(lx - st.x, lz - st.z) < 45 ? 1 : 0); }
    e.headYaw = (e.headYaw ?? 0) + look + glance(st.idx, bt, look ? .12 : .22); } return e; };
// (B-42: it stamped every 4.5-10.5 s and stood still between; now a stamp every 2.4-5.6 s, and between them the legs shift on a slow drift of the gait's phase (the walk's own small swing at a stride of .06, 3 degrees); the phase runs on without a step: each stamp adds half a turn. Clip 12's)
const horseLife = (i, t) => { const per = 2.4 + 3.2 * hsh(i, 11), tt = t + hsh(i, 12) * per, u = (tt % per) / per, w = .14, burst = u < w ? sin(PI * u / w) : 0, k = u < w ? u / w : 1; return { phase: hsh(i, 13) * 6 + t * (.5 + .5 * hsh(i, 14)) + (floor(tt / per) + k * k * (3 - 2 * k)) * PI, stride: .06 + .2 * burst }; };
const HOST = ['wallA', 'archA', 'resA', 'luCavA', 'loose', 'cavDown', 'footDown'];      // (Luvale's host behind the two, and what stands and lies in the mud between: the riderless horses, the fallen riders)
const SHOW = { cling: ['footA', 'footB', 'cavA', 'cavB', 'cavC'], flee: ['footA', 'footB', 'cavA', 'cavB', 'cavC', 'resA'], banner: ['footA', 'footB', 'footC', 'footDown', 'wallA', 'resA'], prints: [], scan: [], pov: ['footA', 'footC', 'cavA', 'cavC'], charge: ['wallA', 'resA', 'archA', 'luCavA'], dirt: ['wallA', 'resA', 'archA', 'luCavA', 'footDown'] };
const HALT_SET = HOST;
const NEAR_HOST = ['wallA', 'resA', 'loose'];
// (pursue and horn: the riderless horses far behind cast none, the draws budget: pursue drew 701 of 700 with the host's third templates and its answering faces, the delivery of 23:18)
const SHADOWS = { flee: ['cavA', 'cavB', 'cavC'], banner: ['footA', 'footB', 'footC'], halt: NEAR_HOST, down: NEAR_HOST, rise: NEAR_HOST, pursue: ['wallA', 'resA'], horn: ['wallA', 'resA'], charge: ['wallA', 'resA'], dirt: ['wallA', 'resA'] };   // (elsewhere the hosts are far behind the few the lens is on: their copies cast no shadow; the draws budget)
for (const a of Object.values(ARMIES)) for (const m of a.meshes) { m.geometry.computeBoundingBox(); const d = m.geometry.boundingBox.getSize(V(0, 0, 0)); m.userData.big = d.x * d.y + d.y * d.z + d.x * d.z > .1; }      // (a hand, a foot, a strap throws no shadow worth a draw)
const CLEARW = {}, clearWays = name => { if (CLEARW[name]) return CLEARW[name]; const i = SHOTS.findIndex(q => q.name === name); if (i < 0) return (CLEARW[name] = []); const a = SH[name] - .2, b = (i + 1 < SHOTS.length ? SH[SHOTS[i + 1].name] : END) + .2, out = [];
  for (let t = a; t <= b; t += .1) for (const p of [pLu, pCo]) { const h = p.at(cl(t, p.t0, p.t1)); out.push([h.x, h.z]); } return (CLEARW[name] = out); };
// (the vanish sweep, 2026-12-14, B-27: "soldiers randomly appearing and disappearing"; film/README.md, "Nobody vanishes or pops in") a dead man or a riderless horse on
// the leaders' way is moved aside ONCE, for the whole clip (the way of all its shots), never culled shot by shot: the same place in every shot
const ASIDE = new Map(), aside = (k, e, r) => { const id = k + ':' + (e.key ?? e.idx); let o = ASIDE.get(id);
  if (!o) { const w = allWays(), at = [e.x, e.z]; for (let it = 0; it < 4; it++) { let best = null, bd = r * r; for (const p of w) { const d = (at[0] - p[0]) ** 2 + (at[1] - p[1]) ** 2; if (d < bd) { bd = d; best = p; } } if (!best) break;
      const d = Math.sqrt(bd) || 1e-3; at[0] = best[0] + (at[0] - best[0]) / d * (r + .05); at[1] = best[1] + (at[1] - best[1]) / d * (r + .05); } ASIDE.set(id, o = [at[0] - e.x, at[1] - e.z]); }
  if (!o[0] && !o[1]) return e; const x = e.x + o[0], z = e.z + o[1]; return { ...e, x, z, y: groundAt(x - OX, z - OZ), ...(e.drop ? { drop: { ...e.drop, x: e.drop.x + o[0], z: e.drop.z + o[1] } } : {}) }; };
const allWays = () => { if (CLEARW['*']) return CLEARW['*']; const out = []; for (let t = 0; t <= END; t += .1) for (const p of [pLu, pCo]) { const h = p.at(cl(t, p.t0, p.t1)); out.push([h.x, h.z]); } return (CLEARW['*'] = out); };
function armies(bt, name) {
  const show = new Set(name === 'x' ? [] : Object.keys(ARMIES)), sh = SHADOWS[name] ?? [], L = Object.fromEntries(Object.keys(ARMIES).map(k => [k, []]));   // (B-27: every army in every shot, frustum-culled (cullTo); was the per-shot table SHOW)
  if (show.has('wallA')) for (const u of B.LU_WALL) for (const st of battle.list(u, bt)) L.wallA.push(luMan(st, bt));
  if (show.has('archA')) for (const u of B.LU_ARCH) for (const st of battle.list(u, bt)) L.archA.push(archCarry(st, bt, luMan(st, bt)));
  if (show.has('resA')) for (const u of LU_RES) for (const st of battle.list(u, bt)) L.resA.push(luMan(st, bt));
  if (show.has('luCavA')) for (const u of B.LU_CAV) for (const st of battle.list(u, bt)) { const e = luMan(st, bt), sp = st.speed ?? 0; L.luCavA.push({ ...e, phase: phAt(st.idx, bt), stride: cl(sp / 10), gallop: cl((sp - 6) / 6), ...swordArm(st.idx), ...(sp < .3 ? horseLife(st.idx, bt) : {}) }); }
  if (show.has('footA') || show.has('footB') || show.has('footC') || show.has('footDown')) for (const u of QF) for (const st of battle.list(u, bt)) { if (name === 'banner' && st.id === LOW) continue; const e = qiMan(st, bt); if (carries(st, bt)) L.footB.push({ ...e, armR: CARRY.foot[0], elbowR: CARRY.foot[1], armRz: CARRY.foot[2] }); else (st.dead > 0 ? L.footDown : thrownBy(st, bt) ? L.footC : L.footA).push(e); }
  if (show.has('cavA') || show.has('cavB') || show.has('cavC') || show.has('cavDown') || show.has('loose')) for (const u of B.QI_CAV) for (const st of battle.list(u, bt)) {
    if (st.unseated || st.dead > 0) { L.cavDown.push(base(st, bt)); if (st.unseated) { const h = battle.horseOf(st.id, bt), still = (h.speed ?? 0) < .3; L.loose.push({ x: h.x + OX, z: h.z + OZ, y: groundAt(h.x, h.z), yaw: h.yaw, key: st.id, gallop: 0, ...(still ? horseLife(st.idx, bt) : { phase: h.phase ?? 0, stride: cl((h.speed ?? 0) / 10) }) }); } continue; }
    const sp = st.speed ?? 0, e = { ...qiMan(st, bt), phase: phAt(st.idx, bt), stride: cl(sp / 10), gallop: cl((sp - 6) / 6) }; if (sp >= .3) delete e.lean; else Object.assign(e, horseLife(st.idx, bt));   // (B-42: the kit's run lean does not suit a saddle, so a moving rider has none; one who stands keeps the kit's own weight and breath, and his horse its life)
    if (carries(st, bt)) L.cavB.push({ ...e, armR: CARRY.horse[0], elbowR: CARRY.horse[1], armRz: CARRY.horse[2] }); else (thrownBy(st, bt) ? L.cavC : L.cavA).push(e); }
  if (name !== 'x') for (const [k, r] of [['cavDown', 2.4], ['footDown', 2.4], ['loose', 3.2]]) L[k] = L[k].map(e => aside(k, e, r));   // (round 02, O16-01 / B-16-01: no dead man within 2.4 m and no riderless horse within 3.2 m of where the two leaders' horses go; B-27: moved aside once, no longer culled per shot)
  if (name !== 'x') for (const k of Object.keys(L)) L[k] = roomFor(L[k], k, name, bt - BT);   // (B-27: no thinning; focus is the lens's (fewSharp))
  for (const [k, a] of Object.entries(ARMIES)) { if (!show.has(k)) { for (const m of a.meshes) m.visible = false; continue; } if (a.k > 1) for (const e of L[k]) e.template = e.idx % a.k; a.army.draw(L[k]); cullTo(a, L[k]); for (const m of a.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && sh.includes(k) && m.userData.big; } }
}

// ================================================================== the banners in the dirt (STORY III.6; INVENTIONS I16-1): thrown down by the living as they run, lying beside the fallen
const TRACKS = [LU_END[1], 2.2];                          // the two lines the leaders gallop along: nothing lies on them
const FLAGS = BEARERS.map(m => {
  const cav = isCav(m.id), holder = new T.Group(); holder.rotation.order = 'YXZ'; scene.add(holder);
  const g = sets.banner(holder, cav ? { h: 3.4, below: .22 } : {}); delete g.userData.hold; g.userData.flag.userData.update?.(hsh(m.idx, 51) * 9, .3); { const near = m.id === LOW || FLEE.has(m.id); g.traverse(o => { if (o.isMesh) o.castShadow = near; }); }
  const thrown = THROW.has(m.id), t0 = thrown ? THROW.get(m.id) : DOWN_AT.get(m.id), s = battle.state(m.id, t0), w = battle.where(m.id, max(t0, BT)), d = [-sin(s.yaw), -cos(s.yaw)], r = [cos(s.yaw), -sin(s.yaw)];
  const v = thrown ? (s.speed ?? 6) : 0, low = m.id === LOW, turn = low ? .85 : (hsh(m.idx, 52) - .5) * 1.4 + PI;      // (the pole falls back along his way, each its own; the last man's forward and to his right, at the lens)
  const lie = [d[0] * cos(turn) - d[1] * sin(turn), d[0] * sin(turn) + d[1] * cos(turn)];
  const from = thrown ? [s.x + r[0] * .32, s.z + r[1] * .32] : [w.x + r[0] * .8, w.z + r[1] * .8], to = [from[0] + d[0] * v * .22, from[1] + d[1] * v * .22];
  if (to[0] > 36) for (const zt of TRACKS) { const dz = to[1] - zt; if (Math.abs(dz) < 1.5) to[1] = zt + (dz < 0 ? -1.5 : 1.5); }
  return { id: m.id, holder, t0, thrown, from, to, h0: cav ? 2.45 : 1.3, yaw: headingOf(lie[0], lie[1]), yaw0: s.yaw, tip: [to[0] + lie[0] * (cav ? 2.85 : 1.9), to[1] + lie[1] * (cav ? 2.85 : 1.9)] };
});
// ---- (B-28, OPPS-clip16 row 1) the last man's throw: ARM_ACTING G13 by its calls (armActingMoves.js:144-147: G.throwOver from the carry, the thing let go on the gesture's `release`, 17 frames on), while he runs
// on along the record's own way (cineGait.route on it: his feet planted). The banner stands in his fist (world-upright, leaning 0.1 forward, as ironFigure's upright carry) and pitches forward on the whip (0.6 rad at the
// release); then it flies (a throw's arc, 0.5 s) toward the lens and lands lying where it lies for the rest of the film (FLAGS: pov sees it, the hooves tread it, dirt passes it)
const T_REL = E.LOW_AT - BT, T_GO = T_REL - 17 / FPS, FLY_LOW = .5, A_REL = .6;
const lowWay = (() => { const k = []; for (let t = SH.banner - 1.2; t <= SH.halt + .6; t += .2) { const s = battle.state(LOW, BT + t); k.push([t, s.x + OX, s.z + OZ]); } return Gait.route(k, { leg: Gait.legOf(lowMan) }); })();
const LOW_S = battle.state(LOW, E.LOW_AT), LOW_D = [-sin(LOW_S.yaw), -cos(LOW_S.yaw)], LOW_R = [cos(LOW_S.yaw), -sin(LOW_S.yaw)];
const LOW_AIM = V(LOW_S.x + OX + LOW_D[0] * 5 + LOW_R[0] * 2, gW(LOW_S.x + OX, LOW_S.z + OZ) + 1.35, LOW_S.z + OZ + LOW_D[1] * 5 + LOW_R[1] * 2);   // (the lens: 2.4 m out on his right, ahead of him)
const pLow = G.perform(lowMan), mLow = pLow.add(T_GO, G.throwOver(lowMan, { side: 'R', at: LOW_AIM, from: { rest: true } }));
const LOW_FL = FLAGS.find(q => q.id === LOW);
if (LOW_FL) { const v = LOW_S.speed ?? 6, a = v * FLY_LOW * .55 + 1.2; LOW_FL.hero = true; LOW_FL.to = [LOW_S.x + LOW_D[0] * a + LOW_R[0] * 1.0, LOW_S.z + LOW_D[1] * a + LOW_R[1] * 1.0];
  for (const zt of TRACKS) { const dz = LOW_FL.to[1] - zt; if (Math.abs(dz) < 1.5) LOW_FL.to[1] = zt + (dz < 0 ? -1.5 : 1.5); }
  const lie = [-sin(LOW_FL.yaw), -cos(LOW_FL.yaw)]; LOW_FL.tip = [LOW_FL.to[0] + lie[0] * 1.9, LOW_FL.to[1] + lie[1] * 1.9]; LOW_FL.yaw0 = LOW_S.yaw; }
const _hq = new T.Quaternion(), _wq = new T.Quaternion(), _we = new T.Euler(0, 0, 0, 'YXZ');
const SHIELD_LOW = { armL: [.15, -.3], elbowL: .45 };   // (B-28: the test's array form, horseRidingMoves.js BOWARM: [forward, out from his side])
function lowAt(t) {
  const w = lowWay(t), b = lowMan.props.banner; b.visible = t < T_REL;
  act(lowMan, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run }, t, pLow.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { y: gW(w.x, w.z), ...SHIELD_LOW }));   // (the shield arm held low and out: swinging with the run the board touched his head, the grips check)
  if (b.visible) { lowMan.updateMatrixWorld(true); lowMan.handR.getWorldQuaternion(_hq).invert(); _we.set(-(.1 + (A_REL - .1) * sm(T_GO + 12 / FPS, T_REL, t)), w.yaw, 0); b.quaternion.copy(_hq.multiply(_wq.setFromEuler(_we))); b.updateMatrixWorld(true); }
}
let LOW_REL = null;
const lowRel = () => { if (LOW_REL) return LOW_REL; const keep = tNow; lowAt(T_REL - 1e-3); const b = lowMan.props.banner; LOW_REL = { p: b.getWorldPosition(V(0, 0, 0)), yaw: lowWay(T_REL).yaw }; lowAt(keep); return LOW_REL; };
function lowFly(f, bt) {   // the banner in the air: a throw's arc from the fist to where it lies, pitching from 0.6 rad to flat, turning to its lie
  const r = lowRel(), u = cl((bt - f.t0) / FLY_LOW), T = FLY_LOW, tt = u * T, p1 = V(f.to[0] + OX, groundAt(f.to[0], f.to[1]) + .1, f.to[1] + OZ), g = 9.8;
  const v0 = p1.clone().sub(r.p).multiplyScalar(1 / T); v0.y += .5 * g * T;
  f.holder.position.copy(r.p).addScaledVector(v0, tt); f.holder.position.y -= .5 * g * tt * tt;
  f.holder.rotation.set(-(A_REL + (PI / 2 - .03 - A_REL) * sm(0, 1, u)), r.yaw + (f.yaw - r.yaw) * sm(0, .8, u), 0);
}
// ---- (B-28, OPPS-clip16 row 2: HORSE_RIDING V `under4`, horseRidingMoves.js:531 (among the hooves: on the ground where the lead has passed, between two lines, looking back at the rows to come)): Luvale's riders gallop
// over a banner lying in the mud (of those the bearers threw down, the one whose pole most of them cross while the lens is there: the record's own riders, read in this page); each hoof that comes down on the cloth leaves
// its print in it (the prints' own pressed crescents, I16-2), shown from the moment it lands
const HOOVES = (() => { const a = BT + SH.hooves - .3, b = BT + SH.charge + .2, tracks = [];
  for (const u of B.LU_CAV) for (const st of battle.list(u, a)) { if (st.dead > 0) continue; const p = []; for (let bt = a; bt <= b + 1e-6; bt += .05) { const q = battle.state(st.id, bt); p.push(q.dead > 0 || q.unseated ? null : [bt, q.x, q.z, q.yaw]); } tracks.push({ id: st.id, p }); }
  const crossOf = (p, q, a0, a1) => { const d1 = [q[0] - p[0], q[1] - p[1]], d2 = [a1[0] - a0[0], a1[1] - a0[1]], den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-9) return null; const w = [a0[0] - p[0], a0[1] - p[1]], s1 = (w[0] * d2[1] - w[1] * d2[0]) / den, s2 = (w[0] * d1[1] - w[1] * d1[0]) / den; return s1 >= 0 && s1 <= 1 && s2 >= 0 && s2 <= 1 ? s1 : null; };
  let best = null;
  for (const f of FLAGS) { if (f.t0 > a - .5 || f.to[0] < 36) continue; const lie = [-sin(f.yaw), -cos(f.yaw)], a0 = [f.to[0] + lie[0] * .3, f.to[1] + lie[1] * .3], a1 = [f.to[0] + lie[0] * 3.1, f.to[1] + lie[1] * 3.1], on = [];
    for (const tr of tracks) for (let i = 1; i < tr.p.length; i++) { const P0 = tr.p[i - 1], P1 = tr.p[i]; if (!P0 || !P1) continue; const k = crossOf([P0[1], P0[2]], [P1[1], P1[2]], a0, a1); if (k === null) continue;
      const x = P0[1] + (P1[1] - P0[1]) * k, z = P0[2] + (P1[2] - P0[2]) * k, r = [cos(P1[3]), -sin(P1[3])], bt = P0[0] + (P1[0] - P0[0]) * k; for (const side of [-1, 1]) on.push({ x: x + r[0] * .2 * side, z: z + r[1] * .2 * side, yaw: P1[3], t: bt - .02 + .04 * side, id: tr.id }); }
    const inShot = on.filter(h => h.t > BT + SH.hooves + .15 && h.t < BT + SH.charge - .1).length; if (!best || inShot > best.n) best = { f, on, n: inShot }; }
  return { flag: best?.f ?? LOW_FL, on: best?.on ?? [], n: best?.n ?? 0, tracks }; })();
const HOOF_ON = HOOVES.on, HFL = HOOVES.flag;
const hoofPrints = (() => { const geo = new T.RingGeometry(.06, .12, 12, 1, .9 * PI, 1.2 * PI).rotateX(-PI / 2), m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0x4e2e1e, side: T.DoubleSide, roughness: 1, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), max(1, HOOF_ON.length));
  m.name = 'hoof prints on the banner'; m.frustumCulled = false; m.renderOrder = 4; m.count = 0; scene.add(m); return m; })();
const _M = new T.Matrix4(), _Q = new T.Quaternion(), _Y = V(0, 1, 0);
function hoofPrintsAt(bt) { let n = 0; for (const h of HOOF_ON) if (bt >= h.t) { _M.compose(V(h.x + OX, groundAt(h.x, h.z) + .135, h.z + OZ), _Q.setFromAxisAngle(_Y, h.yaw), V(1.25, 1, 1.25)); hoofPrints.setMatrixAt(n++, _M); } hoofPrints.count = n; hoofPrints.instanceMatrix.needsUpdate = true; }
console.info('clip16 b28', JSON.stringify({ LOW, rel: +T_REL.toFixed(2), to: LOW_FL?.to.map(v => +v.toFixed(2)), hooves: [HFL?.id, HOOVES.n, HOOF_ON.map(h => +(h.t - BT).toFixed(2))] }));
// (round 01 of the Opus Longspoon builder, 2026-12-13: the dirt's runner and banner, read in the page: of Luvale's reserves and wall, the man whose run in the shot passes nearest a banner already lying (0.4-2.5 m off his line, 2-9 m ahead of him
// as the shot opens), a thrown one before one beside the fallen
let DIRT_PICK = null;
const dirtPick = () => { if (DIRT_PICK !== null) return DIRT_PICK || null; const a = BT + SH.dirt + .8, b = BT + END - .2, lying = FLAGS.filter(q => q.t0 < BT + SH.dirt - .5), men = [];
  for (const u of [...LU_RES, ...B.LU_WALL]) for (const st of battle.list(u, a)) { if (st.dead > 0) continue; const p = battle.state(st.id, a), q = battle.state(st.id, b), dx = q.x - p.x, dz = q.z - p.z, Ln = hypot(dx, dz); if (Ln < 6) continue; men.push({ id: st.id, p, f: [dx / Ln, dz / Ln] }); }
  // (three tiers, each looser: the banner 0.4-1.8 m off his line and 2-9 m ahead; 3 m and 1-12 m; 6 m and 0-16 m. With none, the man of the front who runs farthest east, and no banner of his own: the change 5 record had none near)
  for (const [dMax, aMin, aMax] of [[1.8, 2, 9], [3.0, 1, 12], [6, 0, 16]]) { const best = { s: 1e9 };
    for (const m of men) for (const f of lying) { const mm = [(f.to[0] + f.tip[0]) / 2, (f.to[1] + f.tip[1]) / 2], ax = mm[0] - m.p.x, az = mm[1] - m.p.z, al = ax * m.f[0] + az * m.f[1], off = ax * m.f[1] - az * m.f[0], d = Math.abs(off);
      if (al < aMin || al > aMax || d < .4 || d > dMax) continue; const sc = d + (f.thrown ? 0 : 1.5) + .05 * al; if (sc < best.s) Object.assign(best, { s: sc, id: m.id, flag: f.id, m: mm, side: off > 0 ? -1 : 1, d: +d.toFixed(2), al: +al.toFixed(2), thrown: f.thrown, tier: dMax }); }
    if (best.id) { DIRT_PICK = best; break; } }
  if (!DIRT_PICK && men.length) { const m = men.sort((p, q) => q.p.x - p.p.x)[0]; DIRT_PICK = { id: m.id, flag: null, m: [m.p.x + m.f[0] * 8, m.p.z + m.f[1] * 8], side: 1, tier: 'none' }; }
  if (!DIRT_PICK) DIRT_PICK = false; console.info('clip16 dirt pick', JSON.stringify(DIRT_PICK)); return DIRT_PICK || null; };
const FLAG_VIEW = { cling: t => { const p = pHa.at(cl(t, pHa.t0, pHa.t1)); return [p.x - OX, p.z - OZ, 40]; }, flee: t => { const p = engAt(FLEE_MID, t); return [p.x - OX, p.z - OZ, 45]; }, banner: () => { const p = battle.state(LOW, E.LOW_AT); return [p.x, p.z, 45]; }, pov: () => [50, 0, 70], charge: t => { const p = both(t); return [p.x - OX, p.z - OZ, 36]; }, dirt: () => { const d = dirtPick(); return d ? [d.m[0], d.m[1], 30] : [85, 0, 30]; } };
let STILLS = null;
function flags(bt, name) {
  const [ax, az, ar] = (FLAG_VIEW[name] ?? (() => [38, 0, 42]))(bt - BT);
  if (!STILLS) { STILLS = { qi: [], lu: [] }; scene.traverse(o => { if (o.name === 'still') (new T.Box3().setFromObject(o).getCenter(V(0, 0, 0)).x - OX > 60 ? STILLS.qi : STILLS.lu).push(o); }); }
  for (const o of STILLS.qi) o.visible = name === 'cling' || name === 'pov'; for (const o of STILLS.lu) o.visible = !['cling', 'flee', 'pov', 'scan', 'prints'].includes(name);      // (Qi's drums stand far out on the plain: where the lens looks east; Luvale's stand behind its host)
  for (const f of FLAGS) { const k = f.thrown ? cl((bt - f.t0) / E.FALL) : 1; f.holder.visible = name !== 'x' && bt >= f.t0 && hypot(f.to[0] - ax, f.to[1] - az) < ar; if (!f.holder.visible) continue;
    if (f.hero && bt < f.t0 + FLY_LOW) { lowFly(f, bt); continue; }
    const x = f.from[0] + (f.to[0] - f.from[0]) * k, z = f.from[1] + (f.to[1] - f.from[1]) * k, gy = groundAt(x, z), fall = k * k;
    f.holder.position.set(x + OX, gy + .1 + (f.h0 - .1) * (1 - fall), z + OZ); f.holder.rotation.set(-(PI / 2 - .03) * (k < 1 ? fall * (1 + .18 * sin(PI * k)) : 1), f.yaw0 + (f.yaw - f.yaw0) * sm(0, .7, k), 0); }
}

// ================================================================== the hoof prints (STORY III.6: "crisscrossing in total panic"; INVENTIONS I16-2): the record's own riders' ways across the mud's edge, and a knot of them where Corin kneels
const prints = (() => {
  // (round 03 of the Opus Longspoon builder, the lead on round 05: "the crescents read as black letters pasted on the clay": each print is now pressed in: a shade of the clay (not black, half seen through), the clay pushed
  //  up behind it as a paler ridge, two arcs so the line is broken, a fifth of them missing, larger (a hoof of the game's horse is 0.26 m) and fewer (1.6 m apart on the field, 0.85 m on the four lines of the knot))
  const list = [], add = (x, z, yaw, s = 1) => { const r = [cos(yaw), -sin(yaw)]; for (const side of [-1, 1]) list.push([x + r[0] * .22 * side + (hsh(list.length, 1) - .5) * .16, z + r[1] * .22 * side + (hsh(list.length, 2) - .5) * .16, yaw + (hsh(list.length, 3) - .5) * .7, s, s > 1.2]); };
  const inPatch = (x, z) => x > 33 && x < 50 && Math.abs(z) < 9;
  for (const m of battle.men) { if (!B.QI_CAV.includes(m.unit)) continue; let last = null; for (let bt = 2; bt <= 100; bt += .1) { const w = battle.where(m.id, bt); if (!inPatch(w.x, w.z)) { last = null; continue; } if (last && hypot(w.x - last[0], w.z - last[1]) < 1.6) continue; add(w.x, w.z, w.yaw); last = [w.x, w.z]; } }
  const kx = KNEEL.x - OX - sin(KNEEL.yaw) * .55, kz = KNEEL.z - OZ - cos(KNEEL.yaw) * .55;      // (before his knee, under his hand)
  const BANDS = [];   // (round 02: four lines that cross at their own angles, each on a band of pressed, paler clay)
  for (const [j, a] of [-1.05, -.25, .6, 1.35].entries()) { const ox = .35 * (hsh(j, 7) - .5), oz = .35 * (hsh(j, 8) - .5); BANDS.push([kx + ox, kz + oz, a]); for (let u = -2.8; u <= 2.8; u += .85) { const x = kx + ox + cos(a) * u, z = kz + oz + sin(a) * u; add(x, z, headingOf(cos(a), sin(a)), 1.25); } }
  const M = new T.Matrix4(), Q = new T.Quaternion(), Y = V(0, 1, 0), keep = list.filter((q, i) => hsh(i, 9) > .2), meshes = [];
  for (const [g, arc] of [[0, 1.15], [1, 1.5]]) {
    const mine = keep.filter((q, i) => (hsh(i, 10) < .5) === (g === 0)), mk = (r0, r1, color, opacity, off, lift) => { const geo = new T.RingGeometry(r0, r1, 12, 1, (1.5 - arc / 2) * PI, arc * PI).rotateX(-PI / 2), m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 1, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off }), mine.length);
      mine.forEach(([x, z, yaw, s], i) => { const sx = s * (.85 + .3 * hsh(i, 11)), sz = s * (.85 + .3 * hsh(i, 12)), b = lift ? .035 * s : 0; M.compose(V(x + OX + sin(yaw) * b, groundAt(x, z) + (lift ? .01 : .014), z + OZ + cos(yaw) * b), Q.setFromAxisAngle(Y, yaw), V(sx, 1, sz)); m.setMatrixAt(i, M); });
      m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = lift ? 2 : 3; scene.add(m); meshes.push(m); return m; };
    mk(.105, .15, 0xc89a74, .55, -2, true).name = 'hoof print ridges';      // (the clay pushed up behind the hoof, paler, catching the light)
    mk(.06, .118, 0x4e2e1e, .6, -3, false).name = 'hoof prints';            // (the hollow: a shade of the clay, half seen through)
  }
  const mesh = meshes[1];
  { const rim = new T.InstancedMesh(new T.PlaneGeometry(6.0, .62).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0xa87a58, roughness: 1, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), BANDS.length);      // (the bands of pressed clay the four lines run on)
    BANDS.forEach(([x, z, a], i) => { M.compose(V(x + OX, groundAt(x, z) + .008, z + OZ), Q.setFromAxisAngle(Y, -a), V(1, 1, 1)); rim.setMatrixAt(i, M); }); rim.name = 'hoof print bands'; rim.receiveShadow = true; rim.frustumCulled = false; rim.renderOrder = 1; scene.add(rim); }
  return { mesh, n: keep.length, knot: [kx, kz] };
})();

// ================================================================== the dust (acting's instanced puffs; horse-riding's dustEvents for the four horses; a puff under every third runner of a host in flight or in pursuit)
const dust = A.createDustInstanced(scene, { color: 0xb08a6a, max: 800, life: .8, size: 1.1 });
{ const ev = [], span = (p, a, b) => { try { ev.push(...R.dustEvents(p, { from: max(a, p.t0), to: min(b, p.t1), amount: .9 })); } catch { /* outside its span */ } };
  span(pHa, 0, 2.7); span(pBo, 0, 2.7); span(pLu, 6.8, 9); span(pCo, 6.8, 9.2); span(pLu, 33, END); span(pCo, 33.4, END);
  const run = (units, b0, b1, every) => { for (let bt = b0; bt < b1; bt += .25) for (const u of units) for (const st of battle.list(u, bt)) { if (st.idx % every !== round(bt * 4) % every || st.dead > 0 || st.unseated || (st.speed ?? 0) < 4) continue;
    ev.push({ t: bt - BT, kind: 'skid', at: [st.x + OX, groundAt(st.x, st.z), st.z + OZ], dir: [sin(st.yaw), cos(st.yaw)], strength: .45, n: 3, low: .3, back: 0, size: .42 }); } };
  run([...QF, ...B.QI_CAV], BT, BT + 8.2, 3); run([...B.LU_WALL, ...LU_RES, ...B.LU_CAV], 128.5, 138, 2);
  for (const e of ev) dust.burst(e, min(e.n ?? 6, 9)); }

// ================================================================== every frame
const NO_LU = new Set(['cling', 'flee', 'pov']);   // (B-27, the vanish sweep: the two are seen 42 m off in `banner` (they popped in at the cut to `halt`): drawn there)
// ---- (round 01 of the Opus Longspoon builder, 2026-12-13: the lens's room, clip 15's (INVENTIONS I15-16): a copy within 2.2 m of the lens (a horse 3.0) is not drawn, nor one within 0.9 m (a horse 1.5) of the line from the lens to what the shot is on;
// the lens's place for this frame is asked of CAMS before the bodies are posed (the director poses the bodies first), guarded so a lens that poses bodies to solve itself does not ask again)
const CAMPOS = new T.Vector3(1e9, 0, 0); let camBusy = false, CAMNAME = '', ROOM_SIGHT = null, camAtFn = null;
const HORSEY = new Set(['cavA', 'cavB', 'cavC', 'luCavA', 'loose']);
const ROOM = { charge: [4.2, 2.6], horn: [4.2, 2.6], flee: [10, 3.0], down: [5, 3.2] };   // (round 02, O16-09: flee as S9: the horses within 10 m of the lens left out, but the bearers (ROOM_KEEP))
const ROOM_KEEP = { flee: () => new Set(FLEE.keys()), banner: () => new Set([LOW]), dirt: () => new Set([DIRT_PICK?.id]) };
const THIN = { charge: { R: 12, N: 0, front: 2, keys: ['luCavA'], focus: t => { const s = pLu.at(cl(t, pLu.t0, pLu.t1)); return [s.x, s.z]; } } };   // (the riders who close on the two at the pursuit: the two nearest the Duke within 10 m are drawn, the rest of those within 10 m are not)
const thin = (list, k, name, t) => { const c = THIN[name]; if (!c || !c.keys.includes(k)) return list; const [fx, fz] = c.focus(t), d = e => hypot(e.x - fx, e.z - fz), near = list.filter(e => d(e) < c.R).sort((p, q) => d(p) - d(q)), kp = new Set(near.slice(0, c.N)); const fr = c.front != null && CAMPOS.x < 1e8 ? hypot(fx - CAMPOS.x, fz - CAMPOS.z) + c.front : -1; return list.filter(e => (d(e) >= c.R || kp.has(e)) && !(hypot(e.x - CAMPOS.x, e.z - CAMPOS.z) < fr));   /* (front: none nearer the lens than the Duke and 2 m: round 01's look had a rider's horse over him at 38.0) */ };
const roomFor = (list, k, name, t) => { if (CAMPOS.x > 1e8 || CAMNAME !== name) return list; const c = CAMPOS, keep = ROOM_KEEP[name]?.() ?? null, r0 = HORSEY.has(k) ? (name === 'hooves' ? .45 : 1.5) : 1.0;   // (B-28: in `hooves` the lens is 0.6 m up, under the bellies (HORSE_RIDING V under4): a horse leaves only inside 0.45 m (its legs' half-width), not 1.5; at 1.5 riders blinked out 1.4 m off, at 0.8 one still did (find-popins))
  return list.filter(e => { if (keep?.has(e.key)) return true; const dx = e.x - c.x, dz = e.z - c.z; return dx * dx + dz * dz >= r0 * r0; }); };   // (B-27, the vanish sweep: only a lens inside a body (1 m, a horse 1.5 m) leaves a copy out; the per-shot ROOM radii and round 03's cone behind Corin in `down` culled men in view frame by frame)
function bodies(t, name = '') {
  tNow = t; const bt = BT + t, qiL = name === 'cling' || name === 'x', luL = !NO_LU.has(name);
  if (camAtFn && name && name !== 'x' && !camBusy) { const p = camAtFn(t, name); if (p) { CAMPOS.copy(p); CAMNAME = name; } }
  for (const f of [haldor, bors, hHa, hBo]) f.visible = qiL; for (const f of [lucian, corin, hLu, hCo]) f.visible = luL;
  if (qiL) { const a = cl(t, pHa.t0, pHa.t1), b = cl(t, pBo.t0, pBo.t1); mHa.ride(pHa.at(a), seatHa(t)); mBo.ride(pBo.at(b), seatBo(t)); }
  if (luL) { const a = cl(t, pLu.t0, pLu.t1); mLu.ride(alive(pLu.at(a), t, 3), seatLu(t)); lucian.updateMatrixWorld(true); corinAt(cl(t, pCo.t0, pCo.t1)); }
  lowMan.visible = name === 'banner'; if (lowMan.visible) lowAt(t);
  armies(bt, name); flags(bt, name); hoofPrintsAt(bt); dust.update(t);
}

// ================================================================== faces (facial-acting): Haldor's terror, Bors's alarm; the Duke's joy stopped cold; Corin's doubt, his reading, his certainty
const actors = { haldor, bors, lucian, corin, low: lowMan };
const toWest = () => { const h = headOf(bors); return h.add(V(-30, 0, 4)); }, toQi = () => P(140, F + 1.5, 0), toPrints = () => V(prints.knot[0] + OX, KNEEL.y + .02, prints.knot[1] + OZ), toNeck = () => { hHa.updateMatrixWorld(true); return headOf(haldor).add(V(3, -.6, 0)); };
const watchPt = () => { const u = sm(SH.luwatch + .1, SH.luwatch + .9, tNow); return V(STIRRUP.x, KNEEL.y + 1.5 + 1.9 * u, STIRRUP.z); };   // (the Duke's eyes go up with him: from the man at the stirrup to the man in the saddle)
const toHost = () => P(24, F + 1.6, 0), toHorse = () => { hCo.updateMatrixWorld(true); return hCo.localToWorld(V(0, 1.5, 0)); };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'fear', bors: 'alarm', lucian: 'joy', corin: 'resolve', low: 'fear' },
  beats: [
    { who: 'low', t: SH.banner, emotion: 'fear', amount: .9, look: () => LOW_AIM }, { who: 'low', t: T_GO, emotion: 'fury', amount: .7, look: () => LOW_AIM }, { who: 'low', t: T_REL + .25, emotion: 'fear', amount: 1, look: () => LOW_AIM },
    { who: 'haldor', t: .05, emotion: 'fear', amount: 1, look: toNeck }, { who: 'haldor', t: 1.2, emotion: 'fear', amount: 1, look: toWest }, { who: 'haldor', t: 2.1, emotion: 'fear', amount: .9, look: toNeck },
    { who: 'bors', t: .05, emotion: 'alarm', amount: .7, look: toQi }, { who: 'bors', t: .4, emotion: 'alarm', amount: .9, look: toWest }, { who: 'bors', t: 1.7, emotion: 'doubt', amount: .7, look: 'haldor' },
    { who: 'lucian', t: SH.halt + .05, emotion: 'joy', amount: .75, look: toQi }, { who: 'lucian', t: E.WHIP, emotion: 'shout', amount: .85, look: toQi },
    { who: 'lucian', t: E.CATCH + .06, emotion: 'alarm', amount: .9, look: 'corin' }, { who: 'lucian', t: E.CATCH + 1.5, emotion: 'doubt', amount: .7, look: 'corin' }, { who: 'lucian', t: E.GO + .3, emotion: 'doubt', amount: .6, look: 'corin' },
    { who: 'lucian', t: SH.prints + .3, emotion: 'doubt', amount: .5, look: toPrints }, { who: 'lucian', t: SH.rise + .2, emotion: 'doubt', amount: .45, look: 'corin' }, { who: 'lucian', t: SH.luwatch, emotion: 'doubt', amount: .5, look: watchPt }, { who: 'lucian', t: E.SHADE + .5, emotion: 'alarm', amount: .35, look: toQi },
    { who: 'lucian', t: E.CO2 + 3.0, emotion: 'smile', amount: .6, look: 'corin' }, { who: 'lucian', t: E.CO2 + 3.9, emotion: 'joy', amount: .85, look: 'corin' }, { who: 'lucian', t: E.WHIP2 + .1, emotion: 'shout', amount: .95, look: toQi },
    { who: 'corin', t: SH.halt + .05, emotion: 'resolve', amount: .5, look: toQi }, { who: 'corin', t: E.WHIP + .5, emotion: 'doubt', amount: .6, look: toQi }, { who: 'corin', t: E.REACH, emotion: 'alarm', amount: .6, look: 'lucian' },
    { who: 'corin', t: E.CATCH + 1.3, emotion: 'resolve', amount: .7, look: 'lucian' }, { who: 'corin', t: E.LET_GO, emotion: 'doubt', amount: .6, look: toPrints }, { who: 'corin', t: T_KNEEL, emotion: 'doubt', amount: .7, look: toPrints },
    { who: 'corin', t: E.CO1 + 7.9, emotion: 'resolve', amount: .8, look: toPrints }, { who: 'corin', t: SH.tracks + .8, emotion: 'resolve', amount: .85, look: 'lucian' }, { who: 'corin', t: E.RISE, emotion: 'resolve', amount: .6, look: toHorse }, { who: 'corin', t: E.STAND, emotion: 'doubt', amount: .55, look: toQi },
    { who: 'corin', t: E.CO2 + 1.5, emotion: 'resolve', amount: .6, look: toQi }, { who: 'corin', t: E.SHADE_DOWN, emotion: 'resolve', amount: .8, look: 'lucian' }, { who: 'corin', t: E.CO2 + 3.75, emotion: 'shout', amount: .95, look: toQi },
    { who: 'corin', t: E.HORN + .4, emotion: 'fury', amount: .7, look: toQi }, { who: 'lucian', t: E.HORN + .4, emotion: 'shout', amount: .9, look: toQi },
  ],
  lines: [{ ...LINES[0], to: toQi, emotion: 'joy', amount: .85, after: 'shout' }, { ...LINES[1], to: 'lucian', emotion: 'resolve', amount: .75, after: 'resolve' }, { ...LINES[2], to: toQi, emotion: 'resolve', amount: .8, after: 'shout' }] });
const FACES = { cling: ['haldor', 'bors'], flee: [], banner: ['low'], pov: [], hooves: [] };
const LU_F = ['lucian', 'corin'];
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); for (const n of names) { const h = actors[n].head; if (h) h.rotation.z = Math.max(-.17, Math.min(.17, h.rotation.z)); } }   // (round 02, M-16-08: clip 15's I15-20)
const directors = { keep: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, FACES[n] ?? LU_F); } };

// ================================================================== the lenses
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const fixed = (pos, look, fov, rate = .02, from = 0, arc = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate, arc });
// a lens set off a point as the picture is at t0 (world axes: x east, y up, z south)
const offPoint = (pt, t0, dPos, dLook, fov, from, rate = .025, arc = 0) => { let c = null; return (t, k) => { if (!c) { bodies(t0, 'x'); const h = pt(); c = pushIn(() => ({ pos: h.clone().add(V(...dPos)), look: h.clone().add(V(...dLook)), fov }), { from, rate, arc }); bodies(t, shotAt(t).name); } return c(t, k); }; };
const mid = figs => () => figs.map(headOf).reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / figs.length);
const engAt = (id, t) => { const s = battle.state(id, BT + t); return { x: s.x + OX, z: s.z + OZ }; };
const heads = (...figs) => () => figs.map(headOf);
const lowHead = t => { const p = engAt(LOW, t); return V(p.x, F + 1.7, p.z); };
const travel = (subj, o) => { const c = travelCam(subj, { ground: F, ...o }); return (t, k) => c(t, k); };
const lead2 = t => { const a = pLu.at(cl(t, pLu.t0, pLu.t1)), b = pCo.at(cl(t, pCo.t0, pCo.t1)); return { x: .6 * a.x + .4 * b.x, z: .6 * a.z + .4 * b.z }; };      // (the Duke leads by half a second: the lens is on him, Corin at his shoulder)
const both = t => { const a = pLu.at(cl(t, pLu.t0, pLu.t1)), b = pCo.at(cl(t, pCo.t0, pCo.t1)); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; };
const kneelPt = () => V(KNEEL.x, KNEEL.y, KNEEL.z);
// ---- Lenses by the camera skill (CAMERA_SHOTS; the lead's lesson from clip 12's critic, 2026-12-12): no lens is a place typed by hand. frameFor solves each frame on the figures as the film poses them at the beat: the kind of shot gives
// the size, the height and the angle of view; `side` is counted round from the way Luvale faces Qi (east): 0 is from the east, negative from the north-east, where the lenses of the mud's edge stand, so the line between the Duke and
// Corin is never crossed. A hold is pushed in 8 % a second (the skill's reference; 3-6 % on the long wides), solved for the moment `from` names. A man who moves is followed through framedShot's keys. The lenses that travel are travelCam's.
const EAST = -PI / 2, LENSES = [], r2 = v => +v.toFixed(2);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t, shotAt(t).name); } return c(t, k); }; };
const solved = (what, subj, o) => { const q = frameFor(subj, { facing: EAST, ...o });   /* (round 02, O16-08: the kind's own Dutch tilt kept: round 01 forced it to 0) */ LENSES.push({ what, pos: q.pos.toArray().map(r2), look: q.look.toArray().map(r2), fov: q.fov, size: r2(q.fit.size), dist: r2(q.fit.dist), short: q.fit.short, headOut: q.fit.headOut, out: q.fit.out }); return q; };
const framed = (what, subj, t0, o, { from = t0, rate = .08, arc = 0 } = {}) => lazy(() => { bodies(t0, 'x'); const q = solved(what, typeof subj === 'function' ? subj() : subj, typeof o === 'function' ? o() : o); return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: q.roll ?? 0 }), { from, rate, arc }); });
const followed = (what, subj, keys) => lazy(() => { const c = framedShot({ pose: t => bodies(t, 'x'), subject: subj, keys: keys.map(({ also, ...q }) => ({ facing: EAST, ...q, tilt: 0, ...(also ? { also: also(q.t) } : {}) })) }); LENSES.push({ what, keys: (c.keys ?? []).map(q => ({ t: q.t, pos: q.c.pos.toArray().map(r2), size: r2(q.c.fit.size), short: q.c.fit.short })) }); return c; });
// (a horse on its path, for a frame that must hold it: the top of its head, a fore hoof, a hind hoof)
const horseBox = (p, t) => { const h = p.at(cl(t, p.t0, p.t1)), d = [-sin(h.yaw), -cos(h.yaw)], g = KNEEL.y; return [V(h.x + 1.75 * d[0], g + 2.45, h.z + 1.75 * d[1]), V(h.x + 1.3 * d[0], g, h.z + 1.3 * d[1]), V(h.x - 1.2 * d[0], g, h.z - 1.2 * d[1])]; };
const riderTop = (p, t) => { const h = p.at(cl(t, p.t0, p.t1)); return V(h.x, KNEEL.y + hY + .2, h.z); };   // (round 03, O16-15 / Gemini: 3.05 cut the Duke's head: his head's top is hY + 0.2)      // (the top of a rider's head in the saddle of a horse of 1.68)
// ---- (round 01 of the Opus Longspoon builder, 2026-12-13: every lens a copy of a test scene by its own numbers (clip16/ANNOTATED_STORY.md, "Round 01 of the Opus builder"): hY is the Duke's horse's rider's head over the ground,
// the measure the horse-riding test's lenses are written in (its Y.head / S0.head / hY); a hold's direction is counted as `side` above (0 from the east, negative from the north-east)
const MLU = (() => { try { return R.mountMeasure(hLu); } catch { return null; } })(), hY = MLU?.head ?? 4.0, MHA = (() => { try { return R.mountMeasure(hHa); } catch { return MLU; } })() ?? { chest: 2.6 };
const RIDER_HEAD = hY - .15;
const dirOf = s => [cos(s * PI / 180), sin(s * PI / 180)];
const held = (t0, make, { from = t0, rate = .025, arc = 0 } = {}) => lazy(() => { bodies(t0, 'x'); const q = make(); LENSES.push({ what: q.what, pos: q.pos.toArray().map(r2), look: q.look.toArray().map(r2), fov: q.fov }); return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: q.roll ?? 0 }), { from, rate, arc }); });
const copyAt = (what, look, s, dist, drop, fov) => { const d = dirOf(s); return { what, look, pos: look.clone().add(V(d[0] * dist, -drop, d[1] * dist)), fov }; };
const fleeHeads = t => [...FLEE.keys()].slice(0, 5).map(id => { const p = engAt(id, t); return V(p.x, F + RIDER_HEAD, p.z); });
// (the dirt's runner: before he sets off his place is drawn back along his run, so the travelling lens has a way from its first frame)
const dirtRoute = (() => { let r = null; return t => { if (!r) { const d = dirtPick(); if (!d) { r = () => ({ x: 88 + OX, z: OZ }); } else { const id = d.id; let t1 = SH.dirt; for (; t1 < END - .3; t1 += .05) { const a = battle.state(id, BT + t1), b = battle.state(id, BT + t1 + .1); if (hypot(b.x - a.x, b.z - a.z) > .25) break; }
  const a = battle.state(id, BT + t1), b = battle.state(id, BT + t1 + .5), v = hypot(b.x - a.x, b.z - a.z) / .5 || 4, fx = (b.x - a.x) / (v * .5 || 1), fz = (b.z - a.z) / (v * .5 || 1);
  r = tt => tt >= t1 ? engAt(id, tt) : { x: a.x + OX + fx * v * (tt - t1), z: a.z + OZ + fz * v * (tt - t1) }; } } return r(t); }; })();
// (round 02 of the Opus Longspoon builder, O16-03 / O16-04 / M-16-03: prints and tracks are one lens: HORSE_RIDING S6 `stuck`'s ground lens by its numbers, horseRidingMoves.js:521 (0.35 m off the ground, 2.4 m back and
//  1.7 m aside, looking at the thing in the ground at 0.45 m, fov 40, drifting in 0.3 m/s), from before him onto the knot of prints his hand comes down on; in `tracks` CAMERA_SHOTS S1's rack (cameraShotsFilm.js:298,
//  12 frames) from the prints to his face, the look rising with it)
const PR = { fwd: [-sin(KNEEL.yaw), -cos(KNEEL.yaw)], rt: [cos(KNEEL.yaw), -sin(KNEEL.yaw)] };
const groundLens = t => { const u = t - SH.prints, d = 2.4 - .3 * u, X = prints.knot[0] + OX, Z = prints.knot[1] + OZ, g = KNEEL.y, k = sm(SH.tracks, SH.tracks + .4, t), hd = headOf(corin);   /* (c16r2a: at S6's 0.35 m the flat prints were edge-on and unseen: the lens 1.35 m up, looking down on them at about 30 degrees) */
  const lk = V(X, g + .05, Z).lerp(V(hd.x, hd.y - .1, hd.z), .85 * k); const sd = 1.7 - 1.0 * k; return { pos: V(X + PR.fwd[0] * d + PR.rt[0] * sd, g + 1.35 - .75 * k, Z + PR.fwd[1] * d + PR.rt[1] * sd), look: lk, fov: 40 }; };   /* (c16r2c: and comes round to his front, 1.7 m aside to 0.7 m, so the bent face is seen from before it) */   // (c16r2b: in tracks the lens comes down to his face as the focus racks, 1.35 m to 0.6 m)
// (round 03, the lead on round 05: "tracks: the head is tilted and cut, the face barely reads": CAMERA_SHOTS S1 `watch` (cameraShotsFilm.js:336): one lens that does not move, the near thing sharp, then the focus racked in 12 frames
//  (0.4 s) at 0.45 s to the face behind it. The lens before his face along the way his head looks, a little to the side away from his horse, 0.55 m off the ground, level, so the prints lie in the lower frame and his face,
//  bent to them, is whole and upright in the upper; fov 46 holds both)
const TRK = (() => { let c = null; return () => { if (c) return c; const hd = headOf(corin), hf = corin.head.localToWorld(V(0, 0, -1)).sub(corin.head.getWorldPosition(V(0, 0, 0))); hf.y = 0; if (hf.lengthSq() < 1e-4) hf.set(PR.fwd[0], 0, PR.fwd[1]); hf.normalize();
  const hr = V(-hf.z, 0, hf.x), hs = pCo.at(cl(KIT.KNEE, pCo.t0, pCo.t1)), away = Math.sign((hd.x - hs.x) * hr.x + (hd.z - hs.z) * hr.z) || 1, g = KNEEL.y;
  const pos = V(hd.x + hf.x * 2.0 + hr.x * .45 * away, g + .55, hd.z + hf.z * 2.0 + hr.z * .45 * away), mid = V(hd.x + hf.x * .7, (hd.y + g + .55) / 2 + .02, hd.z + hf.z * .7);
  console.info('clip16 r03 tracks', JSON.stringify({ head: hd.toArray().map(v => +v.toFixed(2)), g: +g.toFixed(2), away }));
  return (c = { pos, look: mid, fov: 46 }); }; })();
// (B-54: the pull is the shared rackFocus, so the director knows the soft face before it is a rack's start and holds his face sharp at its eyes after it, with no jump)
const CAMS = {
  // (round 01 of the Opus Longspoon builder, 2026-12-13: HORSE_RIDING S6 `duck` by its numbers, horseRidingMoves.js:520 (its `beside`, :486): beside his way on his right at 3.0 m, at his chest less 0.4 m, looking at his chest and 0.05 m, 4.6 m ahead, aimed at him, not gaining; 30 degrees)
  cling: few(travel(t => { const s = pHa.at(cl(t, pHa.t0, pHa.t1)); return { x: s.x, z: s.z }; }, { side: 1, dist: 3.0, height: MHA.chest - .4, lookUp: MHA.chest + .05, ahead: 4.6, gain: 0, aim: 1, from: 0, fov: 30 }), heads(haldor), { behind: 14 }),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: CROWD_SHOTS S9 `chaseRider` by its numbers, crowdShotsFilm.js:345-346: ahead of one rider (the middle bearer) on his right, 3.8 m out, 1.4 m up, looking at 2.15 m, 7 m ahead and giving ground 1.4 m/s
  // slower than he comes, 0.5 m past him, 42 degrees, 7 of Dutch; the few are the story's bearers (the test's fewLens, behind 8, on their heads), the riders round them soft)
  flee: (() => { const c = travel(t => engAt(FLEE_MID, t), { side: 1, dist: 3.8, height: 1.4, lookUp: 2.15, ahead: 7, gain: -1.4, aim: 1, lookAhead: .5, fov: 42, tilt: -7, from: SH.flee });
    return (t, k) => Camera.fewSharp(c(t, k), fleeHeads(t), { behind: 8 }); })(),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: CROWD_SHOTS S6 `rushOne` by its numbers, crowdShotsFilm.js:335-336: ahead of the one man on his right, 2.2 m out, 1.0 m up, looking at 1.68 m, 4.0 m ahead and giving ground 1.3 m/s slower than he
  // comes, 0.4 m past him, 36 degrees, 8 of Dutch, the few his head (behind 8.5); as he throws, the lens's time eases to a stand (kept from round 03: about 0.35 s, as the brake of Corin's run), so his banner falls and lies
  // before it while he runs on past it at 2.2 m)
  banner: (() => { const c = travel(t => engAt(LOW, t), { side: 1, dist: 2.4, height: 1.3, lookUp: 1.68, ahead: 6.0, gain: -1.3, aim: 1, lookAhead: .4, fov: 36, tilt: 8, from: SH.banner }), tA = E.LOW_AT - BT + .05, D = .35, tc = t => t < tA ? t : tA + D * (1 - Math.exp(-(t - tA) / D));
    const fl = FLAGS.find(q => q.id === LOW), fm = fl ? V((fl.to[0] + fl.tip[0]) / 2 + OX, F + .15, (fl.to[1] + fl.tip[1]) / 2 + OZ) : null;   // (the look comes down onto the banner as the lens stands: 0.6 s from the throw)
    return (t, k) => { const o = c(tc(t), k), w = fm ? sm(tA + .15, tA + .75, t) : 0; if (w > 0) o.look = o.look.clone().lerp(fm, w); return Camera.fewSharp(o, [w > .5 ? fm : lowHead(tc(t))], { behind: 8.5 }); }; })(),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: HORSE_RIDING S5 `stop` by its numbers, horseRidingMoves.js:514, on the Duke's horse: 0.9 hY short of his stop along his way, closing 0.1 hY a second, 2.0 hY out on his left (the test's lens is on
  // the rider's left too), 0.27 hY up; looking 0.55 of the way from the horse to its stop, at 0.45 hY; 38 degrees. Corin pulls up beyond him)
  halt: (() => { const SP = [LU_HALT[0] + OX, LU_HALT[1] + OZ], A0 = [24.5 + OX, -1.55 + OZ], Ln = hypot(SP[0] - A0[0], SP[1] - A0[1]), f = [(SP[0] - A0[0]) / Ln, (SP[1] - A0[1]) / Ln], s = [f[1], -f[0]], g = gW(SP[0], SP[1]);
    const c = t => { const u = t - SH.halt, h = pLu.at(cl(t, pLu.t0, pLu.t1)), b = .9 - .1 * u; return { pos: V(SP[0] + f[0] * b * hY + s[0] * 2.0 * hY, g + .27 * hY, SP[1] + f[1] * b * hY + s[1] * 2.0 * hY), look: V(h.x + (SP[0] - h.x) * .55, g + .45 * hY, h.z + (SP[1] - h.z) * .55), fov: 38 }; };
    return few(c, heads(lucian, corin), { behind: 4 }); })(),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: ARM_ACTING G21 `cheer` by its numbers, armActingMoves.js:248 (its `lens`, :225): 5.62 m from the two, 0.8 m under the look at their heads, 38 degrees, pushed 2.5 % a second with an arc of -1; from the
  // north-east as before (side -34, the line between them not crossed), both sharp)
  whip: twoSharp(held(SH.whip + .2, () => copyAt('whip', mid([lucian, corin])(), -34, 5.62, .8, 38), { from: SH.whip, rate: .025, arc: -1 }), lucian, corin),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: BODY_ACTING S11 `push` by its numbers, bodyActingMoves.js:551 and :602: the two framed at 0.66, the lens at 0.95 of their height, 36 degrees, margin 0.04, the raised hand's place inside; pushed 5 % a
  // second with an arc of 2; both sharp. Round 03's insert on the wrist at 26 degrees was a dark blur at 12.0)
  catch: twoSharp(framed('catch', [lucian, corin], E.CATCH + .1, () => ({ ...shotKind('twoShot'), size: .66, side: -36, height: .95, fov: 36, margin: .04, also: [wristOf().add(V(0, .8, 0))] }), { from: SH.catch, rate: .05, arc: 2 }), lucian, corin),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: CAMERA_SHOTS S15 `two2` by its kind, cameraShotsFight.js:210: a three-quarter two-shot under twoSharp, pushed in; kept)
  giant: twoSharp(framed('giant', [corin, lucian], SH.giant + .3, { ...shotKind('twoShot'), size: 1.0, side: -43, height: 'chest' }, { from: SH.giant + .9 }), corin, lucian),
  // (the lens goes down and along with him: in the saddle, on his feet, on his knee)
  // (from the east-north-east, so that the Duke, standing at the halt, is behind him and whole: from the north-east the Duke's head was out of the top, the scout's HEAD of 16:31 and the takeover's look8)
  // (round 02 of the Opus Longspoon builder, O16-11 / B-16-05: HORSE_RIDING S14 `hurryOff2` by its numbers, horseRidingMoves.js:565: square to the horse's way on the side he comes down, 7.2 m out, at half the rider's
  //  head height and 0.1 m, the frame 1.3 of it high (fovFor); travelling with the horse to the drop, settling over the landing, then turning with him to where he kneels)
  down: few((() => { let D = null; return t => { if (!D) { const a = pCo.at(KIT.LAND - .7), b = pCo.at(KIT.LAND - .35), fl = hypot(b.x - a.x, b.z - a.z) || 1, f = [(b.x - a.x) / fl, (b.z - a.z) / fl], r = [-f[1], f[0]], sg = Math.sign((KNEEL.x - b.x) * r[0] + (KNEEL.z - b.z) * r[1]) || 1;
      D = { O: [b.x, b.z], f, n: [r[0] * sg, r[1] * sg], sl: (KNEEL.x - b.x) * f[0] + (KNEEL.z - b.z) * f[1], up: .5 * hY + .1, fov: 2 * Math.atan(hY * 1.3 / 2 / 7.2) * 180 / PI, g: KNEEL.y }; }
    const h = pCo.at(cl(min(t, KIT.LAND - .35), pCo.t0, pCo.t1)), sh = (h.x - D.O[0]) * D.f[0] + (h.z - D.O[1]) * D.f[1], k = sm(SH.down + .2, KIT.LAND - .35, t), k2 = sm(KIT.LAND, KIT.LAND + 1.1, t), s0 = sh + (D.sl - sh) * k, c = corin.getWorldPosition(V(0, 0, 0));
    const lk = V(D.O[0] + D.f[0] * (s0 - .2) + D.n[0] * .7, D.g + D.up, D.O[1] + D.f[1] * (s0 - .2) + D.n[1] * .7).lerp(V(c.x, D.g + D.up - .5 * k2, c.z), k2);
    return { pos: V(D.O[0] + D.f[0] * (s0 + 1.2 - .6 * k2) + D.n[0] * 5.5, D.g + D.up, D.O[1] + D.f[1] * (s0 + 1.2 - .6 * k2) + D.n[1] * 5.5), look: lk, fov: D.fov }; }; })(),   /* (round 03, the lead: 'small and dark on dark': 5.5 m out, not 7.2, so the horse and rider fill the frame) */ heads(corin), { behind: 9 }),
  // (an insert from over flat ground: frameFor sizes a subject that stands and is seen from its side, and has no measure for a knot of prints seen from above; the lens is laid from the knot, 3 m up on the north side, and pushed in as every hold is)
  prints: (t, k) => Camera.fewSharp(groundLens(t, k), [toPrints()], { behind: 1.5 }),
  // (round 01 of the Opus Longspoon builder: CAMERA_SHOTS S14 `last` by its kind, cameraShotsFilm.js:379 (a close-up by framedShot, pushed in 8 % a second); round 03's numbers kept: with the test's own size and x a horse stood between the lens and him)
  tracks: rackFocus((t, k) => { const c = TRK(); return Camera.fewSharp({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }, [corin], { behind: 1.2 }); },
    { from: toPrints, to: corin, at: SH.tracks + .45, frames: .4 * FPS, fps: FPS }),
  // (round 01 of the Opus Longspoon builder: HORSE_RIDING S1 `on` (horseRidingMoves.js:499) does not fit here: its lens on the near side, 5.2 m out, stood behind the Duke's horse, which is 3.35 m off on that side;
  // round 03's lens is kept, not a copy)
  rise: few(framed('rise', corin, SH.rise + .1, () => { const h = pCo.at(E.RISE); return { ...shotKind('free'), size: .45, side: -65, height: 'chest', fov: 36, also: [V(STIRRUP.x, KNEEL.y + 1.95, STIRRUP.z), V(STIRRUP.x, KNEEL.y, STIRRUP.z), V(h.x, KNEEL.y + 1.75, h.z), riderTop(pLu, E.RISE)] }; }, { from: E.BACK - .1, rate: .06 }), heads(corin), { behind: 8 }),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: CAMERA_SHOTS S14 `last` by its numbers, cameraShotsFilm.js:379, as `tracks`)
  luwatch: few(framed('luwatch', lucian, SH.luwatch + .4, { ...shotKind('closeUp'), tilt: 0, side: 'frontLeft', x: .12 },   /* (the tilt sweep, 2026-12-15: he watches, level) */ { from: SH.luwatch, rate: .08 }), heads(lucian), { behind: 6 }),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: ARM_ACTING G5 `shade` by its numbers, armActingMoves.js:232 (its `lens`, :225): 3.2 m from him, 0.15 m under the look at his neck (0.35 under his head), 30 degrees, pushed 2.5 % a second with an
  // arc of -2; from the north-east as before, so the hand at his brow and the elbow out are on the near side)
  scan: few(held(SH.scan + .9, () => copyAt('scan', headOf(corin).add(V(0, .05, 0)), -29, 3.7, .15, 30), { from: SH.scan, rate: .025, arc: -2 }), heads(corin), { behind: 6 }),
  // (what he sees: the lens is at his eyes as he stands in his stirrups, on the banners lying before him; the plain and what is left of Qi beyond)
  // (change 2: a long lens from his eyes on the nearest banner lying 12-48 m before him and every other within 16 degrees of it, so the cloth reads: the takeover's first look had the whole plain at 38 degrees, the banners specks)
  // (round 02 of the Opus Longspoon builder, O16-02 / B-16-03: no POV can make a banner read at 15-45 m; an insert on the banners lying, HORSE_RIDING S6 `stuck` by its numbers, horseRidingMoves.js:521: 0.35 m
  //  off the mud, 2.4 m back and 1.7 m aside, looking at the nearest at 0.45 m, fov 40, drifting in 0.3 m/s; the banner with the most others lying within 7 m of it, the others beyond it, soft)
  pov: (() => { let c = null; return (t, k) => { if (!c) { const ly0 = FLAGS.filter(q => q.t0 < BT + SH.pov - .5), lying = ly0.some(q => q.to[0] > 40) ? ly0.filter(q => q.to[0] > 40) : ly0, md = q => [q.to[0] + .78 * (q.tip[0] - q.to[0]), q.to[1] + .78 * (q.tip[1] - q.to[1])];   /* (c16r2a: the banners before him, east of x 40; the look on the cloth, 0.78 of the way up the pole) */ let best = null;
      for (const q of lying) { const m = md(q), oth = lying.filter(o => o !== q && hypot(md(o)[0] - m[0], md(o)[1] - m[1]) < 7), sc = oth.length - .01 * Math.abs(m[0] - 50); if (!best || sc > best.sc) best = { q, m, oth, sc }; }
      const m = best.m, o = best.oth.length ? best.oth.map(md).reduce((a, p) => [a[0] + p[0] / best.oth.length, a[1] + p[1] / best.oth.length], [0, 0]) : [m[0] + 5, m[1]], dl = hypot(o[0] - m[0], o[1] - m[1]) || 1, d = [(o[0] - m[0]) / dl, (o[1] - m[1]) / dl], sd = [-d[1], d[0]], X = m[0] + OX, Z = m[1] + OZ, g = gW(X, Z);
      console.info('clip16 r02 pov', JSON.stringify({ near: best.q.id, others: best.oth.map(q => q.id), at: m.map(v => +v.toFixed(1)) }));
      c = tt => { const u = tt - SH.pov, b = 2.4 - .3 * u; return { pos: V(X - d[0] * b + sd[0] * 1.7, g + 1.2, Z - d[1] * b + sd[1] * 1.7), look: V(X, g + .1, Z), fov: 40 }; }; c.at = V(X, g + .1, Z); }   // (c16r2a: at 0.35 m the cloth lying flat was a line: the lens 1.2 m up)
    return Camera.fewSharp(c(t, k), [c.at], { behind: 3 }); }; })(),
  // (the order: the skill's low hero on the two, the whip up inside the frame)
  // (round 02 of the Opus Longspoon builder, O16-05 / B-16-02: CAMERA_SHOTS S4 `hero` by its numbers, cameraShotsFilm.js:346 (HERO_LENS :323: lowHero from the knee, side frontLeft, x .2, fov 56, pushed in from size 1.0 to 1.5), on Corin who speaks; the sky behind his head, the host under the frame)
  pursue: few(framed('pursue', corin, SH.pursue + .3, { ...shotKind('lowHero'), side: 'frontLeft', x: .2, fov: 56, size: 1.0 }, { from: SH.pursue, rate: .1 }), heads(corin), { behind: 6 }),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: HORSE_RIDING S5 `start` by its numbers, horseRidingMoves.js:511, on the Duke's horse where it stands at the horn: 1.81 hY ahead along his way and going on 0.29 hY a second, 1.61 hY out on his
  // left (the test's right, mirrored so the Duke is the nearer and Corin beyond him), 0.26 hY up; looking 0.8 of the way to the horse and 0.13 hY on, at 0.52 hY; 40 degrees. The host roars behind them)
  horn: few((() => { const S0 = [LU_END[0] + OX, LU_END[1] + OZ], g = gW(S0[0], S0[1]), f = [1, 0], s = [f[1], -f[0]];
    return t => { const u = t - SH.horn, h = pLu.at(cl(t, pLu.t0, pLu.t1)), a = (1.81 + .29 * u) * hY, lk = .8 * ((h.x - S0[0]) * f[0] + (h.z - S0[1]) * f[1]) + .13 * hY;
      return { pos: V(S0[0] + f[0] * a + s[0] * 1.61 * hY, g + .26 * hY, S0[1] + f[1] * a + s[1] * 1.61 * hY), look: V(S0[0] + f[0] * lk, g + .52 * hY, S0[1] + f[1] * lk), fov: 40 }; }; })(), heads(lucian, corin), { behind: 5 }),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: HORSE_RIDING S5 `charge` by its numbers, horseRidingMoves.js:512: a low lens before the Duke's gallop, 2.45 hY ahead of him and closing 0.35 hY a second, 0.48 hY out on his left (the test's right,
  // mirrored: on his right Corin's horse runs through it), 0.23 hY up, looking at him at 0.48 hY, 36 degrees; the way is east, the pursuit's)
  charge: few(t => { const s = pLu.at(cl(t, pLu.t0, pLu.t1)), k = t - SH.charge, f = [1, 0], sd = [f[1], -f[0]], g = gW(s.x, s.z), q = (2.45 - .2 * k) * hY;   /* (round 02, O16-06: closing .2 hY a second, not .35: at .35 his head went out of the top by 37.7) */
    return { pos: V(s.x + f[0] * q + sd[0] * .48 * hY, g + .23 * hY, s.z + f[1] * q + sd[1] * .48 * hY), look: V(s.x, g + .52 * hY, s.z), fov: 36 }; }, heads(lucian), { behind: 4.5 }),
  // (B-28, OPPS-clip16 row 2: HORSE_RIDING V `under4` by its numbers, horseRidingMoves.js:531-533: the lens on the ground (0.1 of the horse's top, here 0.25 m) where it is clear of every rider's way in the shot
  // (the test's gap between two lines: the place 2.6-3.8 m past the banner, up to 2.4 m to either side, farthest from every rider), creeping 0.3 m on, looking back over the banner at the rows to come (4.35 lengths, at 0.61
  // of the top), 50 degrees; the banner in the foreground)
  hooves: (() => { let c = null; return (t, k) => { if (!c) { const f = HFL, fm = f ? V((f.to[0] + f.tip[0]) / 2 + OX, 0, (f.to[1] + f.tip[1]) / 2 + OZ) : P(60, 0, 0); fm.y = gW(fm.x, fm.z) + .1;
      const TR = HOOVES.tracks.map(tr => tr.p.filter(Boolean).map(q => [q[1] + OX, q[2] + OZ]));
      // (B-28 follow-up, 2026-12-14, the coordinator: at 34.82-34.92 and 35.12 a horse's leg filled the picture; no leg or body may cover more than about half of it for more than 2 frames) each place
      // is played through the shot a frame at a time and each horse's share of the picture measured on its own: its barrel and rider (the battle horse's own measure, hLu.measure: its length, width and belly to its top, and a rider 0.9 m over it) at its nearest point, and
      // its four legs (posts a seventh of its width, up to its belly) each at its own distance. A horse over half the picture is a covered frame; no run of covered frames may last more than 2, and of the places that keep
      // to that the one with the most frames of a horse taking 10-50% of it is kept (the test's under4 look: legs passing over a low lens)
      // (every horse the shot draws near the banner: Luvale's riders, Qi's riders, Qi's riderless horses (battle.horseOf, the `loose` crowd) and the fallen, lying where they fell, taken as standing)
      const A0 = BT + SH.hooves - .3, TRK = []; for (const u of [...B.LU_CAV, ...B.QI_CAV]) for (const st of battle.list(u, A0)) { const p = []; for (let k = 0; k <= 34; k++) { const bt = A0 + k * .05, q = battle.state(st.id, bt); if (q.unseated) { const h = battle.horseOf(st.id, bt); p.push(h ? [bt, h.x, h.z, h.yaw ?? q.yaw ?? 0] : null); } else p.push([bt, q.x, q.z, q.yaw ?? 0]); } TRK.push(p); }
      const HT = TRK.filter(p => p.some(q => q && hypot(q[1] + OX - fm.x, q[2] + OZ - fm.z) < 24)), TH = Math.tan(25 * PI / 180), TW = TH * 16 / 9;
      const posAt = (p, bt) => { const k = (bt - A0) / .05, i = Math.floor(k), f = k - i, q0 = p[i], q1 = p[i + 1]; if (!q0 || !q1) { const q = q0 ?? q1; return q ? [q[1] + OX, q[2] + OZ, q[3]] : null; } return [q0[1] + (q1[1] - q0[1]) * f + OX, q0[2] + (q1[2] - q0[2]) * f + OZ, q0[3]]; };
      const HM = hLu.measure ?? { length: 2.4, width: .6, belly: .85, top: 2.0 }, HL = HM.length / 2, HWd = HM.width / 2, LW = HM.width * .14, LEGS4 = [[.6 * HL, .6 * HWd], [.6 * HL, -.6 * HWd], [-.6 * HL, .6 * HWd], [-.6 * HL, -.6 * HWd]], HY = (lo, hi, fw) => (cl((hi - .6) / (fw * TH), -1, 1) - cl((lo - .6) / (fw * TH), -1, 1)) / 2;
      const playOf = (Q, keep = false) => { const d0 = V(fm.x - Q[0], 0, fm.z - Q[1]).normalize(); let run = 0, worst = 0, bad = 0, near = 0; const per = [];
        for (let n = 0; n <= 36; n++) { const t = SH.hooves + n / 30, u = cl(n / 36), cx = Q[0] + d0.x * .3 * u, cz = Q[1] + d0.z * .3 * u; let big = 0;
          for (const p of HT) { const h = posAt(p, BT + t); if (!h) continue; const fx = Math.sin(h[2]), fz = Math.cos(h[2]); let lo = 9, hi = -9, fn = 1e9, cov = 0;
            const at = (al, la) => { const px = h[0] + fx * al + fz * la - cx, pz = h[1] + fz * al - fx * la - cz; return [px * d0.x + pz * d0.z, (-px * d0.z + pz * d0.x)]; };
            for (const al of [-HL, -HL / 2, 0, HL / 2, HL]) for (const la of [-HWd, HWd]) { const [fw, lt] = at(al, la); if (fw < .1) continue; const sx = lt / (fw * TW); lo = min(lo, sx); hi = max(hi, sx); fn = min(fn, fw); }
            if (fn < 1e8) cov += (cl(hi, -1, 1) - cl(lo, -1, 1)) / 2 * HY(HM.belly, HM.top + .9, fn);
            for (const [al, la] of LEGS4) { const [fw, lt] = at(al, la); if (fw < .1) continue; const sx = lt / (fw * TW), hw = LW / 2 / (fw * TW); cov += max(0, cl(sx + hw, -1, 1) - cl(sx - hw, -1, 1)) / 2 * HY(0, HM.belly, fw); }
            big = max(big, min(1, cov)); }
          if (keep) per.push(+big.toFixed(2));
          if (big > .5) { bad++; run++; worst = max(worst, run); } else { run = 0; if (big > .1) near++; } }
        return { worst, bad, near, per }; };
      let best = null; for (const ahead of [1.8, 2.2, 2.6, 3.0, 3.4, 3.8, 4.2]) for (let side = -6; side <= 6.01; side += .25) { const Q = [fm.x + ahead, fm.z + side]; let d = 1e9; for (const p of HT) for (const q of p) if (q) d = min(d, hypot(q[1] + OX - Q[0], q[2] + OZ - Q[1])); const pl = playOf(Q);   // (d: from every horse drawn near, in the shot)
        const sc = -10 * max(0, pl.worst - 2) - .3 * pl.bad + .03 * pl.near + .6 * min(d, 2.2) - .03 * Math.abs(side) - .05 * (ahead - 1.8); if (!best || sc > best.sc) best = { sc, d, Q, pl }; }   // (B-28 follow-up: the frames showed a near leg at 35.4 the measure missed: the lens kept about 2.2 m from every horse's middle)
      window.__hooves = { Q: best.Q, d: best.d, fm: [fm.x, fm.z], tracks: HT.length, HM: [HM.length, HM.width, HM.belly, HM.top].map(v => +v.toFixed(2)), ...playOf(best.Q, true) };
      const Q = best.Q, dir = V(fm.x - Q[0], 0, fm.z - Q[1]).normalize(), g = gW(Q[0], Q[1]); console.info('clip16 b28 hooves', JSON.stringify({ gap: +best.d.toFixed(2), at: Q.map(v => +(v).toFixed(1)) }));
      c = t => { const u = cl((t - SH.hooves) / 1.2); return { pos: V(Q[0] + dir.x * .3 * u, g + .6, Q[1] + dir.z * .3 * u), look: V(Q[0] + dir.x * 10.4, g + 1.0, Q[1] + dir.z * 10.4), fov: 50, fm }; }; }
    const o = c(t); return Camera.fewSharp({ pos: o.pos, look: o.look, fov: o.fov }, [o.fm], { behind: 10 }); }; })(),
  // (round 01 of the Opus Longspoon builder, 2026-12-13: CAMERA_SHOTS S8 `inside` by its numbers, cameraShotsFilm.js:355: at the ground ahead of a man of the front rank, 0.7 m out on the banner's side, 0.3 m up, looking at 1.2 m, 7 m ahead and giving ground
  // 1.6 m/s slower than he comes, aimed at him, 40 degrees, 5 of Dutch; the man is the one whose run passes nearest a banner lying in the dirt (dirtPick), so the banner lies between the lens and the host as it comes on
  dirt: (() => { let c = null; return (t, k) => { if (!c) { const d = dirtPick(), s0 = d?.side ?? 1, mk = (side, dist, ahead) => travel(dirtRoute, { side, dist, height: .3, lookUp: 1.2, ahead, gain: -1.6, aim: 1, fov: 40, tilt: -5, from: END - 1.2 }), wet = (X, Z) => gW(X, Z) < F - .1;
      let best = null; for (const [side, dist, ahead] of [[s0, .7, 7], [-s0, .7, 7], [s0, 2, 6], [-s0, 2, 6], [s0, 3.5, 5], [-s0, 3.5, 5], [s0, .7, 4.5], [-s0, .7, 4.5]]) { const cc = mk(side, dist, ahead); let n = 0; for (let tt = SH.dirt; tt < END; tt += .25) { const o = cc(tt, 0), r = dirtRoute(tt); for (let u = .05; u < 1; u += .1) if (wet(o.pos.x + (r.x - o.pos.x) * u, o.pos.z + (r.z - o.pos.z) * u)) n++; } if (!best || n < best.n) best = { n, side, dist, ahead }; if (n === 0) break; }
      console.info('clip16 r03 dirt', JSON.stringify(best)); c = mk(best.side, best.dist, best.ahead); }   // (round 03: the sky-coloured pool before the lens: the first of these sides and distances with no pool between the lens and the runner)
    const o = c(t, k), r = dirtRoute(t); return Camera.fewSharp(o, [V(r.x, F + 1.6, r.z)], { behind: 6 }); }; })(),
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=up:x,y,z,lx,ly,lz,fov in Longspoon's own metres)
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const SHOT_NAMES = SHOTS.map(sh => sh.name), lenOf = n => { const i = SHOT_NAMES.indexOf(n); return (i + 1 < SHOT_NAMES.length ? SH[SHOT_NAMES[i + 1]] : END) - SH[n]; };   // (from the shot starts: sequence() keeps no .frames)
camAtFn = (t, name) => { if (camBusy || !CAMS[name]) return null; camBusy = true; try { return CAMS[name](t, cl((t - SH[name]) / lenOf(name)))?.pos ?? null; } catch { return null; } finally { camBusy = false; } };
ROOM_SIGHT = { down: t => pCo.at(cl(min(t, KIT.LAND), pCo.t0, pCo.t1)), cling: t => pHa.at(cl(t, pHa.t0, pHa.t1)), flee: t => engAt(FLEE_MID, t), banner: t => engAt(LOW, min(t, E.LOW_AT - BT + .4)), halt: t => pLu.at(cl(t, pLu.t0, pLu.t1)), horn: t => pLu.at(cl(t, pLu.t0, pLu.t1)), charge: t => pLu.at(cl(t, pLu.t0, pLu.t1)), dirt: t => dirtRoute(t) };
console.info('clip16 r01', JSON.stringify({ hY: +hY.toFixed(3), chestHa: +(MHA.chest ?? 0).toFixed(3), flee: [...FLEE.entries()].map(([id, t]) => [id, t, ...(() => { const s = battle.state(id, BT + 3); return [+s.x.toFixed(1), +s.z.toFixed(1)]; })()]), FLEE_MID, LOW, bearers: BEARERS.filter(m => isCav(m.id)).map(m => m.id + '@' + m.unit + (DOWN_AT.has(m.id) ? ':down' + DOWN_AT.get(m.id).toFixed(1) : '')).join(' ') }));
const NEAR = { pov: 1.5, flee: .5, horn: .35, dirt: .35, banner: .2, charge: .6, hooves: .1 };      // (charge: two parts of the wall's copies in one plane at 36.4 s, the scout's FLICKER of 16:31; the nearest thing is 2.6 m off)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : Camera.deepLens(o, o.look, 8); } }));
const SUBJ = { cling: [haldor, bors], flee: t => { const p = engAt(FLEE_MID, t); return V(p.x, F + 2.2, p.z); }, banner: t => { const p = engAt(LOW, t); return V(p.x, F + 1.2, p.z); }, pov: () => P(84, F + .3, 0), hooves: () => (HFL ? V((HFL.to[0] + HFL.tip[0]) / 2 + OX, F + .3, (HFL.to[1] + HFL.tip[1]) / 2 + OZ) : P(60, F + .3, 0)), catch: [lucian, corin], giant: [corin, lucian], down: [corin], prints: [corin], tracks: [corin], rise: [corin], luwatch: [lucian], scan: [corin] };
const CLOSE = ['cling', 'catch', 'giant', 'tracks', 'luwatch', 'scan', 'down'];   // (round 04: down too, the lead: 'Corin's horse dark on dark': the close look's haze and blur part him from the dark riders behind)
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name] ?? [lucian, corin], sources: [], close: CLOSE.includes(sh.name), exposure: sh.name === 'down' ? 1.14 : .96 } })));
const LIGHT = { flee: 'host', banner: 'host', pov: 'host', hooves: 'host' };    // (clip 12's keys: the king's for Haldor, the host's for Qi wide, the wall's for Luvale)

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1616, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => { const n = shotAt(t).name; sets.light(site, t, n === 'cling' ? 'cling' : LIGHT[n] ?? 'wall'); }, directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 12's): nobody of the cast stands in a block
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DEAD_BUSH', 'WATER'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of [...cast, hHa, hBo, hLu, hCo]) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
// what the kit's plans give, for the sound's cues (timeline.js KIT) and for a look at the catch (the hand's reach on the wrist)
const kit = { b28: { LOW, lowTo: LOW_FL?.to, hooves: [HFL?.id, HFL?.to, HOOVES.n] }, land: off.land, free: off.free, stop: T_STOP, kneel: [T_KNEEL, T_DOWN], kneelAt: [KNEEL.x - OX, KNEEL.z - OZ], stirrup: [STIRRUP.x - OX, STIRRUP.z - OZ], prints: prints.n, written: KIT,
  reach: t => { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); const w = wristOf(), h = corin.handL.getWorldPosition(V(0, 0, 0)); return { gap: +w.distanceTo(h).toFixed(3), short: pC.last?.L?.short ?? null }; } };
Object.assign(window.pilot, { lensFits: LENSES, checkSolids: checkBlocks, solidsAllow: [{ a: 'corin', b: 'hCorin', from: E.OFF, to: off.free + .6, why: 'he swings down from his still-moving horse (the ride kit\'s quick dismount: down its near side, landing at its flank, and his first two steps away from it)' },
  { a: 'corin', b: 'lucian', from: E.CATCH - .1, to: E.LET_GO + .2, why: 'Corin\'s left hand closes on Lucian\'s wrist and holds it until he lets go (the catch: a grab the story names, so his fist is on the forearm; the scout\'s INTO, B-37)' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, battle, haldor, bors, lucian, corin, horses: { hHa, hBo, hLu, hCo }, mounts: { mHa, mBo, mLu, mCo }, paths: { pHa, pBo, pLu, pCo }, armies: ARMIES, bodies, pL, pC, cams: CAMS, fixed, kit, flags: FLAGS, off } });
