import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, shotKind, rackFocus } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { impactCam } from '../../../cineCamera.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as Camera from '../../../cineCrowdShots.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_BRUISE_FADED } from './faceMarks.js';
import { mixClip } from './sound.js';
import { layHelmet } from './clip21/helmet.js';
import { makeSeen } from './clip22/seen.js';
import { makeSets, TABLE, TOP, HUDDLE, F, SPOT, MYAW, STD, EM, EYAW, QB, QL, QLQ, QFIST } from './clip23/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS, drillBeat } from './clip23/timeline.js';
import { MIX, makeSound } from './clip23/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 23 (IV.5, the banner raised), the speed process, 2026-12-12 (clips/INVENTIONS.md I23-1..). Clip 22's room as it ends. In silence a slow fierce grin spreads on Haldor's face (facial-acting S4: resolve into joy); he and Galen change
// places along the table's rim (so that his fist can reach the map beside the crimson standard) while Bors comes in at the north door. On "forged into one blade!" Haldor's left fist brings Qi's azure banner down on the map beside
// the crimson standard (arm-gestures keys, snap on the landing frame, impactCam on that shot; the emeralds and markers jump and settle); Bors's right hand closes on his sheathed sword's hilt on "Now that is a Hegemon worth following!";
// Galen's dry smile on ga-end; the two banners side by side to the end, the forge's hammers and the drill drums swelling under them (sound only).
const sets = await makeSets({ seen: { east: false } });        // (B-28: with Goldport's parade square and the drill's four drums, and Luvale's highway: clip22/sets.js)
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, exp, abs } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI, NORTH = 0, EAST = -PI / 2, WEST = PI / 2;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const fr = s => Math.round(s * FPS);

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen, bors] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }), K.makeFigure('bors', { name: 'bors' })]);
const msg = await copy('courier0', () => EC.courier(1), 'messenger');
for (const f of [haldor, galen, bors, msg]) { for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop']) if (f.props?.[k]) f.props[k].visible = false;
  for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL) && o !== f.props.helmet) o.visible = false; }
const helmet = haldor.props.helmet; layHelmet(helmet, scene, P, TOP);                                        // on its side on the table's corner, as in clips 21 and 22
// Bors's sword: sheathed at his right hip (clip 20's way: the sword on his leg, a scabbard under it); his right hand will close on the hilt
async function sheathed(f, item, length) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, item, { length, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = length; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); f.userData.hold = null; sw.visible = true;
  // (B-39, 2026-12-16: hung straight down the right thigh, its tip and scabbard went 34-38 cm into the floor for the whole clip (b38/low-sweep.txt). Now worn at the belt on the hips,
  //  angled back 49 degrees, as a sheathed sword hangs: the hilt 9 cm over the hip line beside the right thigh, the tip about 11 cm over the floor; it no longer swings with the thigh)
  const h = Math.max(.2, length - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .8 }));
  const belt = new T.Group(); belt.name = 'swordBelt'; belt.position.copy(f.legR.position).add(V(.17, .09, .01)); belt.rotation.set(-.85, 0, 0);   // (49 degrees back, 9 cm over the hip joint: at 43 and 6 cm the tip came down to the carpet, b39/side-bors) f.hips.add(belt);
  sh.position.set(0, -.22 - h / 2, 0); belt.add(sh); belt.add(sw); sw.position.set(0, 0, 0); sw.rotation.set(PI, 0, 0); return sw;
}
const swB = await sheathed(bors, 'iron_sword', .98);
const skin = skinMarks(haldor); skin.show(HALDOR_BRUISE_FADED);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
// (B-28, 2026-12-14) Haldor's plan and Galen's seen: clip 22's relief column and drill (clip22/seen.js, the same people and crowds and calls), at this clip's times
let act = null;
const seen = await makeSeen({ sets, scene, copy, act: (...a) => act(...a), headOf, handOf, live, REST, times: { S: SH, E, drillBeat, drillMid: 1.9 }, only: ['drill', 'march'] }), K_ = seen.kit;
const cast = [haldor, galen, bors, msg, ...seen.people];
const story = { id: 'broken-blocks-2-clip23', subsEndAtCut: true, title: '临淄', englishTitle: 'The banner raised', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: E.SLAM + .6, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const lvl = p => ({ ...p, headRoll: 0 });                                              // (the head's roll kept within 10 degrees: the rest pose's -.1 rad roll is taken out)
const idle = { haldor: live(81, lvl(A.addPose(REST, { lean: .03 })), .02), galen: live(82, lvl(A.addPose(REST, { lean: .03 })), .012), bors: live(84, lvl(REST), .015), msg: live(83, lvl(REST), .015) };

// ================================================================== where they stand and walk (hall coordinates): Haldor and Galen change places along the table's north rim; Bors comes in at the north door to the table's east end
const MSG = W2(-1.9, 6.7);
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
// (B-39, 2026-12-16, the B-37 rule: Haldor starts where clip 22 now has him, 0.33 m further west (Galen's pointer arm was 11.7 cm in his upper arm), and Galen passes behind him 0.5 m further
//  north (z 8.25: at 8.75 their heads met, 11.7 cm, as Haldor walked by at 3.1-3.4 s; at 8.45 their left forearms touched, b39/gap-after.txt), setting off 0.2 s sooner and back 0.4 s later, so
//  the longer way keeps his pace; his mark 0.4 m further west, -3.4, so in clip 25 he stands 1.3 m from Haldor's stop by the courier)
// (B-39, 2026-12-16, the coordinator: Haldor's buckle and cuffs were 4-9 cm inside the table's top at the rim (z 9.55-9.6; b39/clear-before.txt, the top box from clip10/sets.js): every mark of his at the north rim is at z 9.22, so his armour clears the top by 0.1 m: at 9.39 his right cuff still came to 0-2 cm of it as he spoke, and walking side-on along the rim his right arm went in, b39/clear-after.txt); Galen's pass behind him at z 7.85 (was 8.25), setting off 0.4 s sooner, at least 1.35 m from him
// (B-39, the table probe b39/clear-final.txt: walking east along the rim at z 9.22 his right arm swung 2-5 cm into the top, 2.5-4.75 s: he turns with a step back and walks along z 9.05, then turns
//  and steps up to his mark; Galen's pass behind him at z 7.7, setting off 0.15 s sooner, so they stay 1.35 m apart)
const wH = route([rt(0, -3.33, 9.22, { yaw: SOUTH }), rt(2.2, -3.33, 9.22, { yaw: SOUTH }), rt(2.6, -3.33, 9.05, { yaw: EAST }), rt(4.0, -1.4, 9.05, { yaw: EAST }), rt(4.3, -1.4, 9.05, { yaw: SOUTH }), rt(5.1, -1.4, 9.22, { yaw: SOUTH }),   /* (the step up slow: in 0.3 s his right forearm swung 5.5 cm into the rim, b39/clear-final4.txt) */ rt(END, -1.4, 9.22, { yaw: SOUTH })], { leg: haldor });
const wG = route([rt(0, -2.0, 9.55, { yaw: SOUTH }), rt(1.45, -2.0, 9.55, { yaw: SOUTH }), rt(1.7, -2.0, 9.55, { yaw: NORTH }), rt(3.05, -2.0, 7.7, { yaw: NORTH }), rt(3.25, -2.0, 7.7, { yaw: WEST }), rt(4.5, -3.4, 7.7, { yaw: WEST }),
  rt(4.7, -3.4, 7.7, { yaw: SOUTH }), rt(6.0, -3.4, 9.55, { yaw: SOUTH }), rt(END, -3.4, 9.55, { yaw: SOUTH })], { leg: galen });
const wB = route([rt(0, -1.5, 3.4, { yaw: SOUTH }), rt(1.0, -1.5, 3.9, { yaw: SOUTH }), rt(2.8, -0.6, 6.5, { yaw: SOUTH }), rt(5.0, 0.0, 9.2, { yaw: SOUTH }), rt(END, 0.0, 9.2, { yaw: SOUTH })], { leg: bors });   // (B-39: 0.15 m further east: at -0.15 his fist on the hilt was 5.5 cm from Haldor's forearm, b39/gap-final-b.txt)
const CARRY = [.02, -.5, .5], CARRY_G = [.1, -.34, .5];
const pM = G.perform(msg); G.hold(pM, 0, 'R', { arm: CARRY });                                    // the scroll still in his right fist
const pH = G.perform(haldor), pG = G.perform(galen), pB = G.perform(bors);
G.hold(pG, 0, 'R', { arm: CARRY_G });                                                              // the pointer still in Galen's right fist
// ---- Haldor's left fist (B-33, rule 0b, 2026-12-15, INVENTIONS I23-1/I23-2: no longer fetched at his belt): G.pickUp takes the banner up from where it lies on the table's rim (ARM_ACTING G6), a lift
// up beside his head (keys: the story's raised fist), and G.putDown brings it down on the map beside the crimson standard, clip 10's slam (G7 at tempo .6, a deeper lean: clip10.js:120), its `down`
// the slam frame. It turns upright in his fist over 12 frames from the grab
const QP = P(QB[0], TOP, QB[1]), tS = E.SLAM;
const LND = P(QB[0], TOP + QFIST + .02, QB[1]), HIGH = P(QB[0] - .05, TOP + .98, QB[1] - .5);
const QFOOT = P(QL[0], TOP + .05, QL[1]), QGRIP = QFOOT.clone().add(V(0, 0, QFIST)), QUP = new T.Quaternion();
const gQs = G.putDown(haldor, { side: 'L', at: LND, from: { world: HIGH, drag: 0 }, lean: .24, tempo: .6, rest: true });
const tQd = tS - gQs.marks.down / FPS, tQl = tQd - 10 / FPS;
const gQp = G.pickUp(haldor, { side: 'L', at: () => QGRIP.clone(), carry: null, lean: .12, reach: 12, wait: 3 });
const mQp = pH.add(tQl - 18 / FPS, gQp);
pH.add(tQl, { L: [{ f: 0, world: () => QGRIP.clone(), drag: 0 }, { f: 10, world: HIGH, ease: 'inout', bow: .12, elbow: 'out', drag: .3 }], body: [{ f: -2, v: {} }, { f: 10, v: { lean: -.06, headPitch: .02 }, ease: 'inout' }], marks: {}, frames: 10 });
const mQs = pH.add(tQd, gQs);
if (Math.abs(mQs.down - tS) > .02) console.warn('clip23 slam: the banner lands at', mQs.down.toFixed(3), 'not', tS);
/* the old keys (B-21), kept for the record:
pH.add(f0, { L: [{ f: 0, rest: true }, { f: fq(tS - 1.3), spot: 'belt', side: 'L', gap: .03, ease: 'inout', bow: .08, hand: { palm: 'in' } }, { f: fq(tS - 1.05), spot: 'belt', side: 'L', gap: .03, drag: 0 },
  { f: fq(tS - .5), world: HIGH, ease: 'inout', bow: .12, elbow: 'out', drag: .3 }, { f: fq(tS), world: LND, ease: 'snap', bow: 0, drag: 0 }, { f: fq(tS + .12), world: LND, ease: 'land', bow: 0, drag: 0 }, { f: fq(tS + .9), world: LND, drag: 0 }, { f: fq(tS + 1.8), rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
  body: [{ f: -6, v: {} }, { f: fq(tS - .5), v: { lean: -.06, headPitch: .02 }, ease: 'inout' }, { f: fq(tS), v: { lean: .24, spine: .1, headPitch: .42 }, ease: 'in' }, { f: fq(tS + .9), v: { lean: .1, headPitch: .22 } }, { f: fq(tS + 1.8), v: {}, ease: 'inout' }],
  marks: { hit: fq(tS), end: fq(tS + 1.8) }, frames: fq(tS + 1.8) }); */
// ---- Bors's right hand: to the hilt of the sword sheathed at his right hip, closed on it, and there to the end (B-21 skills round: ARM_ACTING G17's call, armActingMoves.js:176, G.handOn on his own hip
// (cineGesture spot 'hip', his right side), no pats; it lands on marks.on = E.HILT, the frame the sound's grip is on; the gesture's look at the other's face is left out: it would be his own)
const gHilt = G.handOn(bors, { side: 'R', of: bors, spot: 'hip', spotSide: 'R', hold: fr(END - E.HILT + 1), pats: 0, lean: .02 }); gHilt.body.forEach(k => { if (k.v?.look) { delete k.v.look; delete k.v.lookAmt; } });
const mHilt = pB.add(E.HILT - gHilt.marks.on / FPS, gHilt);

// ================================================================== bodies, props
const fwdOf = f => V(-sin(f.rotation.y), 0, -cos(f.rotation.y));
const wMf = { x: MSG.x, z: MSG.z, yaw: SOUTH, y: F };
function bodies(t) {
  const wh = wH(t), wg = wG(t), wb = wB(t);
  act(haldor, { x: wh.x, z: wh.z, yaw: wh.yaw, phase: wh.phase ?? 0, stride: wh.stride ?? 0, run: wh.run, y: F }, t, pH.pose(t, { x: wh.x, z: wh.z, yaw: wh.yaw }, { ...idle.haldor(t), y: F }));
  act(galen, { x: wg.x, z: wg.z, yaw: wg.yaw, phase: wg.phase ?? 0, stride: wg.stride ?? 0, run: wg.run, y: F }, t, pG.pose(t, { x: wg.x, z: wg.z, yaw: wg.yaw }, { ...idle.galen(t), y: F }));
  act(bors, { x: wb.x, z: wb.z, yaw: wb.yaw, phase: wb.phase ?? 0, stride: wb.stride ?? 0, run: wb.run, y: F }, t, pB.pose(t, { x: wb.x, z: wb.z, yaw: wb.yaw }, { ...idle.bors(t), y: F }));
  act(msg, wMf, t, pM.pose(t, wMf, { ...idle.msg(t), y: F }));
  sets.northDoor.set(1.75);
  skin.show(HALDOR_BRUISE_FADED);
  thingsAt(t);
}
const dirG = () => fwdOf(galen).multiplyScalar(.92).add(V(0, -.12, 0)).normalize();
const STDP = P(STD[0], TOP, STD[1]), EMP = EM.map(([x, z]) => P(x, TOP + .045, z)), MSPOT = SPOT.map(([x, z]) => P(x, TOP + .06, z));
const jump = (k, amp, ph) => k < 0 ? 0 : amp * exp(-k * 9) * abs(sin(k * 28 + ph));                    // a hop and its settling after the slam
function thingsAt(t) {
  const d = dirG(), c = handOf(galen, 'R').addScaledVector(d, .3); sets.ptr.position.copy(c); sets.ptr.quaternion.setFromUnitVectors(V(0, 0, 1), d);        // the pointer in Galen's fist
  const k = t - E.SLAM;
  sets.standard.visible = true; sets.standard.position.copy(STDP); sets.standard.rotation.z = k < 0 ? 0 : .035 * exp(-k * 7) * sin(k * 31);
  sets.emeralds.forEach((m, i) => { m.visible = true; m.rotation.y = EYAW[i]; m.scale.setScalar(1); m.position.copy(EMP[i]); m.position.y += jump(k - i * .02, .04, i); });
  sets.markers.forEach((m, i) => { m.visible = true; m.rotation.y = MYAW[i]; m.scale.setScalar(1); m.position.copy(MSPOT[i]); m.position.y += jump(k - i * .015, .035, i * 1.7); });
  for (const key of ['jura', 'luvale']) sets.pins[key].rotation.y = key === 'jura' ? PI / 2 : PI;                 // turned outward, as clip 22 left them
  // the banner: lying on the rim, then in his fist (turning upright over 12 frames, held 0.24 above its foot), then planted (B-33)
  const qb = sets.qiBanner; qb.visible = true;
  if (t < mQp.grab) { qb.quaternion.copy(QLQ); qb.position.copy(QFOOT); }
  else if (t < tS) { const h = handOf(haldor, 'L'); qb.quaternion.copy(QLQ).slerp(QUP, sm(mQp.grab, mQp.grab + 12 / FPS, t)); qb.position.copy(h).addScaledVector(V(0, 1, 0).applyQuaternion(qb.quaternion), -QFIST); }
  else { qb.quaternion.copy(QUP); qb.position.copy(QP); qb.rotation.z = -.06 * exp(-k * 7) * sin(k * 29); qb.position.y += jump(k, .012, 0); }
  const h = handOf(msg, 'R'); sets.scroll.position.copy(h); sets.scroll.quaternion.setFromEuler(new T.Euler(0, msg.rotation.y, 0));
}

// ================================================================== faces (facial-acting S4: resolve into joy, a change in 4-8 frames; Bors's pride; Galen's dry smile; the listeners)
const actors = { haldor, galen, bors, messenger: msg, ...seen.actors };
const toGal = () => headOf(galen), toHal = () => headOf(haldor), toBors = () => headOf(bors), toMap = () => P(-1.6, TOP, 10.6), toBan = () => P(QB[0], TOP + 1.0, QB[1]), toLens = () => P(.7, 7.75, 12.3), toStd = () => P(STD[0], TOP + .5, STD[1]);
const HA = E.HA, BA = E.BA, GA = E.GA;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'calm', galen: 'calm', bors: 'neutral', messenger: 'neutral' },
  beats: [...seen.beats,
    { who: 'haldor', t: .1, emotion: 'resolve', amount: .35, look: toMap },
    { who: 'haldor', t: .7, emotion: 'resolve', amount: .65, look: toMap },
    { who: 'haldor', t: 1.1, emotion: 'smile', amount: .5, look: toMap },
    { who: 'haldor', t: 1.5, emotion: 'joy', amount: .75, look: toMap },
    { who: 'haldor', t: 3.4, emotion: 'joy', amount: .7, look: toGal },
    { who: 'haldor', t: HA + 3.6, emotion: 'joy', amount: .75, look: toLens },
    { who: 'haldor', t: HA + 5.6, emotion: 'joy', amount: .8, look: toLens },
    { who: 'haldor', t: HA + 6.4, emotion: 'joy', amount: .75, look: toGal },
    { who: 'haldor', t: HA + 12.7, emotion: 'resolve', amount: .75, look: toStd },
    { who: 'haldor', t: BA, emotion: 'joy', amount: .6, look: toBors },
    { who: 'haldor', t: GA, emotion: 'listening', amount: .6, look: toGal },
    { who: 'haldor', t: GA + 7.0, emotion: 'resolve', amount: .55, look: toMap },
    { who: 'galen', t: .1, emotion: 'calm', amount: .5, look: toHal },
    { who: 'galen', t: HA + 1.0, emotion: 'calm', amount: .45, look: toHal },
    { who: 'galen', t: HA + 12.9, emotion: 'smile', amount: .2, look: toBan },
    { who: 'galen', t: GA - .3, emotion: 'smile', amount: .3, look: toHal },
    { who: 'galen', t: GA + 1.2, emotion: 'smile', amount: .35, look: toHal },
    { who: 'galen', t: GA + 6.5, emotion: 'resolve', amount: .5, look: toMap },
    { who: 'bors', t: .1, emotion: 'neutral', amount: .4, look: toHal },
    { who: 'bors', t: HA + 3.0, emotion: 'listening', amount: .5, look: toHal },
    { who: 'bors', t: BA - .6, emotion: 'smile', amount: .45, look: toHal },
    { who: 'bors', t: BA + 1.2, emotion: 'joy', amount: .55, look: toHal },
    { who: 'bors', t: GA, emotion: 'smile', amount: .5, look: toGal },
    { who: 'messenger', t: 0, emotion: 'neutral', amount: .4, look: toHal },
  ],
  lines: [{ ...LINES[0], to: 'galen', emotion: 'joy', amount: .7, after: 'joy' }, { ...LINES[1], to: 'haldor', emotion: 'joy', amount: .6, after: 'smile' }, { ...LINES[2], to: 'haldor', emotion: 'smile', amount: .35, after: 'smile' }] });
const FACES = { ...Object.fromEntries(SHOTS.filter(s => s.scene === 'war').map(s => [s.name, ['haldor', 'galen', 'bors', 'messenger']])), dril: seen.faces.dril, col: [] };
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const direct = t => { const sh = shotAt(t); bodies(t); seen.all(t, sh.scene); applyFaces(t, FACES[sh.name] ?? []); };
const directors = { war: direct, drill: direct, march: direct, treasury: direct };
FACES.fTre = [];

// ================================================================== the lenses (B-21 skills round, 2026-12-14: clip 12's lens kit, clip12.js:337-344, B-36: the faces framed by cineShots' frameFor and every lens focused by the
// crowd kit's fewSharp on what the shot is about (heads, the banners' tops), no focus typed by hand; the slam keeps its place and its shake (impactCam, the 2026-12-12 fixes))
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0); const f = frameFor(subject, o); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const faceCam = (fig, t0, o, from, rate = .03) => few(framedAt(t0, fig, { ...shotKind('closeUp'), ...o }, b => pushIn(b, { from, rate })), () => [headOf(fig)], { behind: 3 });
const hd = (...fs) => () => fs.map(headOf), banTop = () => P(QB[0], TOP + .95, QB[1]), stdTop = () => P(STD[0], TOP + .95, STD[1]);
const HR = { side: 'frontRight', height: 'chest', tilt: 0 };
// (B-34 parity round, 2026-12-15: the CAMERA S1 copies were one face, deep focus, a still hold. Now S1 itself (cameraShotsFilm.js:336 `watch`): the two at the table in one two-shot from the side the
// shot had, pushed in 7% a second, the focus pulled from the other's face to the speaker's in 12 frames at +.45 s (fstop 1.4), so the room goes soft)
const s1 = (spk, oth, t0, side, from, o = {}) => rackFocus(framedAt(t0, [spk, oth], { ...shotKind('twoShot'), size: 1.4, height: 'chest', tilt: 0, side, ...o }, b => pushIn(b, { from, rate: .07 })),
  { from: () => headOf(oth), to: () => headOf(spk), at: from + (o.rack ?? .45), frames: 12, fstop: 1.4 });
const IMPACTS = [{ t: E.SLAM, at: [...P(QB[0], TOP, QB[1]).toArray()], dir: [0, -1, 0], weight: 3, felt: true, shake: .3 }];
const CAMS = {
  hg0: s1(haldor, galen, SH.hg0 + .3, 'frontLeft', SH.hg0, { size: 1.55, rack: .1 }),   // (B-34: clip 22's last framing, hg, so the cut matches)
  wide: few(fixed([-5.0, 8.6, 14.5], [-2.0, 6.9, 7.8], 54, .012, SH.wide), hd(haldor, galen, bors), { behind: 4 }),   // the room: the two at the table, Bors coming in at the north door
  hs1: s1(haldor, galen, SH.hs1 + .5, 'frontRight', SH.hs1),
  slam: few(impactCam(fixed([.55, 8.4, 12.3], [-1.0, 7.4, 10.1], 36, .01, SH.slam), IMPACTS), () => [headOf(haldor), banTop()], { behind: 3 }),   // from his left (south-east, 2.6 m off): his face, the fist and the azure banner beside it; the crimson standard behind the banner
  // (B-34 follow-up: CAMERA_SHOTS S12's flash lens, flashA: a wide at the shin's height, fov 44, a Dutch 8 degrees, pushing in 30% a second; deep focus. The treasury's east side, its gold and chests)
  fTre: (p => (t, k) => deep(p(t, k)))(pushIn(() => ({ pos: P(3.2, 6.55, 47.6), look: P(8.2, 6.45, 52.6), fov: 44, roll: -8 * Math.PI / 180 }), { from: SH.fTre, rate: .3 })),
  hs2: faceCam(haldor, SH.hs2 + .4, { size: 1.6, ...HR, tilt: 0 }, SH.hs2, .08),   // (item 6, the tilt sweep: level, his "First we build our vaults" is a plan, not a rage; S14's push kept)   // (B-34 parity: CAMERA S14's close-up, tilted 10 degrees, pushing 8% a second)
  b2: rackFocus(fixed([-1.5, 7.55, 12.6], [-1.28, 7.45, 10.6], 36, .06, SH.b2), { from: banTop, to: stdTop, at: SH.b2 + .45, frames: 12, fstop: 1.6 }),   // (B-34: the plan's 'b2's push and rack' made: S1's rack from Qi's banner to the Emperor's standard)   // the two banners side by side
  // bo: ARM_ACTING G17's lens (frameFor waist-up, size 1.0, fewSharp on the head): his proud face and his right hand on the hilt in one picture, from 15 degrees off his front; the lens at his chest looking down 8 degrees,
  // not at his waist: from the waist the table's north-east corner stood before his right hip and hid the hand (frames 2026-12-14)
  bo: few(framedAt(E.HILT + .3, bors, { size: .82, height: 'chest', side: -15, fov: 40, tilt: 0, x: .2 }, b => pushIn(b, { from: SH.bo, rate: .02 })), hd(bors), { behind: 3 }),   // (item 6, the tilt sweep: level, Bors's praise is no battle; the scout 04:06: level, Galen's head was just past the left edge, so Bors .2 right of the middle; B-34 parity: size 1.0 -> .82, so the hand on the hilt at his hip is in the picture)
  gl: s1(galen, haldor, SH.gl + .4, 'frontLeft', SH.gl),
  gl2: s1(haldor, galen, SH.gl2 + .3, 'frontRight', SH.gl2, { rack: .3 }),   // (B-34: gl was held 4.4 s; its last 2 s on Haldor as he hears it, the focus pulled to him)
  hl: s1(haldor, galen, SH.hl + .4, -15, SH.hl, { size: 1.5 }),   // (from the other side of his front, so it is not gl2's frame again; size 1.9 on gl2's side put his face at the edge)
  fin: few(fixed([-1.0, 7.7, 13.0], [-1.37, 7.5, 10.6], 40, .02, SH.fin),   // (B-39: fov 34 -> 40 and 2 degrees west: Galen's mark is 0.4 m further west, his head was past the left edge, the scout)
       () => [banTop(), stdTop(), headOf(haldor), headOf(galen)], { behind: 2 }),
  // (B-28) col: CROWD S10 marchCrane's close (crowdShotsFilm.js:349: ahead of the van and low, the column coming on, the lens giving way .45 m/s slower than it comes, rolled 2 degrees), on Luvale's highway; 7 m ahead
  // (not 4.7) and looking up to 2.3 m, so the azure banner and the crimson standard over the second rank are in the picture with the faces under them
  col: t => { const s = t - SH.col, hx = K_.headX(t), c = { pos: V(...K_.lP(hx - 7.0 + .45 * s, K_.LU + 1.45 + .03 * s, 1.6 - .1 * s)), look: V(...K_.lP(hx + 1.0, K_.LU + 2.3, 0)), fov: 40, roll: -2 * PI / 180 };
    return Camera.fewSharp(c, [K_.colMark.position.clone()], { behind: 8 }); },
  // (B-28) dril: CROWD S10 marchCrane (crowdShotsFilm.js:348-352: the high drift, three keys 1.4 s apart, then CS.craneInto down to the close, the f-stop opening from f/9 as it comes down) into DRUMMING S5's lens
  // (drummingMoves.js:113, the corps before its host: truck from -7.1 m, across -.3, pan .4): high over the parade square on the sun's side, the drill block marching behind the drums, down to the four drums
  dril: (() => { const D = SH.dril, dP = K_.dP, DOWN = D + 1.2, WITH = D + 2.6;
    const high = Camera.flight([{ t: D, pos: dP(-22, 24, -46), look: dP(2, 2, 6), fov: 34, roll: 0 }, { t: D + 1.4, pos: dP(-18, 22.5, -40), look: dP(1.5, 2, 5), fov: 34, roll: 0 }, { t: D + 2.8, pos: dP(-14, 21, -34), look: dP(1, 2, 4), fov: 34, roll: 0 }]);
    const close = truck(() => ({ pos: V(...dP(.9, 1.15, -7.1)), look: V(...dP(.1, 1.6, 1)), fov: 42, roll: 0 }), { from: D, across: -.3, pan: .4 });
    const crane = Camera.craneInto(high, close, { from: DOWN, to: WITH });
    return (t, k) => { const c = crane(t, k), few = Camera.fewSharp(c, K_.heads(K_.dd), { behind: 6 }), o = sm(DOWN, DOWN + .5 * (WITH - DOWN), t);
      return { ...c, lens: { fstop: +Math.exp((1 - o) * Math.log(9) + o * Math.log(few.lens.fstop)).toFixed(2), focus: few.lens.focus } }; }; })(),
};
const NEAR = { wide: .5, slam: .4, b2: .4, bo: .3, fin: .4, col: .3, dril: .3 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
const SUBJ = { hg0: [haldor], wide: [haldor, galen, bors], hs1: [haldor], slam: [haldor], hs2: [haldor], b2: [haldor, galen], bo: [bors], gl: [galen], gl2: [haldor], hl: [haldor], fin: [haldor, galen], col: seen.subj.col, dril: seen.subj.dril };
const CLOSE = ['hg0', 'hs1', 'hs2', 'bo', 'gl', 'gl2', 'hl'];
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.scene === 'war' ? { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: .85 }
  : sh.scene === 'treasury' ? { name: 'natural', time: 'day', sun: SUN, sources: [], close: false, exposure: 1.05 }
  : { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], exposure: .92 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2323, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 17's): a figure's box, shrunk by an eighth, must hold no solid block's centre (the desk, the chests, the walls)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, seen, haldor, galen, bors, msg, helmet, swB, bodies, pH, pB, mHilt, hand: handOf, poseAt: t => directors.war(t) } });
