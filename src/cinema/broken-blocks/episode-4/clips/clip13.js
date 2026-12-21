import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { wristFists } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { openBook, placeBook } from './redwater/props.js';
import { makeSets } from './clip13/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip13/timeline.js';
import { MIX, makeSound } from './clip13/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 13 (II.2e, Sorin's gift of horses, Sorrel's yard, 637 BC), the speed process, 2026-12-19. Every moment is its skill's: Sorin warm in his chair with his bound leg up on its block and the book open on his knee is facial-acting's S6 (a ruler, warm, and a wary worn guest before him);
// his left hand closes the book and taps it (an arm move the story names: "closes it with a tap"), his right arm points to the side lane on "Take them" (ARM G3, G.point); the grooms lead the twenty horses in three abreast, rank after rank (HORSE S3, cineRide's paths and gaits;
// twelve show in four ranks, the rest are in the lane); Caspian walks to the first horse and mounts it as the horse-riding test's `on` and `onSeat` do (R.getOn, the horse small enough to be climbed from the ground); his answer, moved, from the saddle is FACE S3c, and Sorin's small proud smile
// answers it. The grooms, the horses and every arm the story does not name are at rest (the grooms' hands hang; a lead rope runs from each hand to its horse's bit). Every head is levelled by holdHead. Hand-made (INVENTIONS I-37, I-38): the cloth band on Sorin's bound thigh and
// the lead ropes; the open book of clip 6 (I-2) is his.
const sets = await makeSets();
const { stage, at, F, FD, W2 } = sets;
const { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const lerp = (a, b, k) => a + (b - a) * k;
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                 // (yaw 0 faces -z; the east is -PI/2, the west +PI/2)
const WEST = PI / 2, F30 = 1 / 30;

// ================================================================== the cast (cast.html's figures, made by the same calls) and the horses
const NR = 4, NC = 3, NG = NR * NC;
const [sorin, caspian, ...grooms] = await Promise.all([['sorinDuke', 'sorin'], ['caspianExile', 'caspian'], ...Array.from({ length: NG }, (_, i) => ['sorrelSoldier0', 'groom' + i])].map(([id, name]) => K.makeFigure(id, { name })));
for (const f of [sorin, caspian, ...grooms]) { K.robeWalking(f); wristFists(f); }
for (const g of grooms) for (const p of Object.values(g.props ?? {})) if (p?.visible !== undefined) p.visible = false;   // (the soldiers' arms are put away: they lead horses)
if (sorin.props?.book) sorin.props.book.visible = false;                         // (the open book of the film is his)
const cast = [sorin, caspian, ...grooms];
// the horses: one size for all, the biggest that a man of Caspian's legs can climb onto from the ground (cineRide.mountPlan)
const SIZES = [1.68, 1.6, 1.52, 1.44, 1.36, 1.28, 1.2, 1.1], COATS = ['creamy', 'brown', 'chestnut'];
let HSIZE = null, FIRST = null;
for (const size of SIZES) { const h = R.createRideHorse({ name: 'h0', coat: 'creamy', size }); try { R.seatPlan(h.size, caspian, { pad: h.pad }); R.mountPlan(h, caspian); HSIZE = size; FIRST = h; break; } catch (e) { /* too tall to climb from the ground */ } }
if (!HSIZE) throw new Error('clip13: no horse size that Caspian can climb onto');
console.info('clip13 horse size', HSIZE);
const horses = Array.from({ length: NG }, (_, i) => (i === 0 ? FIRST : R.createRideHorse({ name: 'h' + i, coat: COATS[i % 3], size: HSIZE })));
for (const h of horses) { h.visible = true; scene.add(h); }
horses[0].userData.coat = 'creamy';

const story = { id: 'broken-blocks-4-clip13', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The gift of horses', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.moved + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (Sorrel's own coordinates: the yard x -14..10, z -31..-11; the wall z -10..-8 behind Sorin; the dais x -13..-9, z -13..-11, top 1 m up; the chair's block x -11, z -11; the leg's block z -12; the lane x 11..47, z -27..-21)
const SEAT = FD + .62, SX = -10.5, SZ = -10.72;                                  // his hips on the chair's lower step (0.5 over the dais), his back to the riser
const RZ = [-26.0, -23.8, -21.6];                                                // the three horses' lines: north, middle, south (the south one's near side is the yard's, Caspian's)
const XE = [-3.0, 3.0, 9.0, 15.0], V_G = 1.8;                                    // where each rank's grooms halt; their pace in the lane
const C0 = [-7.8, -14.0];                                                        // where Caspian stands to hear it
const DG = (horses[0].measure?.length ?? 3.2) / 2 + 1.15;                        // a groom's middle west of his horse's middle: its nose and a metre and a half
const YAW_SORIN = yawToward(SX - C0[0], SZ - C0[1]);
const LANEPT = P(28, FD + 1.2, -22);
const ARMS = { armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };   // (the arms hang as the arm-acting test's people's do)

// ================================================================== Sorin: seated, the bound leg out on its block, the book on his knee
const idleS = live(131, A.addPose(REST, { lean: .02, headPitch: .03 }), .035), idleC = live(132, A.addPose(REST, { lean: .02, headPitch: .03 }), .04);
const sorinW = () => ({ x: W2(SX, SZ)[0], z: W2(SX, SZ)[1], yaw: 0, y: FD });
const sorinKeys = t => ({ ...idleS(t), ...ARMS, sit: true, seat: SEAT, kneeR: .06, y: FD, look: lookS(t), lookAmt: .55 });   // (his right leg straight out along the block: the thigh level, the knee unbent)
const lookS = t => (t < S.lane ? headOf(caspian) : t < S.on ? P(10, FD + 1.3, -23.8) : headOf(caspian));
const band = new T.Mesh(new T.BoxGeometry(.27, .11, .27), new T.MeshStandardMaterial({ color: 0xe6d6b0, roughness: .95 }));   // (INVENTIONS I-37: the cloth round his bound right thigh)
band.position.set(0, -.19, 0); sorin.legR.add(band);
act(sorin, sorinW(), E.CLOSE, sorinKeys(E.CLOSE)); sorin.updateMatrixWorld(true);
const BOOKP = () => { sorin.updateMatrixWorld(true); return sorin.legL.getWorldPosition(V(0, 0, 0)).add(V(.07, .14, -.2)); };
const BP = BOOKP(), TOP_OPEN = BP.clone().add(V(0, .04, 0)), TOP_SHUT = BP.clone().add(V(0, .06, 0)), TAP = V(0, .045, 0);
const BOOK = openBook(scene, { at: ['200', '201'] }); BOOK.visible = true; BOOK.scale.setScalar(1.3); BOOK.userData.open(1);
const PS = G.perform(sorin);
// the left hand: down to the page, the book shut under it, two taps, back to rest (ARM: the story's "closes it with a tap")
const closeG = { L: [{ f: 0, rest: true }, { f: 8, world: TOP_OPEN, ease: 'inout', bow: .1, hand: { palm: 'down' }, drag: .4 }, { f: 12, world: TOP_SHUT, ease: 'land', hand: { palm: 'down' }, drag: 0 }, { f: 16, world: TOP_SHUT.clone().add(TAP), ease: 'out', hand: { palm: 'down' }, drag: 0 },
  { f: 20, world: TOP_SHUT, ease: 'land', hand: { palm: 'down' }, drag: 0 }, { f: 24, world: TOP_SHUT.clone().add(TAP), ease: 'out', hand: { palm: 'down' }, drag: 0 }, { f: 28, world: TOP_SHUT, ease: 'land', hand: { palm: 'down' }, drag: 0 },
  { f: 38, rest: true, ease: 'inout', bow: [.06, .06, .18], poleLead: 2 }],
  body: [{ f: -4, v: {} }, { f: 7, v: { lean: .04, look: () => TOP_OPEN, lookAmt: .85 }, ease: 'inout' }, { f: 30, v: { lean: .04, look: () => TOP_OPEN, lookAmt: .85 } }, { f: 42, v: {}, ease: 'inout' }], marks: { touch: 8, shut: 12, tap2: 20, end: 38 }, frames: 42 };
const mClose = PS.add(E.CLOSE, closeG);
const mPoint = PS.add(E.POINT, G.point(sorin, { side: 'R', at: LANEPT, hold: 20, turn: .08, lean: .03 }));
if (Math.abs(mPoint.out - 7.3) > .08) console.warn(`clip13: his arm is straight at ${mPoint.out.toFixed(2)} s, planned 7.30`);
function sorinAct(t) { const w = sorinW(); act(sorin, w, t, PS.pose(t, w, sorinKeys(t))); sorin.updateMatrixWorld(true); }
function bookAt(t) {
  const k = 1 - smooth(mClose.touch + F30, mClose.touch + 7 * F30, t);
  BOOK.userData.open(k); placeBook(BOOK, BOOKP(), 0, .1);
}

// ================================================================== the horses and their grooms (HORSE S3: three abreast, rank after rank, led in from the side lane at a walk)
const groomRoutes = grooms.map((g, i) => { const k = Math.floor(i / NC), c = i % NC, xe = XE[k];
  return route([[0, ...W2(xe + V_G * E.T_STOP, RZ[c]), { yaw: WEST }], [E.T_STOP, ...W2(xe, RZ[c]), { yaw: WEST }]], { leg: g }); });
const groundAt = () => F;
const paths = horses.map((h, i) => {
  const keys = []; for (let t = 0; t < E.T_STOP - .05; t += .1) { const w = groomRoutes[i](t); keys.push([+t.toFixed(2), w.x + DG, w.z]); }
  const w = groomRoutes[i](E.T_STOP); keys.push([E.T_STOP, w.x + DG, w.z, { stop: true }], [END + 1, w.x + DG, w.z]);
  return R.ridePath(keys, { groundAt, horse: h, yaw0: R.headingOf(-1, 0), phase: .17 * i });
});
const idleG = grooms.map((g, i) => live(200 + i, REST, .03));
function groomsAct(t) { for (let i = 0; i < NG; i++) { const w = groomRoutes[i](Math.max(t, 0)); act(grooms[i], { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, { ...idleG[i](t), y: F }); } }
// the lead ropes: from each groom's hand to the horse's bit, a short rope sagging between them
const ROPE = horses.map(() => [0, 1].map(() => { const m = new T.Mesh(new T.BoxGeometry(.018, .018, 1), new T.MeshLambertMaterial({ color: 0x3a2416 })); m.visible = false; scene.add(m); return m; }));
const seg = (m, a, b) => { m.visible = true; m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, 1, Math.max(.05, a.distanceTo(b))); m.lookAt(b); };
function ropes() {
  for (let i = 0; i < NG; i++) {
    horses[i].updateMatrixWorld(true); grooms[i].updateMatrixWorld(true);
    const hand = grooms[i].handR.getWorldPosition(V(0, 0, 0)), bits = [0, 1].map(j => (horses[i].bitWorld ? horses[i].bitWorld(j) : horses[i].bits?.[j]?.getWorldPosition(V(0, 0, 0)) ?? horses[i].getWorldPosition(V(0, 1, 0)))), bit = bits[0].distanceTo(hand) < bits[1].distanceTo(hand) ? bits[0] : bits[1];
    const mid = bit.clone().lerp(hand, .5); mid.y -= .08 * Math.min(1, bit.distanceTo(hand)); seg(ROPE[i][0], bit, mid); seg(ROPE[i][1], mid, hand);
  }
}

// ================================================================== Caspian: standing to hear it, the walk to the first horse's near side, the climb (R.getOn), the saddle
const H0 = horses[0], PATH0 = paths[0], MOUNT = E.MOUNT;   // (the first rank's south horse: the near side is the yard's)
const SOUTH0 = NC - 1;                                       // (index 2: rank 0, south)
const hS = horses[SOUTH0], pS = paths[SOUTH0];
const ON = R.getOn(hS, caspian, pS, { at: MOUNT, groundAt });
const SPOT = (() => { const p = typeof ON.spot === 'function' ? ON.spot(MOUNT) : ON.spot; return [p.x ?? p[0], p.z ?? p[1]]; })();
console.info('clip13 mount', JSON.stringify({ spot: SPOT.map(v => +v.toFixed(2)), yaw: +ON.yaw.toFixed(2), seated: +ON.seated.toFixed(2), plan: Object.fromEntries(Object.entries(ON.plan ?? {}).map(([k, v]) => [k, +(+v).toFixed(2)])) }));
const [c0x, c0z] = W2(...C0), WALK0 = E.POINT + .9, dir = V(SPOT[0] - c0x, 0, SPOT[1] - c0z).normalize(), yawWalk = yawToward(dir.x, dir.z);
const walkR = route([[WALK0, c0x, c0z, { yaw: YAW_SORIN }], [WALK0 + 1.1, c0x + dir.x * .9, c0z + dir.z * .9, { yaw: yawWalk }], [MOUNT - .4, SPOT[0], SPOT[1], { yaw: ON.yaw }], [MOUNT, SPOT[0], SPOT[1], { yaw: ON.yaw }]], { leg: caspian });
let tNow = 0;
const mount = R.createMount(hS, caspian, q => { const { x, z, yaw, ...rest } = q; act(caspian, { x, z, yaw }, tNow, rest); });
function caspianAct(t) {
  tNow = t; const look = t < E.POINT ? headOf(sorin) : t < MOUNT ? P(8, F + 1.2, -24) : t < E.CA - .6 ? headOf(hS) : headOf(sorin);
  if (t < WALK0) { act(caspian, { x: c0x, z: c0z, yaw: YAW_SORIN, y: F }, t, { ...idleC(t), y: F, look, lookAmt: .5 }); return; }
  if (t < MOUNT) { const w = walkR(t); act(caspian, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, { ...idleC(t), y: F, look, lookAmt: .4 }); return; }
  if (t < ON.seated) { const q = ON(t); hS.pose(ON.horse(pS.at(t), t)); act(caspian, { x: q.x, z: q.z, yaw: q.yaw }, t, q); ON.finish(q); return; }
  mount.ride(pS.at(t), { path: pS, hands: 'reins', extra: { look: headOf(sorin), lookAmt: .45 } });
}
function horsesAct(t) { for (let i = 0; i < NG; i++) if (i !== SOUTH0 || t < MOUNT) horses[i].pose(paths[i].at(t)); }
function world(t) {
  groomsAct(t); horsesAct(t); caspianAct(t); sorinAct(t); bookAt(t);
  for (const f of cast) if (f.visible) f.updateMatrixWorld(true);
  ropes();
}

// ================================================================== faces (S6: the warm ruler; S3c: Caspian moved, Sorin's small proud smile answering): the director's own expression pass draws them (keys of its vocabulary, blended),
// lip-sync and blinks are its own. The heads look by `look`.
const EX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const keyed = list => t => { let a = list[0][1]; for (const [t0, e, ramp] of list) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const k in e) o[k] = a[k] + (e[k] - a[k]) * u; return o; } a = e; } return a; };
const sorinFace = keyed([[0, EX({ smile: .55, happy: .35, browY: -.1, eyeOpen: .92 }), .1], [E.POINT, EX({ smile: .8, happy: .55, browY: -.2 }), .4], [E.LINE_END, EX({ smile: .5, happy: .3, browY: -.05, eyeOpen: .95 }), .8], [E.SMILE, EX({ smile: .95, happy: .7, browY: -.15, eyeOpen: .85 }), .6]]);
const caspianFace = keyed([[0, EX({ browY: .12, eyeOpen: .82 }), .1], [E.POINT + .35, EX({ eyeOpen: 1.2, browY: -.45, smile: .15 }), .25], [WALK0, EX({ eyeOpen: .95, browY: -.1, smile: .25, happy: .15 }), .6], [MOUNT, EX({ smile: .2, happy: .1, browY: .1, eyeOpen: .9 }), .4],
  [E.CA - .1, EX({ eyeOpen: 1.0, browTilt: -.6, browY: -.35, smile: .3, happy: .2, tears: .4 }), .6], [E.CA + 4.6, EX({ eyeOpen: .95, browTilt: -.7, browY: -.35, smile: .35, happy: .25, tears: .5 }), .8]]);

// ================================================================== the scene and the lenses
const sceneAt = t => { world(t); sorin.userData.faceOverride = sorinFace(t); caspian.userData.faceOverride = caspianFace(t); for (const f of [sorin, caspian]) if (f.visible) K.holdHead(f.head); };
const directors = { yard: t => sceneAt(t) };
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const spot = V(SPOT[0], F, SPOT[1]), fwdW = V(-1, 0, 0), nearW = V(0, 0, 1);       // (the first horse faces west; its near side is south)
const HRIDE = () => headOf(caspian);
const CAMS = {
  meet: few(fixed(P(-1.5, F + 1.6, -12.7), P(-9.2, FD + .95, -12.7), 38, .006, 0), [sorin, caspian]),                                              // FACE S6: a profile two-shot from the east: Sorin in his chair, the leg on its block, the book; Caspian before him
  sorin: few(fixed(P(-8.0, FD + 1.3, -14.4), P(-10.2, FD + .98, -10.9), 33, .006, S.sorin), [sorin]),                                              // closer: his warm face reading the rule, the book open on his knee in the same frame
  book: few(fixed(P(-12.0, FD + 1.5, -13.6), P(-10.5, FD + .78, -11.3), 30, .006, S.book), [() => BP, sorin]),                                          // the close on the book: his left hand shuts it and taps it twice (from the north-west, lit), the right arm going out to the lane away from the lens
  lane: few(fixed(P(-8.5, F + 1.55, -23.8), P(12, F + 1.35, -23.8), 34, .004, S.lane), [grooms[0], grooms[1], grooms[2]]),                           // HORSE S3: the ranks coming in head-on
  ranks: few(fixed(P(-12.5, F + 5.5, -29.5), P(6, F + .6, -23.5), 52, .004, S.ranks), [caspian]),                                                   // the wide of the yard: the ranks fill it
  on: few(t => { const k = clamp((t - S.on) / 3); return { pos: spot.clone().addScaledVector(fwdW, 2.4 - .6).addScaledVector(nearW, 5.2 - .25 * k).setY(F + 1.0), look: spot.clone().addScaledVector(fwdW, -.6).addScaledVector(nearW, -.3).setY(F + 1.0), fov: 40 }; }, [caspian]),   // HORSE S1 `on`: the test's lens, a three-quarter medium from the near side
  onSeat: few(t => { const k = clamp((t - S.onSeat) / 1.6), s = hS.seatWorld(); return { pos: s.clone().addScaledVector(nearW, 4.6 - .4 * k).addScaledVector(fwdW, -1.2).add(V(0, .15, 0)), look: s.clone().add(V(0, .55, 0)), fov: 40 }; }, [caspian]),   // `onSeat`: the near side, clear of the ranks, Caspian in the saddle, head and all
  moved: few(t => { const h = HRIDE(); return { pos: h.clone().add(V(-2.4, -.35, 2.6)), look: h.clone().add(V(0, -.05, 0)), fov: 30 - 2 * clamp((t - S.moved) / 5.4) }; }, [caspian]),   // FACE S3c: his moved face in the saddle, the head whole
  smile: few(fixed(P(-9.3, FD + 1.5, -14.6), P(-10.5, FD + 1.35, -10.7), 22, .008, S.smile), [sorin]),                                              // Sorin's small proud smile
  end: few(fixed(P(-13.0, F + 4.0, -17.5), P(4, F + 1.2, -23.5), 48, .004, S.end), [caspian]),                                                         // the gift: the horses standing in their ranks, the yard before them
};
const CLOSE = ['meet', 'sorin', 'book', 'moved', 'smile', 'onSeat'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = CLOSE.includes(shot.name) ? 4 : 0; return c; } }));

// ---- the light: cinematic-look's natural by day, the sun high from the north-east on the faces
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { meet: [sorin, caspian], sorin: [sorin], book: [sorin], lane: grooms.slice(0, 3), ranks: [], on: [caspian], onSeat: [caspian], moved: [caspian], smile: [sorin], end: [] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));

// ---- the caption on first sight (rule 16: the place; Sorin gets none; top left, text with a shadow, the episode's style as clip07.js)
const CAPTIONS = [[E.CAP1, E.CAP1 + 2.6, 'Sorrel  \u00b7  637 BC', '宋国  \u00b7  公元前六三七年']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.9)'; ink.shadowBlur = 9;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 413, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => sets.light(), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, FD, stage, sets, sorin, caspian, grooms, horses, BOOK, ON, SPOT, marks: { mClose, mPoint }, CAMS } });
