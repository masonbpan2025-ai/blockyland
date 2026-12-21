import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, twoSharp, rackFocus } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as IF from '../../../ironFigure.js';
import { route } from '../../../cineGait.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { tuskerAxeArm } from '../../episode-1/brokenDressGemini4.js';
import * as CAST from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { seatSize, dayHorse } from './qinHost.js';
import { makeSets, EP, EW, F, HALL, THRONE, groundY } from './clip22/sets.js';
import { makeCharge } from './clip22/charge.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip22/timeline.js';
import { MIX, makeSound } from './clip22/sound.js';
import { TUSK_ENV } from './clip22/tuskEnv.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 22 (III.2b, East-Hollow, 635 BC), the full order, 2026-12-20, on East-Hollow's square and its keep (clip22/sets.js). Every beat is its skill's:
//   the charge is HORSE S12 (`line5` to `held5`) as the riding test has it (clip22/charge.js): the Horde's line of boards, Jin's riders through it in lanes, the captain's cut from the
//   saddle solved on the posed figures, a raider bowled over by a horse's shoulder, the captain pulled up to a rear among them, the rest giving way, each his own way;
//   Tusker seizes Dorian by the forearm as he runs (BODY S11: the hand to the forearm by IK, held there, the man bearing on it; the held man's own hand past the grip), and the two
//   lines are FACE S3a (over the shoulder) and S3b-S3c (the listener held, the firm reply in close-up); the rebel standard is pulled over by one rider's hand (the story's "torn down");
//   Caspian brings Ilian up the path and the steps with one of the riders, the three at the head (CROWD S12); Ilian sits and his line is FACE S4's surprise; Caspian bows.
// Nobody makes an arm move the story does not name: the riders' swords are carried up as the test's captain carries his, the raiders' boards come up as the test's line's, Tusker's
// axe is carried upright (tuskerAxeArm), the others' arms hang. Hand-made (INVENTIONS.md, clip 22): the square's paving, the hall's raised floor and stair, the throne (episode 2's chair), the standard.
const sets = await makeSets();
const { stage } = sets, { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...EP(x, F + h, z));                     // a point of the place, own coordinates, h over the square's ground
const W = (x, z) => EW(x, z);
const [OX, OZ] = EW(0, 0);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const yawTo = (ax, az, bx, bz) => Math.atan2(-(bx - ax), -(bz - az));   // (the yaw that faces from a to b, own or world: the offset is a translation)
const LEN = Object.fromEntries(SHOTS.map((s, i) => [s.name, (SHOTS[i + 1]?.at ?? END) - s.at]));

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const stripAll = f => { for (const k of Object.keys(f.props ?? {})) { const p = f.props[k]; p?.parent?.remove(p); delete f.props[k]; } return f; };
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const STEEL = { metalness: .26, roughness: .62 };
const tipOn = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function armSword(f) { strip(f, ['sword', 'weapon']); f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1, depth: .06, hand: 'R', ...STEEL }); f.props.tip = tipOn(f.props.weapon, 1); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
const dull = f => f?.props?.shield?.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m && m.metalness > .2) { m.metalness = STEEL.metalness; m.roughness = Math.max(m.roughness, STEEL.roughness); m.needsUpdate = true; } });
async function armRaider(f) {   // the Horde's kit: the game's iron axe in the right fist, a board of dark planks in the left (the test's footman's sizes), its trim the dull STEEL
  stripAll(f); f.props.weapon = await createMinecraftSword(f.handR, 'iron_axe', { length: .95, depth: .06, hand: 'R', ...STEEL }); f.props.tip = tipOn(f.props.weapon, .95); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f);
  f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, handleColor: '#3a2212', plankColor: '#5b4128', plankDark: '#3b2a1a', trimColor: '#6e6458', rimEdgeColor: '#4a3a2a' }); f.props.shield.userData.face = .185; dull(f); return f;
}
const riders = await Promise.all(['captain', 'rider1', 'rider2', 'rider3', 'rider4'].map(n => mk('jinRider0', n)));
await Promise.all(riders.map(armSword));
const [cap, ...troop] = riders;
const raiders = await Promise.all(Array.from({ length: 10 }, (_, i) => mk('direRaider' + (i % 2), 'raider' + i)));
await Promise.all(raiders.map(armRaider));
const [dorian, tusker, caspian, ilian, bannerMan, escort] = await Promise.all([mk('dorian', 'dorian'), mk('tusker', 'tusker'), mk('caspian', 'caspian'), mk('emperorIlian', 'ilian'), mk('jinRider0', 'bannerMan'), mk('jinRider0', 'escort')]);
for (const f of [bannerMan, escort]) stripAll(f);
strip(caspian, ['sword', 'axe', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'staff']);   // (no blade carried into the Emperor's hall)                // (on foot in the yard, their hands empty: the one pulls the standard over, the other walks at the Emperor's left)
for (const f of [dorian, caspian, ilian]) K.robeWalking(f);
// ---- Tusker's grin (round 02, B1): the cast's piglin face paints the eyes (and their squint), the brows' drop and a mouth line, no more; this clip paints over it on the face's own
// canvas, every frame after it: the brows up a row (browY < -.35), the eyes wide (a white row more), the smirk (one corner up), the wide grin with its teeth, the mouth open on his syllables
{ const base = tusker.face, tex = base?.plane?.material?.map, cv = tex?.image, g = cv?.getContext?.('2d');
  if (g) { const W20 = cv.width / 20, H16 = cv.height / 16, BROW = '#4a1a18', MOUTH = '#2a0e0a', TOOTH = '#ece0c8', WHITE = '#f0d8c8'; let flip = 0;
    const cell = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x * W20), Math.round(y * H16), Math.ceil(w * W20), Math.ceil(h * H16)); };
    const rowCopy = (from, to, x0, x1) => g.drawImage(cv, Math.round(x0 * W20), Math.round(from * H16), Math.round((x1 - x0) * W20), Math.ceil(H16), Math.round(x0 * W20), Math.round(to * H16), Math.round((x1 - x0) * W20), Math.ceil(H16));
    tusker.face = { ...base, plane: base.plane, set(e = {}) {
      base.set({ ...e, tears: (flip ^= 1) ? .05 : 0 });                 // (a full repaint every frame: the cast's painter does not read tears; then the grin over it)
      const up = -(e.browY ?? 0), sm = e.smile ?? 0, mo = e.mouthOpen ?? 0, wide = (e.eyeOpen ?? 1) * (1 - .4 * Math.min(1, e.happy ?? 0));
      if (up > .35) { rowCopy(4, 3, 2, 18); for (let x = 2; x < 18; x++) cell(x, x >= 5 && x <= 14 ? 2 : up > .6 ? 2 : 3, BROW); }
      if (up > .35 && wide > 1.02) { cell(3, 4, WHITE, 4, 1); cell(13, 4, WHITE, 4, 1); }
      if (sm > 1.2) { cell(4, 14, MOUTH, 12, 2); cell(3, 13, MOUTH); cell(16, 13, MOUTH); if ((e.teeth ?? 0) > .5 && mo < .45) for (let x = 5; x < 15; x += 2) cell(x, 14, TOOTH); }
      else if (mo > .45) cell(6, 14, MOUTH, 8, 2);
      else if (sm > .4) { cell(7, 15, MOUTH, 7, 1); cell(14, 14, MOUTH); }
      tex.needsUpdate = true;
    } };
  } else console.log('clip22 tusker face: no canvas to paint the grin on');
}
// the horses: Jin's warhorse (a dark bay, brown in this light; copper barding, Jin's red at the hem), one size every rider's legs seat
const SIZE = Math.min(1.5, seatSize(cap));
const HOR = riders.map((r, i) => { const h = CAST.jinWarhorse({ name: 'warhorse' + i, size: SIZE }); dayHorse(h); scene.add(h); return h; });
const cast = [...riders, ...raiders, dorian, tusker, caspian, ilian, bannerMan, escort];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip22', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The Emperor Restored', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.CUT + .05, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== the charge (HORSE S12; clip22/charge.js)
const CH = makeCharge({ cap, riders: troop, horses: { cap: HOR[0], a: HOR[1], b: HOR[2], c: HOR[3], d: HOR[4] }, foot: raiders.slice(0, 6), behind: raiders.slice(6), pose: act, GY: F, O: [OX, OZ], LX: 62, LZ0: -19, E, S, LEN, END, CH0: -.5 });
console.log('clip22 charge', JSON.stringify(CH.sizes));
const dust = A.createDustInstanced(scene, { color: 0xc8bca4, max: 1400, life: .9, opacity: .3 });
for (const e of CH.events) dust.burst(e, e.n);

// ================================================================== the bodies
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const noWrist = q => { const { wristR: _a, freeR: _b, ikR: _c, ...rest } = q; return rest; };
// ---- Dorian runs out of the gate; Tusker, on foot by it, seizes his right forearm as he runs and holds him fast (BODY S11)
const DG = [69.6, -19.4], D1 = [69.87, -18.94], TM0 = [68.35, -19.85], TM1 = [68.75, -19.6];
const FACE_D = yawTo(...D1, ...TM1), FACE_T = yawTo(...TM1, ...D1);
// (round 02, M9: from the stair's foot at 4.7-4.8 m/s, a run, into the catch: 12.6 m in 2.65 s, each leg at the same pace)
const RD = route([[E.RUN0 + .1, ...W(68.6, -31.9), { yaw: PI }], [E.RUN0 + 1.13, ...W(68.5, -27.0)], [E.RUN0 + 2.12, ...W(68.95, -22.3)], [E.GRAB, ...W(...DG)], [E.GRAB + .4, ...W(...D1)], [E.GRAB + 1.0, ...W(...D1), { yaw: FACE_D }], [END + 5, ...W(...D1)]], { leg: dorian, accel: .15, turnTime: .5 });
const RT = route([[-1, ...W(...TM0), { yaw: FACE_T }], [E.GRAB - .4, ...W(...TM0)], [E.GRAB + .05, ...W(...TM1), { yaw: FACE_T }], [END + 5, ...W(...TM1)]], { leg: tusker, accel: .4, turnTime: .4 });
const idleT = live(221, { ...A.POSES.restStand, twist: 0, tilt: 0, lean: .04, spine: .02 }, .03), idleD = live(222, REST, .05, ['glance']);
const forearmOf = f => { f.updateMatrixWorld(true); return f.foreR.getWorldPosition(V()).lerp(f.handR.getWorldPosition(V()), .7); };   // (the forearm by the wrist; the grabber's hand closes on it from above)
const GRIP_UP = V(0, .12, 0);
let G0P = null;                                                  // the forearm where it is caught (the frame of the grab), then where Tusker holds it
const fwdT = V(-Math.sin(FACE_T), 0, -Math.cos(FACE_T)), leftT = V(-fwdT.z, 0, fwdT.x).negate();
const HOLD = V(...W(...TM1).flatMap((c, i) => (i === 0 ? [c, F + 1.15] : [c]))).addScaledVector(fwdT, .72).addScaledVector(leftT, .12);
function gripPoint(t) {
  const u = smooth(E.GRAB, E.GRAB + .45, t), w = t - E.GRAB;
  const wob = V(.04 * Math.sin(w * 7.3) + .02 * Math.sin(w * 13.1), .03 * Math.sin(w * 5.9 + 1), .04 * Math.cos(w * 6.7)).multiplyScalar(smooth(E.GRAB + .3, E.GRAB + .8, t));
  return G0P.clone().lerp(HOLD, u).add(wob);
}
// (round 02, M2: he struggles against the grip: a wrench of the shoulders every 0.6 s or so, each its own way, over the strain's slow sway)
const JERKS = Array.from({ length: 26 }, (_, k) => .95 + .62 * k + .16 * Math.sin(k * 2.3));
function jerks(s) { let tw = 0, ln = 0; JERKS.forEach((t0, k) => { const d = s - t0; if (d > 0 && d < .7) { const e = Math.sin(Math.min(1, d / .11) * PI / 2) * Math.exp(-d * 6); tw += e * (k % 2 ? 1 : -.8); ln += e * (.7 + .3 * Math.sin(k * 1.7)); } }); return { twist: .16 * tw, lean: -.08 * ln, pitch: .05 * ln, yaw: .1 * tw }; }
function poseDorian(t) {
  const w = RD(t), held = t >= E.GRAB, k = smooth(E.GRAB, E.GRAB + 3 / FPS, t);
  if (!held) { act(dorian, { ...w, y: F }, t, { ...idleD(t), lean: .2, spine: .06, headPitch: .05, y: F }); return; }
  if (!G0P) { const w0 = RD(E.GRAB - .001); act(dorian, { ...w0, y: F }, E.GRAB, { ...idleD(E.GRAB), lean: .2, spine: .06, y: F }); G0P = forearmOf(dorian); }
  const s = t - E.GRAB, strain = smooth(E.GRAB + .2, E.GRAB + .7, t);
  const jk = jerks(s);
  const body = A.addPose(REST, { lean: -.12 * strain + .03 * Math.sin(s * 6.1) + jk.lean, twist: .14 * Math.sin(s * 4.3) * strain + .1 + jk.twist, spine: -.04 * Math.sin(s * 3.1), tilt: .04 * Math.sin(s * 5.2), headPitch: .06 + jk.pitch, headYaw: -.15 + jk.yaw });
  dorian.updateMatrixWorld(true);
  const g = gripPoint(t), sh = dorian.armR.getWorldPosition(V()), hand = g.clone().addScaledVector(g.clone().sub(sh).normalize(), .05).add(V(0, -.07, 0));   // (his wrist bent down under the grip, his fist below the grabber's forearm)
  const moving = (w.stride ?? 0) > .05, q = { ...(moving ? upper(body) : body), reachR: [hand.x, hand.y, hand.z, k], y: F };
  const r = A.resolve(dorian, { x: w.x, z: w.z, yaw: w.yaw, y: F }, q); act(dorian, { ...w, x: r.x, z: r.z, yaw: r.yaw }, t, { ...r.q, y: F });
}
function poseTusker(t) {
  const w = RT(t), kk = smooth(E.GRAB - 6 / FPS, E.GRAB, t), bear = smooth(E.GRAB, E.GRAB + .5, t), s = Math.max(0, t - E.GRAB);
  // (round 02, B1: the head bobs on the chuckle (no tip with the grin: it hid his mouth behind the snout); in the two-shot it is cheated a little to the lens, on his left)
  const ch = smooth(E.L_T + 5.75, E.L_T + 5.9, t) * (1 - smooth(E.L_T + 6.6, E.L_T + 6.9, t));
  const cheat = t >= S.two - .3 && t < S.grin1 ? smooth(S.two - .3, S.two, t) : 0;
  const body = A.addPose(idleT(t), { lean: .1 * kk + .03 * Math.sin(s * 6.3 + 1) * bear, twist: .16 * kk, headPitch: .05 * Math.sin(s * 5.3) * bear + ch * .04 * Math.sin((t - E.L_T) * 31), headYaw: .12 * kk + .25 * cheat });
  const q = { ...body, ...tuskerAxeArm(0), y: F };
  if (kk > .001) { const c = forearmOf(dorian).add(GRIP_UP); q.reachL = [c.x, c.y, c.z, kk]; }
  const moving = (w.stride ?? 0) > .05, r = A.resolve(tusker, { x: w.x, z: w.z, yaw: w.yaw, y: F }, moving ? upper(q) : q);
  act(tusker, { ...w, x: r.x, z: r.z, yaw: r.yaw }, t, { ...noWrist(r.q), y: F });
}
// ---- the rebel standard: a pole in the keep's yard, a violet cloth with gold bands on a cross-bar; one rider pulls it over with his right hand and it falls flat to the east, its cloth by the path
const STD = [63.6, -28.6], FALL = V(1, 0, 0), AXIS = V(FALL.z, 0, -FALL.x), BAR = AXIS.clone();
const standard = new T.Group(); standard.name = 'the rebel standard'; scene.add(standard);
const FLAPS = [];
{ const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .85 }), wood = mat(0x4a3220), violet = mat(0x55306e), gold = new T.MeshStandardMaterial({ color: 0xb8913a, roughness: .55, metalness: .25 });
  const add = (geo, m, x, y, z, rotY = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = rotY; o.castShadow = o.receiveShadow = true; standard.add(o); return o; };
  const ry = Math.atan2(BAR.x, BAR.z);                                                                               // (the cross-bar and the cloth turned along BAR)
  add(new T.BoxGeometry(.13, 3.3, .13), wood, 0, 1.55, 0);
  add(new T.BoxGeometry(.08, .08, 1.15), wood, 0, 2.95, 0, ry);
  // the cloth hangs from the cross-bar on the side away from the fall (flat, it lies on the pole): a strip over the pole and two sides, each hinged at the strip's edge (FALL is +x, the bar -z)
  const cloth = (parent, w, cz) => { for (const [geo, m, y] of [[new T.BoxGeometry(.02, 1.2, w), violet, 2.3], [new T.BoxGeometry(.04, .1, w - .006), gold, 1.78], [new T.BoxGeometry(.04, .06, w - .006), gold, 2.85]]) { const o = new T.Mesh(geo, m); o.position.set(0, y, cz); o.castShadow = o.receiveShadow = true; parent.add(o); } };
  const mid = new T.Group(); mid.position.set(-.09, 0, 0); standard.add(mid); cloth(mid, .16, 0);
  for (const side of [1, -1]) { const hinge = new T.Group(); hinge.position.set(-.09, 0, side * .08); hinge.userData.side = side; standard.add(hinge); cloth(hinge, .416, side * .212); FLAPS.push(hinge); }
  add(new T.BoxGeometry(.17, .15, .17), gold, 0, 3.24, 0); }
// the fall: the hand pulls it to .26 rad over 0.38 s, then it goes over as a rod about its foot (theta'' = 3g / 2L sin theta) until it lies flat
const POLE_L = 3.2, PULL = E.PULL, REL = PULL + .38, THETA_REL = .26;
const FALLT = (() => { const out = []; let th = THETA_REL, om = .9, t = 0; const dt = 1 / 240; while (th < PI / 2 && t < 3) { om += 1.5 * 9.8 / POLE_L * Math.sin(th) * dt; th += om * dt; t += dt; out.push([t, Math.min(th, PI / 2)]); } return out; })();
const T_FLAT = REL + FALLT.at(-1)[0];
const thetaAt = t => { if (t < PULL) return 0; if (t < REL) return THETA_REL * T.MathUtils.smootherstep(t, PULL, REL); const u = t - REL; for (const [tt, th] of FALLT) if (tt >= u) return th; return PI / 2; };
const BASE = V(...EP(STD[0], F, STD[1]));
function poseStandard(t) { const th = thetaAt(t); standard.quaternion.setFromAxisAngle(AXIS, th); standard.position.copy(BASE).add(V(0, .068 * Math.sin(th), 0));
  const droop = .36 * smooth(T_FLAT, T_FLAT + .3, t); for (const h of FLAPS) h.rotation.y = h.userData.side * droop;   // (the side away from the bar's end goes down toward the ground: +side about the pole)
  standard.updateMatrixWorld(true); }
const gripOnPole = t => BASE.clone().add(V(0, 1.3, 0).applyAxisAngle(AXIS, thetaAt(t)));
const BM = [STD[0] + .35, STD[1] + .5], BM_YAW = yawTo(...BM, ...STD);
const idleB = live(231, REST, .035);
// ---- the three at the head (CROWD S12): Ilian, Caspian at his right, a Jin rider at his left, in through the gate and up the path and the stair at 1.3 m/s, every key placed from
// E.DOOR (Ilian at the hall's door); the rider stops at the stair's foot; Ilian goes in, turns at his throne and sits; Caspian takes his place beside it and, at the end, bows
const VW = 1.3, DOOR_Z = -34.0, zAt = z => E.DOOR - (z - DOOR_Z) / VW;      // (the time the three are level with z on the path)
const SEAT_M = [THRONE.x, THRONE.z + .02];                                     // (where his hips come to rest on the seat)
const UP = ilian.legLen * ilian.legJoint * (ilian.scale.x || 1);             // (his thigh: the hips go back this far as he sits)
const PRE = () => [THRONE.x, SEAT_M[1] + UP];
const T_IN = E.DOOR + (Math.abs(DOOR_Z - (SEAT_M[1] + UP)) / VW), SIT0 = E.SIT - .9;
const walkRoute = (fig, x0, z0, x, zEnd, tEnd, extra = []) => route([[zAt(-23.6) - Math.hypot(x0 - x, z0 + 23.6) / VW, ...W(x0, z0), { yaw: yawTo(x0, z0, x, -23.6) }], [zAt(-23.6), ...W(x, -23.6)], [tEnd, ...W(x, zEnd), { yaw: 0 }], ...extra], { leg: fig, accel: .3, turnTime: .7 });
const RI = walkRoute(ilian, 70.2, -21.8, 68.5, SEAT_M[1] + UP, T_IN, [[T_IN + .1, ...W(68.5, SEAT_M[1] + UP)], [SIT0, ...W(68.5, SEAT_M[1] + UP), { yaw: PI }], [END + 5, ...W(68.5, SEAT_M[1] + UP)]]);
const CAS_AT = [67.05, -36.05];
const RC = walkRoute(caspian, 69.4, -21.6, 67.4, -34.2, zAt(-34.2), [[T_IN + .2, ...W(67.2, -35.3)], [T_IN + .9, ...W(...CAS_AT), { yaw: yawTo(...CAS_AT, ...SEAT_M) }], [END + 5, ...W(...CAS_AT)]]);
const RE = walkRoute(escort, 71.0, -21.4, 69.6, -31.75, zAt(-31.75), [[zAt(-31.75) + .1, ...W(69.6, -31.75), { yaw: 0 }], [END + 5, ...W(69.6, -31.75)]]);
const WALK_FROM = S.banner;                                                    // (they come on from the square while the lens is on Tusker; nobody sees them come)
const RB = route([[-1, ...W(...BM), { yaw: BM_YAW }], [PULL + 1.2, ...W(...BM), { yaw: BM_YAW, back: true }], [PULL + 1.7, ...W(BM[0] + .25, BM[1] + .45), { yaw: BM_YAW }], [END + 5, ...W(BM[0] + .25, BM[1] + .45)]], { leg: bannerMan, accel: .3, turnTime: .5 });
const idleI = live(241, A.addPose(REST, { lean: .02, headPitch: .04 }), .03), idleC = live(242, REST, .03), idleE = live(243, REST, .03);
const onFloor = w => groundY(w.x - OX, w.z - OZ);
function poseIlian(t) {
  const w = RI(t), y = onFloor(w);
  if (t < SIT0) { act(ilian, { ...w, y }, t, { ...idleI(t), y }); return; }
  // he sits: the thighs come up to level as the knees fold (the shins stay upright, the feet where they stood), the hips drop and go back over the seat
  const e = smooth(SIT0, E.SIT, t), a = 1.5 * e, s = ilian.scale.x || 1, up = ilian.legLen * ilian.legJoint * s, [px, pz] = W(...PRE());
  const q = { ...idleI(t), legL: a, legR: a, kneeL: a, kneeR: a, crouch: up * (1 - Math.cos(a)), lean: .03 + .3 * Math.sin(PI * e) ** 1.5, spine: .04, headPitch: .05, y: HALL.floor };
  act(ilian, { x: px, z: pz - up * Math.sin(a), yaw: PI }, t, q);
}
function poseCaspian(t) { const w = RC(t), y = onFloor(w), b = smooth(E.BOW, E.BOW + .8, t);
  act(caspian, { ...w, y }, t, { ...idleC(t), ...(b > 0 ? { lean: .5 * b, spine: .18 * b, headPitch: -.1 * b } : {}), y }); }
function poseEscort(t) { const w = RE(t), y = onFloor(w); act(escort, { ...w, y }, t, { ...idleE(t), y }); }
function poseBanner(t) {
  const w = RB(t), k = smooth(PULL - 5 / FPS, PULL, t) * (1 - smooth(REL, REL + 8 / FPS, t)), pull = smooth(PULL, REL, t) * (1 - smooth(REL + .2, REL + .9, t));
  const q = { ...A.addPose(idleB(t), { lean: .12 * k - .1 * pull, twist: .18 * pull, headPitch: -.04 }), y: F };
  if (k > .001) { const g = gripOnPole(t); q.reachR = [g.x, g.y, g.z, k]; }
  const moving = (w.stride ?? 0) > .05, r = A.resolve(bannerMan, { x: w.x, z: w.z, yaw: w.yaw, y: F }, moving ? upper(q) : q);
  act(bannerMan, { ...w, x: r.x, z: r.z, yaw: r.yaw }, t, { ...r.q, y: F });
}

// ================================================================== the faces
const capH = () => headOf(cap), dH = () => headOf(dorian), tH = () => headOf(tusker), iH = () => headOf(ilian), cH = () => headOf(caspian);
// (round 02, B1: Tusker-Khan's piglin face is set as clip 24 sets it, key by key (tuskExpr), his mouth on his take's own syllables: he is out of the face script)
const faceActors = { captain: cap, dorian, ilian, caspian, bannerMan, escort, ...Object.fromEntries(raiders.map(r => [r.name, r])) };
const SURP = { lidU: 0, lidL: 0, browY: .8, mouthOpen: .55, mouthW: 1.2, headPitch: .16, blinkIn: true, stare: 1.2, body: 1, flash: { mouthOpen: .75, browY: .1, headPitch: .06, lead: -.1, rise: .12, hold: .2, release: .35 } };   // (FACE S4's snap: the brows high, the eyes wide, the mouth dropped, the head back)
const HAUGHT = { lidU: .34, lidL: .06, browY: .18, browTilt: 7, smile: -.35, mouthW: 1.8, headRoll: 0, headPitch: .1 };
// (round 02, M6: the struck man and the two beside him, and the bowled man, answer the riders each his own way: the alarm as the captain comes on, the blow's pain, the fear at the fall)
const SPECIAL = {
  raider0: [[S.bowl8 - .6, 'fear', 1.1, () => headOf(troop[0])], [E.BOWL + .04, 'pain', 1.1, null, { tempo: .5 }]],
  raider3: [[E.CUT - .4, 'alarm', 1.1, capH], [E.CUT + .03, 'pain', 1.2, null, { tempo: .5 }]],
  raider2: [[E.CUT - .45, 'alarm', 1, capH], [E.CUT + .45, 'fear', 1.1, () => headOf(raiders[3])]],
  raider4: [[E.CUT - .3, 'shout', 1, capH], [E.CUT + .22, 'alarm', 1.15, () => headOf(raiders[3])]],
};
const BEATS = [
  ['captain', 0, 'fury', .7, null], ['captain', E.CUT - .4, 'shout', .9, null], ['captain', E.CUT + .6, 'resolve', .8, null],
  ...raiders.flatMap((r, i) => [[r.name, 0, 'fury', .55 + .05 * (i % 3), null], [r.name, S.line5 + .2 + .1 * (i % 4), 'shout', .7, null],
    ...(SPECIAL[r.name] ?? [[E.CUT - .5 + .07 * i, 'alarm', .8, null], [E.CUT + .4 + .1 * (i % 3), 'fear', .75 + .05 * (i % 2), null]]).map(([t, e, a, l, x]) => [r.name, t, e, a, l, x])]),
  ['dorian', 0, 'fear', .9, null], ['dorian', E.GRAB, 'surprise', 1, tH], ['dorian', E.GRAB + .5, 'fury', .85, tH], ['dorian', E.L_T + .1, HAUGHT, .9, tH], ['dorian', S.fury - .5, 'fury', 1, tH], ['dorian', S.tusker2 + 1.5, 'doubt', .7, tH],
  ['bannerMan', 0, 'resolve', .6, () => P(STD[0], 2.0, STD[1])], ['bannerMan', T_FLAT + .3, 'calm', .5, iH], ['escort', 0, 'calm', .5, null],
  // (round 02, M8: Ilian's surprise is FACE S4's snap, 4 frames clear of the cut so it is seen: the brows jump, the eyes go wide, the mouth drops, a blink, the head back; at his second half he turns to Caspian)
  ['ilian', 0, 'surprise', .7, () => P(68.5, 2.2, -36)], ['ilian', S.steps + 2.0, 'surprise', .85, () => P(68.5, 2.4, -36.6)], ['ilian', S.sit + .3, 'doubt', .6, cH],
  ['ilian', S.ilian + .2, SURP, 1, () => P(68.4, 2.3, -30), { tempo: .6, blink: true }], ['ilian', S.ilian2 - .6, 'joy', .8, cH],
  ['caspian', 0, 'calm', .55, iH], ['caspian', S.steps + 1.0, 'resolve', .5, () => P(68.5, 2.4, -36)], ['caspian', T_IN + .8, 'calm', .6, iH], ['caspian', S.reverse - .6, 'smile', .8, iH], ['caspian', E.BOW, 'calm', .7, null],
].map(([who, t, emotion, amount, look, extra]) => ({ who, t, emotion, amount, ...(look ? { look } : {}), ...(extra ?? {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { captain: 'fury', dorian: 'fear', ilian: 'surprise', caspian: 'calm', bannerMan: 'resolve', escort: 'calm', ...Object.fromEntries(raiders.map(r => [r.name, 'fury'])) }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury', look: tH }, { ...LINES[2], emotion: SURP, amount: 1, after: 'joy', look: () => P(68.4, 2.3, -30) }] });
const FACED = Object.keys(faceActors);
// Tusker's face, key by key (clip 24's TKEYS): stern at the gate, the smirk as his hand closes (18.45-19.35), the wide grin with the brows up in the cut-in, the smirk on "And I'm a piglin",
// the grin wider on "We all have problems", the eyes creased on the chuckle; the mouth opens on the take's syllables (clip22/tuskEnv.js, 48 Hz)
const DX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const TKEYS = [
  [0, DX({ eyeOpen: .85, browTilt: .4, browY: .05 }), .1],
  [E.GRAB - .3, DX({ eyeOpen: 1.0, browTilt: .55, browY: .14 }), .25],
  [E.GRAB + .6, DX({ eyeOpen: .9, browTilt: .2, smile: .55, happy: .3, teeth: .2 }), .9],
  [S.grin1 + .4, DX({ eyeOpen: 1.15, smile: 1.7, happy: 1.0, mouthOpen: .45, teeth: 1, browY: -.7, browTilt: .05 }), .35],
  [S.dorian + .8, DX({ eyeOpen: 1.0, smile: 1.1, happy: .6, teeth: .7, browY: -.3, browTilt: .1 }), .6],
  [E.L_T - .05, DX({ eyeOpen: 1.0, smile: 1.0, happy: .5, teeth: .6, browY: -.35, browTilt: .1 }), .3],
  [E.L_T + 2.65, DX({ eyeOpen: 1.1, smile: 1.6, happy: .8, teeth: .9, browY: -.6, browTilt: .05 }), .35],
  [E.L_T + 5.75, DX({ eyeOpen: .5, smile: 1.8, happy: 1.0, teeth: 1, mouthOpen: .3, browY: -.45 }), .2],
  [E.L_T + 6.8, DX({ eyeOpen: .95, smile: 1.2, happy: .6, teeth: .6, browY: -.2 }), .5],
];
function tuskExpr(t) {
  let a = TKEYS[0][1], o = a;
  for (const [t0, e, ramp] of TKEYS) { if (t < t0) { const u = smooth(t0 - ramp, t0, t); o = {}; for (const key in e) o[key] = a[key] + (e[key] - a[key]) * u; break; } a = e; o = e; }
  const lt = t - E.L_T, n = TUSK_ENV.env.length;
  if (lt > 0 && lt < TUSK_ENV.duration) o = { ...o, mouthOpen: Math.max(o.mouthOpen, .95 * TUSK_ENV.env[Math.min(n - 1, Math.floor(lt / TUSK_ENV.duration * n))]) };
  return o;
}
// (round 02, M2: in a two-shot and a single each face is cheated to the lens: the eyes still on the other, the head open to us)
let CHEAT = {};
const shotAt = t => { let n = SHOTS[0].name; for (const s of SHOTS) if (s.at <= t + 1e-6) n = s.name; return n; };
function applyFaces(t) {
  const names = FACED.filter(n => faceActors[n].visible), cp = CHEAT[shotAt(t)], o = cp ? { cheat: { toward: cp, by: .35 } } : {};
  for (const n of names) faceActors[n].updateMatrixWorld(true);
  face.apply(t, names, { headShare: .22, ...o });
  for (const n of names) if (faceActors[n].head && !(n === CH.marks.FOOT[CH.marks.STRUCK].fig.name && t > E.CUT) && !(n === CH.marks.FOOT[CH.marks.BOWLED].fig.name && t > E.BOWL)) K.holdHead(faceActors[n].head, n === 'caspian' && t > E.BOW - .2 ? { pitch: [-8 * PI / 180, 45 * PI / 180] } : undefined);
  face.apply(t, names, { headShare: .22, eyesOnly: true, ...o });
  if (tusker.visible) { tusker.userData.faceOverride = tuskExpr(t); K.holdHead(tusker.head, { pitch: shotAt(t) === 'grin1' ? [-.04, .04] : [-.3, .6], roll: shotAt(t) === 'grin1' ? .02 : undefined });   /* (lead's look 2, item 1: upright in the cut-in: its lean read as a 25-degree tilt from 45 degrees off) */ }
}

// ================================================================== one frame
let NOW = 0;
function sceneAt(t) {
  NOW = t;
  CH.at(t);
  tusker.visible = t >= S.flee - .5;                             // (Tusker-Khan is by the gate when the lens comes to it; he is in no shot of the charge)
  poseDorian(t); if (tusker.visible) poseTusker(t);
  poseStandard(t); poseBanner(t);
  const walkers = t >= WALK_FROM;
  ilian.visible = caspian.visible = escort.visible = walkers;
  if (walkers) { poseIlian(t); poseCaspian(t); poseEscort(t); }
  dust.update(t);
  applyFaces(t);
  for (const f of cast) if (f.visible) f.updateMatrixWorld(true);
}
// (round 02, M8: the flash under Ilian's words is the charge itself, 9 frames of it from the HERO lens: its own scene, played at the charge's time)
const tfOf = t => S.charge + 1.7 + (t - S.flash);
const directors = { square: sceneAt, road: sceneAt, yard: sceneAt, flash: t => sceneAt(tfOf(t)) };
sceneAt(0);

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .006, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const FOOT = CH.marks.FOOT;
// ---- the closes (round 02, M2/M4): each head measured once where it is in its shot, on the posed figures, and the lens placed for its own size: FACE S3/S4's fov 26-27,
// the head (its crown or skull with it) 40-47 % of the frame's height and whole, the lens level with the eyes; the look follows a third of the head's own motion
const headBox = f => { f.updateMatrixWorld(true); return new T.Box3().setFromObject(f.head); };
const MARK = {};
for (const [key, t, f] of [['dG', S.two + .5, dorian], ['tG', S.two + .5, tusker], ['dF', S.dorian + .5, dorian], ['tF', S.tusker + .5, tusker], ['iS', S.ilian + .6, ilian], ['cS', S.reverse + .5, caspian]]) {
  sceneAt(t); const b = headBox(f), hf = V(0, 0, -1).applyQuaternion(f.head.getWorldQuaternion(new T.Quaternion())), l = Math.hypot(hf.x, hf.z) || 1;
  MARK[key] = { c: b.getCenter(V()), h: b.max.y - b.min.y, top: b.max.y, o: headOf(f), f, fw: [hf.x / l, hf.z / l] };   // (fw: where the head faces, as posed: each close is placed from it)
}
sceneAt(0);
console.log('clip22 heads', JSON.stringify(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, { h: +m.h.toFixed(2), top: +(m.top - F).toFixed(2), at: [+(m.c.x - OX).toFixed(2), +(m.c.z - OZ).toFixed(2)], yaw: +(Math.atan2(-m.fw[0], -m.fw[1]) * 180 / PI).toFixed(0) }]))));
const unit = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
const dirAt = (fwd, side, deg) => { const a = deg * PI / 180; return unit(fwd[0] * Math.cos(a) + side[0] * Math.sin(a), fwd[1] * Math.cos(a) + side[1] * Math.sin(a)); };
function closeCam(shot, m, dir, { fov = 27, share = .45, dy = -.04, rate = .004, follow = .33, shift = 0, low = 0 } = {}) {   // (low: the lens that much under the look, m: under the piglin's snout, to his mouth)   // (shift: the look moved along the lens's right, m: the head sits that much left of centre)
  const d = m.h / (share * 2 * Math.tan(fov * PI / 360)), pos = m.c.clone().add(V(dir[0] * d, dy * m.h - low, dir[1] * d)), sh = V(dir[1] * shift, 0, -dir[0] * shift);
  const cam = pushIn(() => ({ pos: pos.clone(), look: m.c.clone().add(headOf(m.f).sub(m.o).multiplyScalar(follow)).add(V(0, dy * m.h, 0)).add(sh), fov }), { from: S[shot], rate });
  cam.pos = pos; return cam;
}
// the line of the two: every lens on its north-north-east side (Dorian's held right arm, Tusker's gripping left; the axe on Tusker's far side)
const dD = unit(TM1[0] - D1[0], TM1[1] - D1[1]), rightD = [-dD[1], dD[0]], dT = [-dD[0], -dD[1]], lT = [dT[1], -dT[0]];
const fC = unit(SEAT_M[0] - CAS_AT[0], SEAT_M[1] - CAS_AT[1]), rightC = [-fC[1], fC[0]];
// (round 02, after the first frames: each single is placed from where its head faces as posed, not from the marks' facing: Dorian's body turns as he strains at the grip.
// A lens on the line's north-north-east side, at 70 degrees off Dorian's face (nearer, Tusker's gripping arm stands between the lens and his face), 55 off Tusker's at fov 24 (Dorian's head out of it))
const sideOf = (fw, toward) => { const r = [-fw[1], fw[0]]; return r[0] * toward[0] + r[1] * toward[1] >= 0 ? r : [-r[0], -r[1]]; };
const onLine = (m, deg) => dirAt(m.fw, sideOf(m.fw, lT), deg);
const C2 = {
  two: (() => { const mid = MARK.dG.c.clone().lerp(MARK.tG.c, .5), d = 4.4, pos = mid.clone().add(V(lT[0] * d, .02, lT[1] * d)); const c = fixed(pos, mid.clone().add(V(0, -.22, 0)), 30, .004, S.two); c.pos = pos; return c; })(),   // (FACE S3e: side-on, 4.4 m, both whole to the chest, the grip below them)
  grin1: closeCam('grin1', MARK.tG, onLine(MARK.tG, 45), { fov: 22, share: .55, shift: .3, low: .2 }),     // (S3d: the cut-in, tighter; the frame turned off Dorian's head at its edge)
  dorian: closeCam('dorian', MARK.dF, onLine(MARK.dF, 70)),
  fury: closeCam('fury', MARK.dF, onLine(MARK.dF, 70), { share: .55, shift: -.4 }),   // (lead's look 2, item 2: Tusker's head, nearer the lens than Dorian's, sliced at the right edge: the frame turned left, tighter, so he is out of it)
  tusker: closeCam('tusker', MARK.tF, onLine(MARK.tF, 55), { fov: 24, shift: .32, low: .18 }),
  tusker2: closeCam('tusker2', MARK.tF, onLine(MARK.tF, 55), { fov: 24, rate: .006, shift: .32, low: .18 }),
  ilian: closeCam('ilian', MARK.iS, dirAt([0, 1], [1, 0], 20), { fov: 26, share: .4, dy: -.02 }),   // (FACE S4: the crown inside, a hand of air over it)
  ilian2: closeCam('ilian2', MARK.iS, dirAt([0, 1], [-1, 0], 5),   /* (lead's look 2, item 4: was 25 degrees west at his eyes' height: Caspian's soft head cut by the top edge; now over Caspian's shoulder from above his crown, his head whole and soft at the left) */ { fov: 26, share: .42, dy: -.02, low: -.75 }),
  reverse: closeCam('reverse', MARK.cS, dirAt(fC, rightC, 70), { shift: -.1, share: .52 }),   // (lead's look 2, item 3: was 40: Ilian's crown a gold blur in the right foreground)
};
CHEAT = { two: C2.two.pos, dorian: C2.dorian.pos, fury: C2.fury.pos, ilian2: C2.ilian2.pos, reverse: C2.reverse.pos };
// ---- the grab (round 02, M1): BODY S11's side-on lens, square to the two on the same side, both whole head to foot, Tusker's head with air over it; both held sharp
const GRABC = (() => { const mid = MARK.dG.c.clone().lerp(MARK.tG.c, .5), d = 4.6, h = F + 1.35, pos = V(mid.x + lT[0] * d, h - .1, mid.z + lT[1] * d); return fixed(pos, V(mid.x, h, mid.z), 38, .004, S.grab); })();
// ---- the HERO charge (round 02, M5): HORSE S9's `ahead4`, before the captain at his speed, low, falling back: the five big down the open road, nothing between
const LB = 2.05 * SIZE, capS = t => CH.marks.P8.cap.sample(t);
const chargeCam = t => { const s = capS(t), k = clamp((t - S.charge) / LEN.charge); return { pos: V(s.x + (3.94 - .37 * k) * LB, F + 1.3, s.z + .54 * LB), look: V(s.x - 1.04 * LB, F + .52 * CH.hY, s.z), fov: 44 }; };
// (the lens goes before the three, 4 m ahead at their eye height, back up the path, the stair and through the door; round 02, M4: inside it stops off the throne's
// east side, the look rising and the lens widening as they come up, so both crowns stay in)
const stepsCam = (t, k) => { const zi = RI(t).z - OZ, zc = Math.max(zi - 4.0, -36.9), near = smooth(34.4, 36.9, -zc), xc = 68.55 + 1.15 * near, gc = groundY(xc, zc) - F, gi = groundY(68.5, zi) - F;
  return { pos: P(xc, gc + 1.55, zc), look: P(68.5, gi + 1.35 + .3 * near, zi), fov: 48 + 6 * near }; };
const CAMS = {
  square: few(fixed(P(49.5, 2.0, -9.5), P(63, 1.6, -15), 44, .006, S.square), [raiders[3], raiders[2], raiders[4]]),
  charge: few(chargeCam, [cap, troop[0], troop[1], troop[3]], { behind: 30 }),
  line5: few(CH.cams.line5, [FOOT[3].fig, FOOT[2].fig, cap], { behind: 8 }),
  cut5: twoSharp(CH.cams.cut5, FOOT[3].fig, cap),                                   // (round 02, M6: the test's lens and both held sharp)
  bowl8: few(CH.cams.bowl8, [FOOT[0].fig, troop[0]], { behind: 6 }),
  held5: few(CH.cams.held5, [cap, raiders[7], raiders[9]], { behind: 8 }),
  flee: few(fixed(P(72.0, 1.5, -15.0), P(69.3, 1.45, -23.5), 38, .008, S.flee), [dorian, tusker], { behind: 7 }),   // (round 02, m9: turned off the fallen raider at the left)
  grab: twoSharp(GRABC, dorian, tusker),
  two: twoSharp(C2.two, dorian, tusker),
  grin1: twoSharp(C2.grin1, tusker, dorian),
  dorian: twoSharp(C2.dorian, dorian, tusker),
  tusker: twoSharp(C2.tusker, tusker, dorian),
  fury: twoSharp(C2.fury, dorian, tusker),
  tusker2: twoSharp(C2.tusker2, tusker, dorian),
  banner: few(fixed(P(61.5, 1.6, -31.6), P(65.2, 1.9, -27.2), 52, .004, S.banner), [bannerMan], { behind: 8 }),
  steps: few(stepsCam, [ilian, caspian, escort], { behind: 6 }),
  sit: few(fixed(P(71.5, 2.45, -34.6), P(68.6, 2.0, -36.2), 48, .004, S.sit), [ilian, caspian]),
  ilian: few(C2.ilian, [ilian], { behind: 3 }),
  flash: (t, k) => CAMS.charge(tfOf(t), k),
  reverse: few(C2.reverse, [caspian], { behind: 3 }),
  ilian2: few(C2.ilian2, [ilian], { behind: 3 }),
  // (round 02, m10: CAMERA §15's rack: the fallen standard sharp, then the focus pulled to the throne over 12 frames after the trumpets, the lens low by the cloth and pushing slowly in)
  end: rackFocus(fixed(P(66.4, .75, -25.6), P(68.2, 1.25, -35.6), 46, .012, S.end), { from: P(65.9, .16, -28.6), to: ilian, at: E.TRUMPET + .5, frames: 12, fstop: 2.2 }),
};
const CLOSE = ['grab', 'two', 'grin1', 'dorian', 'tusker', 'fury', 'tusker2', 'sit', 'ilian', 'reverse', 'ilian2'];
const FILL = ['grab', 'two', 'grin1', 'dorian', 'tusker', 'fury', 'tusker2'];   // (round 02, M3: no fill lamp in the hall: the Emperor's and Caspian's faces are the torches' and the door's)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .15, 0)); sets.fill.intensity = FILL.includes(shot.name) ? 2.2 : 0;
  if (sets.hallFill) sets.hallFill.intensity = HALL_SH.includes(shot.name) ? 3.2 : 7;   // (round 02, M3: the lamp over the throne at under half in the hall's shots: Caspian's white hair burned under it)
  return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { square: raiders.slice(0, 6), charge: [cap, ...troop], line5: [FOOT[3].fig, cap], cut5: [FOOT[3].fig, cap], bowl8: [FOOT[0].fig], held5: [cap], flee: [dorian], grab: [dorian, tusker],
  two: [dorian, tusker], grin1: [tusker], dorian: [dorian], tusker: [tusker], fury: [dorian], tusker2: [tusker], banner: [bannerMan], steps: [ilian, caspian, escort], sit: [ilian, caspian],
  ilian: [ilian], flash: [cap, ...troop], reverse: [caspian], ilian2: [ilian], end: [ilian, caspian] };
// the sun is the scene's (high, from the south): cheated per lens to the side of the faces it looks at (clip 21's SUN_OF): from the east-north-east for the riders coming east,
// the north-east for the three coming north and the two-shot, the south-west for the line's faces at the cut and the bowl, the north-west for Dorian's, the east for Tusker's
const NE = [.45, .62, -.64], SWs = [-.5, .62, .6], NW = [-.5, .62, -.6], EAST = [.7, .62, -.1];
const SUN_OF = { charge: [.7, .62, -.25], flash: [.7, .62, -.25], line5: NE, steps: NE, two: NE, cut5: SWs, bowl8: SWs, dorian: NW, fury: NW, grin1: EAST, tusker: EAST, tusker2: EAST };
const HALL_SH = ['sit', 'ilian', 'reverse', 'ilian2'];
const lamps = sets.lightSources.filter(l => l.kind === 'lamp');
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_OF[sh.name] ?? sets.SUN, subject: SUBJ[sh.name], sources: HALL_SH.includes(sh.name) ? lamps : [], close: CLOSE.includes(sh.name), exposure: .9, ...(HALL_SH.includes(sh.name) ? { key: { face: .45 } } : {}) } })));   // (round 02, M3: the hall's faces at key.face .45, Caspian's white hair and beard no longer burning)

// ---- the captions on first sight (English and Chinese, top left, one at a time; text with a dense shadow, no box). Round 02, m6: Dorian's from his first sight, gone by 17.9
const CAPTIONS = [[.35, 3.05, 'East-Hollow \u00b7 635 BC', '洛邑 \u00b7 公元前六三五年'], [S.flee, 17.9, 'Prince Dorian \u00b7 the Emperor\u2019s rebel brother', '王子带 \u00b7 天子之弟']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = Math.min(1, Math.max(0, Math.min((t - a) / .4, (b - t) / .4))); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.92)'; ink.shadowBlur = 10; ink.shadowOffsetX = 1; ink.shadowOffsetY = 1;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

const DROPS = new Set(CH.droppable);
compactCast(cast, { skipHidden: true, props: (k, p) => !DROPS.has(p) });   // (the two axes let go of when their men fall stay their own meshes)
const SOUND = makeSound({ rear: CH.REAR, fall: CH.lands.fall, landBowl: CH.lands.bowl });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 422, ...MIX, ...opts });
await director.mount({ shots: litShots, light: site => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
console.log('clip22 times', JSON.stringify({ cut: CH.TC8, bowl: CH.TB8, rear: +CH.REAR.toFixed(2), flat: +T_FLAT.toFixed(2), tIn: +T_IN.toFixed(2), size: SIZE, tuskerProps: Object.keys(tusker.props ?? {}), bannerProps: Object.keys(bannerMan.props ?? {}) }));
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, sets, cast, CH, CAMS, dorian, tusker, caspian, ilian, bannerMan, escort, standard, RD, RT, RI, RC, RB, RE, gripPoint, T_FLAT, UP, THREE: T } });
