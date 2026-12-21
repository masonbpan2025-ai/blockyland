import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, travelCam } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { route } from '../../../cineGait.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { strip, KIT_PROPS } from './copperHall.js';
import { makeSiegeWorld, buildVolley, buildDefenders, WALK, F, SP, SW, JP, JW, SIEGE_SUN } from './sorrelSiege.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip23/timeline.js';
import { MIX, makeSound } from './clip23/sound.js';
import { seatSize, dayHorse } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 23 (IV.1a, Chu's siege of Sorrel, Milo's plea in Copper Keep's yard, "Jin rides", 632 BC), the speed process, 2026-12-20, on the siege module `sorrelSiege.js` (clip 25 loads it too): a FLASH of the siege (Chu's rank loosing up at Sorrel's battlements, each at his own
// moment, ARCH S3; the arrows come down and stay in the stone, ARCH S4), then Milo gallops into Copper Keep's yard (clip 19/21's field) on a chestnut horse, slides it to a stop (HORSE S5), swings down (HORSE S13) and drops to one knee before Caspian with dust on his armour;
// ep4-milo-plea (under "walls won't hold" the second flash of the siege); Caspian steps in, takes his forearm and lifts him to his feet (ARM: the hand to the forearm, held while he rises) and says ep4-ca-sorrel (under "twenty horses" the 9-frame FLASH of clip 13's
// horses led into Sorrel's yard, CAM S12); the clip ends on "Jin rides." with Caspian's face set. Arms at rest unless the story names the move: the kneel's, the grip, the rise.
const sets = await makeSiegeWorld({ jin: true });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...JP(x, F + h, z));                         // a point of Copper Keep's field (own coordinates), h over the ground
const PS = (x, h, z) => V(...SP(x, F + h, z));                        // a point of Sorrel (own coordinates)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];
const EAST = -PI / 2, WEST = PI / 2;

// ================================================================== the cast
const mk = async (id, name) => { const f = await K.makeFigure(id, { name }); strip(f, KIT_PROPS); return f; };
const [milo, caspian] = await Promise.all([mk('milo', 'milo'), mk('caspian', 'caspian')]);
K.robeWalking(caspian);
const archers = await Promise.all([0, 1, 2, 3, 4].map(i => K.makeFigure('chuArcher0', { name: 'chuArcher' + i })));
const archersB = await Promise.all([0, 1, 2, 3, 4].map(i => K.makeFigure('chuArcher0', { name: 'chuArcherB' + i })));   // (the rank's other half: a man's second shot needs 4.4 s, so the rank looses in two halves)
const soldiers = await Promise.all([0, 1, 2, 3, 4].map(async i => strip(await K.makeFigure('sorrelSoldier0', { name: 'defender' + i }), KIT_PROPS)));
const NG = 6;
const grooms = await Promise.all(Array.from({ length: NG }, (_, i) => K.makeFigure('sorrelSoldier0', { name: 'groom' + i })));
for (const g of grooms) { K.robeWalking(g); for (const p of Object.values(g.props ?? {})) if (p?.visible !== undefined) p.visible = false; }
// dust on his armour (the lead's brief): the steel and the cloth a step toward the road's dust, the face and hands as they are
{ const dustC = new T.Color(0xc8b48c); milo.traverse(o => { if (!o.isMesh || o === milo.head || milo.head.getObjectById?.(o.id)) return; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); for (const m of [].concat(o.material)) if (m.color && !m.map) m.color.lerp(dustC, .22); }); }
const cast = [milo, caspian, ...archers, ...archersB, ...soldiers, ...grooms];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip23', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Jin rides', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.lift + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
// (the horses are made before the director so that it knows every figure)
const HS = [1.44, 1.36, 1.28, 1.2, 1.1];
const HCOATS = ['creamy', 'brown', 'chestnut'];
const gHorses = Array.from({ length: NG }, (_, i) => { const h = R.createRideHorse({ name: 'gift' + i, coat: HCOATS[i % 3], size: 1.44 }); dayHorse(h); scene.add(h); return h; });
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== the siege: Chu's rank and its two volleys (ARCH S3, S4)
const XS = [-20.8, -18.1, -15.4, -12.7, -10.0], MER_X = [-19.5, -17.5, -15.5, -13.5, -11.5];
const defenders = buildDefenders({ scene, soldiers, act });
// (the volleys: round 0 and 2 on boards for the even men and merlons for the odd; round 1 the other way: the arrows stand in the boards and the stone)
const aims = (i, r) => (i + r) % 2 === 0 ? defenders.aim(i, ((i * 7 + r * 3) % 5 - 2) * .1, ((i + r) % 3) * .12) : defenders.merlon(MER_X[i] + ((i * 3 + r) % 3 - 1) * .1, .15 + .25 * ((i + 2 * r) % 3));
const volA = buildVolley({ scene, archers, act, orders: [E.ORDER1, E.ORDER3], sinces: [0, E.ORDER3 - 2.2], xs: XS, rz: 16, aims, seed: 5 });
const volB = buildVolley({ scene, archers: archersB, act, orders: [E.ORDER2], sinces: [E.ORDER2 - 2.2], xs: XS.map(x => x + 1.35), rz: 17.6, aims: (i, r) => aims(i, r + 1), seed: 9 });
const volley = { releases: [...volA.releases, ...volB.releases], hits: [...volA.hits, ...volB.hits], at(t) { volA.at(t); volB.at(t); }, hide() { volA.hide(); volB.hide(); } };
console.info('clip23 releases', JSON.stringify(volley.releases.map(v => +v.toFixed(2))), 'hits', JSON.stringify(volley.hits.map(v => +v.toFixed(2))));

// ================================================================== Milo's ride (HORSE S4, S5), the dismount (HORSE S13), the kneel
const MARK = [7.5, -46.0], CAS0 = [5.4, -45.3], CAS1 = [6.0, -45.3];
const STOPX = 14.4, RZ = -46.4, GY = F;
function build(size) {
  const horse = R.createRideHorse({ name: 'miloHorse', coat: 'chestnut', size }); dayHorse(horse); scene.add(horse);
  const T0 = E.T0, keys = [[T0 - 1.0, ...JW(78, RZ - .4)], [T0 + 1.2, ...JW(46, RZ - .3)], [T0 + 2.85, ...JW(STOPX + 9.6, RZ)], [T0 + 3.95, ...JW(STOPX, RZ), { stop: true }], [END + 30, ...JW(STOPX, RZ)]];
  const path = R.ridePath(keys, { horse, groundAt: () => GY, yaw0: WEST, skids: [[T0 + 3.1, T0 + 3.95]] });
  const [cx, cz] = JW(...MARK);
  const mkOff = yaw => R.getOff(horse, milo, path, { at: E.OFF, groundAt: () => GY, quick: true, run: { speed: 5.0, yaw } });
  const o0 = mkOff(WEST), [sx, sz] = o0.spot, off = mkOff(Math.atan2(-(cx - sx), -(cz - sz)));
  return { horse, path, off, cx, cz };
}
let ride = null, lastErr = null;
for (const size of [Math.min(1.5, seatSize(milo)), 1.44, 1.36, 1.28, 1.2, 1.1]) { try { ride = build(size); break; } catch (e) { lastErr = e; console.warn('clip23: horse size ' + size + ': ' + e.message); } }
if (!ride) throw lastErr;
const { horse, path, off, cx, cz } = ride;
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 900, life: .8, opacity: .34 });
for (const e of R.dustEvents(path, { from: path.t0, to: E.T0 + 5.0, amount: 1 })) dust.burst(e);
let NOW = 0;
const mMilo = R.createMount(horse, milo, q => { const { x, z, yaw, ...rest } = q; act(milo, { x, z, yaw }, NOW, rest); });
const T_LAND = off.land;
const T_BARR = (() => { let best = off.land, bd = 1e9; for (let t = off.land; t < off.land + 6; t += .01) { const p = off.track(t); const d = Math.hypot(p.x - cx, p.z - cz); if (d < bd) { bd = d; best = t; } } return best; })();
const BRAKE = .5, TB0 = T_BARR - BRAKE / 2, TK = TB0 + BRAKE, stand = off.track(T_BARR);
const RUNYAW = (() => { const a = off.track(T_BARR - .3), b = off.track(T_BARR); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); })();
console.info('clip23 ride', JSON.stringify({ land: +T_LAND.toFixed(2), barr: +T_BARR.toFixed(2), TK: +TK.toFixed(2), size: horse.size, stand: [+stand.x.toFixed(2), +stand.z.toFixed(2)] }), 'L_M', E.L_M);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const idle = { milo: live(311, A.addPose(REST, { lean: .1, spine: .06 }), .06, ['adjust']), caspian: live(312, A.addPose(REST, { lean: .03 }), .03) };
const KPOSE = A.addPose(A.POSES.kneelBeside, { headPitch: .38, headYaw: -.24, lean: -.18, twist: -.18, headRoll: -.07 });
const KYAW = WEST;
const STANDQ = A.resolve(milo, { x: stand.x, z: stand.z, yaw: KYAW, y: F }, A.POSES.restStand), KNEELQ = A.resolve(milo, { x: stand.x, z: stand.z, yaw: KYAW, y: F }, KPOSE);
const kneelK = t => smooth(TK + .05, TK + .65, t) * (1 - smooth(E.RISE, E.RISE + .95, t));
function poseMilo(t) {
  NOW = t; horse.visible = milo.visible = true;
  if (t < E.OFF) { horse.pose(path.at(t)); mMilo.ride(path.at(t), { path, hands: 'reins' }); return; }
  if (t < TK) { const x = Math.max(0, t - TB0), m = t < TB0 ? t : TB0 + x - x * x / (2 * BRAKE), q = off(m); horse.pose(m < off.land + .3 ? off.horse(path.at(t), m) : path.at(t)); act(milo, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }
  horse.pose(path.at(t));
  const k = kneelK(t), q = A.blendPose(STANDQ.q, KNEELQ.q, k, milo), i = idle.milo(t), b = .012 * k;
  const yaw = RUNYAW + (KYAW - RUNYAW) * smooth(TK, TK + .5, t);
  act(milo, { x: STANDQ.x + (KNEELQ.x - STANDQ.x) * k, z: STANDQ.z + (KNEELQ.z - STANDQ.z) * k, yaw }, t, { ...q, y: F, lean: (q.lean ?? 0) + b * Math.sin(t * 1.9) + (1 - k) * (i.lean ?? 0) * .5, spine: (q.spine ?? 0) + b * .7 * Math.sin(t * 1.3 + 1) });
}
// Caspian: stands where he waited, steps in to the kneeling man, takes his forearm and lifts (ARM: the hand to the forearm, held through the rise)
const pc = G.perform(caspian);
const handL = f => { f.updateMatrixWorld(true); return f.handL.getWorldPosition(V(0, 0, 0)); };
const forearm = () => handL(milo).add(V(0, .04, 0));
const GN = Math.round((E.RISE + 1.15 - E.GRIP) * FPS);
pc.add(E.GRIP, { R: [{ f: 0, rest: true }, { f: 11, world: forearm, ease: 'inout', bow: .06 }, { f: GN, world: forearm }, { f: GN + 14, rest: true, ease: 'inout', bow: .06 }],
  body: [{ f: -4, v: {} }, { f: 10, v: { lean: .08, look: () => headOf(milo), lookAmt: .8 }, ease: 'inout' }, { f: GN, v: { lean: .05, look: () => headOf(milo), lookAmt: .8 } }, { f: GN + 14, v: {}, ease: 'inout' }] });
const CR = route([[-1, ...JW(...CAS0), { yaw: EAST }], [E.GRIP - 1.3, ...JW(...CAS0)], [E.GRIP - .3, ...JW(...CAS1), { yaw: EAST }], [E.RISE - .15, ...JW(...CAS1)], [E.RISE + 1.0, ...JW(CAS1[0] + .34, CAS1[1]), { yaw: EAST }], [E.RISE + 1.7, ...JW(CAS1[0] + .34, CAS1[1])], [E.RISE + 2.6, ...JW(CAS1[0] - .2, CAS1[1]), { yaw: EAST }], [END + 5, ...JW(CAS1[0] - .2, CAS1[1])]], { leg: caspian, accel: .3, turnTime: .5 });
function poseCaspian(t) { const w = CR(t); act(caspian, { ...w, y: F }, t, pc.pose(t, { ...w, y: F }, { ...idle.caspian(t), y: F })); caspian.updateMatrixWorld(true); }

// ================================================================== the flash of clip 13's horses led into Sorrel's yard (HORSE S3: grooms in ranks of three, a walk, the lead ropes)
const RZS = [-26.0, -23.8, -21.6], V_G = 1.8, DG = (gHorses[0].measure?.length ?? 3.2) / 2 + 1.15, TH = E.HORSES;
const groomRoutes = grooms.map((g, i) => { const k = Math.floor(i / 3), c = i % 3, x0 = 15.8 + 5.2 * k, x1 = x0 - V_G * 14; return route([[TH - 6, ...SW(x0, RZS[c]), { yaw: WEST }], [TH + 8, ...SW(x1, RZS[c]), { yaw: WEST }]], { leg: g }); });
const hPaths = gHorses.map((h, i) => { const keys = []; for (let t = TH - 6; t <= TH + 8; t += .1) { const w = groomRoutes[i](t); keys.push([+t.toFixed(2), w.x + DG, w.z]); } return R.ridePath(keys, { groundAt: () => F, horse: h, yaw0: R.headingOf(-1, 0), phase: .17 * i }); });
const ROPE = gHorses.map(() => [0, 1].map(() => { const m = new T.Mesh(new T.BoxGeometry(.018, .018, 1), new T.MeshLambertMaterial({ color: 0x3a2416 })); m.visible = false; scene.add(m); return m; }));
const seg = (m, a, b) => { m.visible = true; m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, 1, Math.max(.05, a.distanceTo(b))); m.lookAt(b); };
const idleG = grooms.map((g, i) => live(320 + i, REST, .03));
function poseSorrel(t) {
  for (let i = 0; i < NG; i++) { const w = groomRoutes[i](clamp(t, TH - 6, TH + 8)); act(grooms[i], { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, { ...idleG[i](t), y: F }); gHorses[i].pose(hPaths[i].at(clamp(t, TH - 6, TH + 8))); }
  for (let i = 0; i < NG; i++) {
    gHorses[i].updateMatrixWorld(true); grooms[i].updateMatrixWorld(true);
    const hand = grooms[i].handR.getWorldPosition(V(0, 0, 0)), bits = [0, 1].map(j => (gHorses[i].bitWorld ? gHorses[i].bitWorld(j) : gHorses[i].bits?.[j]?.getWorldPosition(V(0, 0, 0)) ?? gHorses[i].getWorldPosition(V(0, 1, 0)))), bit = bits[0].distanceTo(hand) < bits[1].distanceTo(hand) ? bits[0] : bits[1];
    const mid = bit.clone().lerp(hand, .5); mid.y -= .08 * Math.min(1, bit.distanceTo(hand)); seg(ROPE[i][0], bit, mid); seg(ROPE[i][1], mid, hand);
  }
}

// ================================================================== the sites
const sitePose = {
  siege(t) { volley.at(t); defenders.at(t); },
  yard(t) { poseMilo(t); poseCaspian(t); dust.update(t); },
  sorrel(t) { poseSorrel(t); },
};
const lists = { siege: [...archers, ...archersB, ...soldiers, ...defenders.boards], yard: [milo, caspian, horse], sorrel: [...grooms, ...gHorses, ...ROPE.flat()] };
const every = new Set(Object.values(lists).flat());

// ------------------------------------------------------------------ the faces
const WORN = { lidU: .3, lidL: .2, browY: .38, browTilt: -9, smile: -.28, mouthW: 1.7, headRoll: 0 };            // Milo: worn, hoping against it
const HOPE2 = { lidU: .2, lidL: .1, browY: .32, browTilt: -6, smile: .05, mouthW: 1.85, headRoll: 0 };            // Milo, lifted: a worn hope
const SET = { lidU: .3, lidL: .12, browY: -.12, browTilt: 5, smile: -.05, mouthW: 1.85, headRoll: 0 };            // Caspian: resolve, set
const NODD = { ...SET, lidU: .42, browY: -.05, smile: .06, headPitch: .3 };
const cHead = () => headOf(caspian), mHead = () => headOf(milo);
const faceActors = { milo, caspian };
const BEATS = [
  ['milo', 0, WORN, .6, null], ['milo', E.OFF, 'alarm', .45, () => P(10, 1.5, -46)], ['milo', S.pleaA - .2, WORN, .8, cHead], ['milo', S.casL, WORN, .9, cHead], ['milo', E.GRIP + .2, WORN, .7, cHead], ['milo', E.RISE + .6, HOPE2, .9, cHead], ['milo', S.miloUp, HOPE2, 1, cHead],
  ['caspian', 0, 'calm', .5, mHead], ['caspian', E.T0 + 3.0, 'notice', .5, () => P(14, 1.5, -46)], ['caspian', S.pleaA, 'listening', .7, mHead], ['caspian', S.pleaC, 'thinking', .6, mHead], ['caspian', S.casL, 'doubt', .45, mHead],
  ['caspian', E.GRIP - .3, 'resolve', .5, mHead], ['caspian', E.L_C - .2, 'resolve', .7, mHead], ['caspian', S.casF, 'resolve', .8, mHead], ['caspian', S.rides - .2, SET, .85, mHead], ['caspian', E.NOD, NODD, 1, mHead], ['caspian', E.NOD + .6, SET, .9, mHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { milo: WORN, caspian: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: WORN, amount: 1, after: WORN, look: cHead }, { ...LINES[1], emotion: 'resolve', amount: .9, after: SET, look: mHead }] });
function applyFaces(t) {
  const names = ['milo', 'caspian'];
  for (const n of names) faceActors[n].updateMatrixWorld(true);
  face.apply(t, names, { headShare: .22 });
  for (const n of names) K.holdHead(faceActors[n].head, n === 'caspian' && t > E.NOD - .5 ? { pitch: [-8 * PI / 180, 26 * PI / 180] } : undefined);
  face.apply(t, names, { headShare: .22, eyesOnly: true });
}
function sceneAt(t, site) {
  for (const o of every) o.visible = false;
  for (const o of lists[site]) o.visible = true;
  if (site !== 'siege') volley.hide();
  sitePose[site](t);
  if (site === 'yard') applyFaces(t); else for (const f of lists[site]) if (f.head) K.holdHead(f.head);
  for (const o of lists[site]) if (o.isObject3D) o.updateMatrixWorld(true);
}
const directors = { siege: t => sceneAt(t, 'siege'), yard: t => sceneAt(t, 'yard'), sorrel: t => sceneAt(t, 'sorrel') };
sceneAt(0, 'yard');

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const L = (shot, pos, look, fov, rate = .008) => fixed(P(pos[0], pos[1], pos[2]), P(look[0], look[1], look[2]), fov, rate, S[shot]);
const Lh = (shot, pos, who, fov, dy = 0, rate = .004) => pushIn(() => ({ pos: P(pos[0], pos[1], pos[2]), look: (typeof who === 'function' ? who() : headOf(who)).add(V(0, dy, 0)), fov }), { from: S[shot], rate });
const runAt = t => { const p = path.at(clamp(t, path.t0, path.t1 - 1e-3)); return { x: p.x, z: p.z }; };
const tc = travelCam(runAt, { side: -1, dist: 8.6, height: 1.3, ground: F, lookUp: 2.0, ahead: .6, gain: .5, fov: 34, from: S.gallop });
const archerPts = () => archers.map(a => headOf(a));
const CAMS = {
  siege: few(fixed(PS(-28.5, 2.0, 23.0), PS(-15.5, 3.4, 9.0), 50, .004, S.siege), [archers[0], archers[2], archers[4]], { behind: 12, share: .2, soft: .5 }),
  rain: few(fixed(PS(-9.0, WALK - F + 2.5, -5.2), PS(-16.5, WALK - F + .5, -8.2), 50, .003, S.rain), [soldiers[1], soldiers[3]], { behind: 14, share: .3, soft: .4 }),
  gallop: (t, k) => { const p = runAt(t); return Camera.fewSharp(tc(t), [V(p.x, F + 2.6, p.z)], { behind: 8 }); },
  slide: few(L('slide', [10.2, 1.1, -41.0], [15.6, 2.0, -46.3], 40, .004), [milo]),
  off: few(L('off', [11.0, 1.25, -39.8], [10.8, 1.2, -46.2], 40, .003), [() => P(11.0, 1.3, -46.2)], { behind: 9, share: .5, soft: .5 }),
  pleaA: few(Lh('pleaA', [5.9, 1.25, -43.2], milo, 33, .02, .003), [milo]),
  siege2: few(fixed(PS(-3.0, 1.8, 21.0), PS(-15.5, 4.6, 9.0), 55, .004, S.siege2), [archers[1], archers[3]], { behind: 14, share: .3, soft: .4 }),
  pleaB: few(Lh('pleaB', [5.4, 1.2, -43.6], milo, 28, .03, .003), [milo]),
  pleaC: few(Lh('pleaC', [5.7, 1.2, -43.4], milo, 24, .03, .004), [milo]),
  casL: few(Lh('casL', [6.4, 1.7, -41.4], caspian, 24, -.02, .003), [caspian]),
  lift: few(L('lift', [6.9, 1.6, -41.0], [6.9, 1.45, -45.6], 31, .002), [caspian, milo], { behind: 6, share: .3, soft: .4 }),
  horsesF: few(fixed(PS(-4.0, 1.4, -17.8), PS(8, 1.2, -24.2), 38, .004, S.horsesF), [grooms[0], grooms[1], grooms[2]]),
  casF: few(Lh('casF', [10.4, 1.95, -43.6], caspian, 22, .0, .003), [caspian]),
  miloUp: few(Lh('miloUp', [3.0, 1.85, -42.0], milo, 23, .0, .003), [milo]),
  rides: few(Lh('rides', [10.6, 1.9, -43.4], caspian, 22, .04, .002), [caspian]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = ['pleaA', 'pleaB', 'pleaC', 'casL', 'lift', 'casF', 'miloUp', 'rides'].includes(shot.name) ? 2.2 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { siege: archers, rain: soldiers, gallop: [milo], slide: [milo], off: [milo], pleaA: [milo], siege2: archers, pleaB: [milo], pleaC: [milo], casL: [caspian], lift: [caspian, milo], horsesF: grooms, casF: [caspian], miloUp: [milo], rides: [caspian] };
const CLOSE = ['pleaA', 'pleaB', 'pleaC', 'casL', 'lift', 'casF', 'miloUp', 'rides', 'siege'];
// (each face lit from the lens's side: the field's sun from the south leaves those turned east or west dark)
const SW_ = [-.5, .62, .6], SE_ = [.5, .62, .65];
const SUN_OF = { siege: [-.5, .62, .6], rain: SIEGE_SUN, siege2: [.5, .6, .5], horsesF: [-.4, .65, .3], pleaA: SW_, pleaB: SW_, pleaC: SW_, miloUp: SW_, casL: SE_, casF: SE_, rides: SE_, lift: [.0, .62, .8] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_OF[sh.name] ?? sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .9 } })));

// ---- the caption on first sight (rule 16: English and Chinese, top left, one at a time, 2.5 s or more)
const CAPTIONS = [[S.siege + .1, S.siege + 2.7, 'Sorrel\u2019s capital, besieged  \u00b7  633 BC', '宋都商丘被围  \u00b7  公元前六三三年']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = Math.min(1, Math.max(0, Math.min((t - a) / .5, (b - t) / .5))); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ rel: volley.releases, hit: volley.hits, kneel: TK, land: T_LAND });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 423, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, milo, caspian, horse, path, off, CAMS, pc, volley, archers, grooms, gHorses, T_LAND, T_BARR, TB0, TK, stand, dust } });
