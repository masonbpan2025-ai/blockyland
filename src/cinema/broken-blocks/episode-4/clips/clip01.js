import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, BLOCK } from './clip01/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip01/timeline.js';
import { MIX, makeSound } from './clip01/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 1 (P.1-P.2, the cold open at Five-Deer, then the title), the speed process, 2026-12-18. Every moment is its skill's: the farmer's pick-up of the block off the rail is arm-acting's `pickUp` (G6) and his drop into the
// bowl its `give` (G7), the block let go over the bowl's mouth (I-3); Caspian holds the game's bowl out on a hand key (`G.hold`, palm up) and sets it down with `putDown`; his raised fist is G14's guard (the arm key of `punch`'s
// guard, raised, held and trembling); Hugh's grab of his forearm is body-acting's S11 (the hand pinned to the forearm, a `world` key following it); the kneel is the acting kit's kneelBeside; the block taken out of the bowl is
// `pickUp`, raised on a straight arm to the sky (S7: arm and block one line, no elbow kink) under camera-shots' low lens (S4, `lowHero`); handed to Caspian by `give` and `take` (G7); the faces are facial-acting's (faceScript:
// notice, fury, thinking, smile), the lenses camera-shots' (framedShot, pushIn on every hold, fewSharp), the light cinematic-look's natural overcast (N2).
const sets = await makeSets();
const { stage, scene, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const NORTH = 0, SOUTH = PI;
const P = (x, y, z) => V(...at(x, y, z));
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                       // (a figure at yaw 0 faces -z: forward = -(sin yaw, cos yaw))

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [caspian, farmer, hugh] = await Promise.all([K.makeFigure('caspianExile', { name: 'caspian' }), K.makeFigure('farmer', { name: 'farmer' }), K.makeFigure('hugh', { name: 'hugh' })]);
for (const f of [caspian, farmer, hugh]) K.robeWalking(f);
const cast = [caspian, farmer, hugh];
const story = { id: 'broken-blocks-4-clip01', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · The Cold Open', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.LINE_HU + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
// a kneel is a stance (footL / footR / hips): only A.resolve solves it onto the legs and moves the mark by the hips' offset (what the first drafts left out: both men stood, bent at the waist)
const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...q, y: F }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); };
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const forearm = f => { f.updateMatrixWorld(true); return f.foreR.getWorldPosition(V(0, 0, 0)).lerp(f.handR.getWorldPosition(V(0, 0, 0)), .55); };
const CARRY = [.02, -.5, .5];                                              // (armActingMoves.js: where a hand carries a thing)

// ================================================================== the marks (Five-Deer's own coordinates: the fence is the cell z 9..10, its top y F + 1; nobody's body enters that cell)
const CX = 12.1, FX = 12.5, ZC = 10.8, ZF = 8.5, HX = 12.95, HZ = 10.8, HUGH0 = [14.9, 12.9];   // (Caspian kneels .8 m south of the fence cell (his knee is a hand forward of him), the farmer stands .5 north of it, Hugh shoulder to shoulder .85 m east of Caspian)
let BOWL = null, BOWL_REST = null, MEET = null, B0 = null;                 // BOWL: the bowl's centre held out; BOWL_REST: set on the rail; MEET: where the block is handed over; B0: the block on the rail
const foreNow = V(12.4, F + 1.6, 10.1);
const BLOCK_ON_BOWL = b => V(b.x, b.y + .19, b.z);

// ================================================================== the bodies
// kneelBeside leans 17 degrees over and reaches a hand out to someone; here the man kneels upright with his arms at rest (the pose's own arm and trunk keys taken back out)
const UPRIGHT = { lean: -.3, spine: -.1, twist: -.18, tilt: -.06, headPitch: .34, headYaw: -.24, headRoll: -.07, armL: [-.95, .12], elbowL: -.6, armR: [-.55, .2], elbowR: -1.1, wristR: [1.9, 0, 0] };
// (the stance keys footL / footR / hips only become legs through blendPose with the figure: a raw kneelBeside would stand him bent at the waist, as the first drafts did)
const KNEEL_C = A.addPose(A.blendPose(REST, A.posesFor(caspian).kneelBeside, .95, caspian), { ...UPRIGHT, lean: -.24, headPitch: .3 });
const STAND_C = A.addPose(REST, { lean: .08, spine: .05, headPitch: -.06 });
const idleCS = live(32, STAND_C, .05);                                     // (the kneel is a stance: it is posed whole, never through live()'s upper(), which would take its legs out)
const rise = t => smooth(E.LEAP, E.LEAP + .6, t);
// the leaping body pitches 25 degrees forward in the fist (drag, twist, the furious head); seen from the side it reads as a rolled head: a lean back takes it out while the fist is up
const upFix = t => smooth(E.LEAP + .2, E.LEAP + .8, t) * (1 - smooth(E.RELEASE + .3, E.RELEASE + 1.2, t));
function baseC(t) { const k = rise(t); return k <= 0 ? { ...KNEEL_C } : k >= 1 ? idleCS(t) : A.blendPose(KNEEL_C, STAND_C, k, caspian); }
const idleF = live(41, A.addPose(REST, { lean: .1, spine: .06, headPitch: .05 }), .05);
const KNEEL_H = A.addPose(A.posesFor(hugh).kneelBeside, { ...UPRIGHT, lean: -.2, headPitch: .3 });   // (resolved to legs by blendPose in baseH)
const idleH = live(51, REST, .04), kneelK = t => smooth(E.KNEEL_H, E.KNEEL_H + .8, t);
const baseH = t => { const k = kneelK(t); return k <= .002 ? idleH(t) : A.blendPose(REST, KNEEL_H, k * .95, hugh); };

// the standing places are found, not typed: the bowl is held half-way between the two shoulders, the reach of each measured
function fit() {
  actR(caspian, M(CX, ZC, NORTH), .5, baseC(.5)); act(farmer, M(FX, ZF, SOUTH), .5, { ...idleF(.5), y: F });
  for (const f of [caspian, farmer]) f.updateMatrixWorld(true);
  const sC = caspian.armR.getWorldPosition(V(0, 0, 0)), sF = farmer.armR.getWorldPosition(V(0, 0, 0));
  BOWL = V(sC.x + .1, F + 1.17, (sC.z + sF.z) / 2);
  BOWL_REST = P(12.62, F + 1.04, 9.8); B0 = P(12.95, F + 1.0 + BLOCK / 2 + .02, 9.25); MEET = P(12.5, F + 1.2, 10.05);
  const R = armR => G.armDims(armR).R * armR.baseScale;
  console.info('clip01 fit', JSON.stringify({ bowl: BOWL.toArray().map(v => +v.toFixed(2)), reachC: +sC.distanceTo(BOWL).toFixed(2), reachF: +sF.distanceTo(BOWL).toFixed(2), armC: +R(caspian).toFixed(2), armF: +R(farmer).toFixed(2) }));
}
const hand = (f, side, up = 0) => handOf(f, side).add(V(0, up, 0));

// ================================================================== Caspian: kneeling at the fence, the bowl held out in his right hand (G.hold, palm up); it is set on the rail (putDown); he leaps up with his fist raised (G14's guard); Hugh grabs the forearm;
// the fist comes down; he takes the block from Hugh's hand (G7 take) and holds it at the carry
const pc = G.perform(caspian);
const bowlHand = () => BOWL.clone().add(V(0, -.07, 0));
const restHand = () => BOWL_REST.clone().add(V(0, -.07, 0));
G.hold(pc, 0, 'R', { world: bowlHand, hand: { palm: 'up' }, elbow: 'down' });
const put = pc.add(E.PUT, G.putDown(caspian, { side: 'R', at: restHand, from: { world: bowlHand, hand: { palm: 'up' } }, lean: .1 }));
const FIST = [.1, .52, .72], FIST_T = E.LEAP + .1, FIST_HOLD = Math.round((E.RELEASE + .2 - FIST_T) * FPS) - 9;
const fistG = { R: [{ f: 0, rest: true }, { f: 9, arm: FIST, elbow: 'out', ease: 'inout', bow: .04, drag: .5 }, { f: 9 + FIST_HOLD, arm: FIST, elbow: 'out', shake: .004 }, { f: 9 + FIST_HOLD + 14, rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
  body: [{ f: -5, v: {} }, { f: 8, v: { twist: .12, lean: .05 }, ease: 'inout' }, { f: 9 + FIST_HOLD, v: { twist: .12, lean: .05 } }, { f: 9 + FIST_HOLD + 14, v: {}, ease: 'inout' }], marks: { up: 9 }, frames: 9 + FIST_HOLD + 14 };
pc.add(FIST_T, fistG);
const takeC = pc.add(E.GIVE_H, G.take(caspian, { side: 'R', at: () => MEET, off: [-.1, 0, 0], carry: CARRY, look: () => headOf(hugh) }));
function caspianAct(t) {
  const w = M(CX, ZC, NORTH), b0 = baseC(t), base = { ...b0, lean: (b0.lean ?? 0) - .36 * upFix(t), headPitch: (b0.headPitch ?? 0) + .08 * upFix(t) }, q = pc.pose(t, w, { ...base, y: F });
  actR(caspian, { ...w, y: F }, t, q);
}

// ================================================================== the farmer: across the fence, grumpy; picks the block off the rail (G6 pickUp) and gives it to the bowl (G7 give, I-3)
const pf = G.perform(farmer);
const pickF = pf.add(E.PICK, G.pickUp(farmer, { side: 'L', at: () => B0, carry: CARRY, lean: .1 }));
const giveF = pf.add(E.GIVE, G.give(farmer, { side: 'L', to: () => BOWL.clone().add(V(0, .42, 0)), from: { arm: CARRY }, lean: .08, look: () => BOWL ?? V(0, 0, 0) }));
// ... then, as Caspian rises at him, he steps back and walks off home to the north-east, out of every lens (walked: cineGait's route, the robe's walk)
const FLEE = E.LEAP + .7, FLEE_END = FLEE + 12, HOME = [20, -6];
let fRoute = null;
function farmerAct(t) {
  if (!fRoute) fRoute = route([[0, ...W2(FX, ZF), { yaw: SOUTH }], ...timed(FLEE, FLEE_END, [W2(FX, ZF), W2(...HOME)], { yaw: yawToward(HOME[0] - FX, HOME[1] - ZF) })], { leg: farmer });
  const w = t < FLEE ? { ...M(FX, ZF, SOUTH), phase: 0, stride: 0 } : fRoute(Math.min(t, FLEE_END)), q = pf.pose(t, { ...w, y: F }, { ...idleF(t), y: F });
  act(farmer, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}

// ================================================================== Hugh: behind on the road, steps in, grabs the forearm (BODY S11), kneels, takes the block out of the bowl (pickUp), raises it on a straight arm (S7), hands it to Caspian (give)
const ph = G.perform(hugh), Y0 = .35, Y1 = .45;                            // (Hugh kneels facing north-north-west, his right (the raising) arm to the east: the lens on the field side, east of the farmer's empty place, sees his face, the arm and the block against the sky: CAMERA S4 / BODY S7)
let hRoute = null;
const SKY = [.03, .985, .02];                                             // (the straight arm up, in the figure's own upright frame: the kneeling trunk's lean does not tip it, BODY S7)
const grabG = { L: [{ f: 0, rest: true }, { f: 10, world: () => foreNow, ease: 'inout', bow: .06, drag: .6 }, { f: 10 + Math.round((E.RELEASE - E.GRAB) * FPS) - 10, world: () => foreNow, drag: 0 }, { f: 22 + Math.round((E.RELEASE - E.GRAB) * FPS) - 10, rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
  body: [{ f: -5, v: {} }, { f: 9, v: { lean: .06, twist: -.08 }, ease: 'inout' }, { f: 10 + Math.round((E.RELEASE - E.GRAB) * FPS) - 10, v: { lean: .06, twist: -.08 } }, { f: 22 + Math.round((E.RELEASE - E.GRAB) * FPS) - 10, v: {}, ease: 'inout' }], marks: { on: 10 }, frames: 22 + Math.round((E.RELEASE - E.GRAB) * FPS) - 10 };
ph.add(E.GRAB, grabG);
const blockRest = () => BLOCK_ON_BOWL(BOWL_REST);
const takeH = ph.add(E.TAKE, G.pickUp(hugh, { side: 'R', at: blockRest, carry: CARRY, lean: .08 }));
const HS = Math.floor((E.GIVE_H - takeH.carried) * FPS) - 17;
const raise = ph.add(takeH.carried, { R: [{ f: 0, arm: CARRY, elbow: 'down' }, { f: 15, body: SKY, elbow: 'out', ease: 'inout', bow: 0, drag: 0 }, { f: 15 + HS, body: SKY, elbow: 'out', live: .002 }],
  body: [{ f: -4, v: {} }, { f: 14, v: { lean: -.04, headPitch: .14 }, ease: 'inout' }, { f: 15 + HS, v: { lean: -.04, headPitch: .14 } }], marks: { top: 15 }, frames: 15 + HS });
const giveH = ph.add(E.GIVE_H, G.give(hugh, { side: 'R', to: () => MEET.clone().add(V(.08, 0, 0)), from: { body: SKY, elbow: 'out' }, lean: .06, look: () => headOf(caspian) }));
function hughAct(t) {
  if (!hRoute) hRoute = route([[0, ...W2(...HUGH0), { yaw: Y0 }], ...timed(E.WALK, E.ARRIVE, [W2(...HUGH0), W2(HX, HZ)], { yaw: Y1 })], { leg: hugh });
  const w = t < E.ARRIVE ? hRoute(t) : { ...M(HX, HZ, Y1) }, q = ph.pose(t, { ...w, y: F }, { ...baseH(t), y: F });
  actR(hugh, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}

// ================================================================== the props: the bowl (the game's bowl, flat on his palm, then on the rail) and the dirt block (on the rail, in the farmer's hand, falling, in the bowl, in Hugh's hand, in Caspian's)
const PICK_GRAB = pickF.grab, DOWN = put.down, TAKEN_H = giveH.taken, TOOK = takeH.grab;
function props(t) {
  const bowlAt = t < DOWN ? hand(caspian, 'R', .07) : BOWL_REST;
  sets.bowl.position.copy(bowlAt); sets.bowl.rotation.y = NORTH;
  const b = sets.block, inBowl = BLOCK_ON_BOWL(bowlAt);
  let p;
  if (t < PICK_GRAB) p = B0;
  else if (t < E.DROP) p = handOf(farmer, 'L');
  else if (t < E.SQUELCH) p = handOf(farmer, 'L').lerp(inBowl, smooth(E.DROP, E.SQUELCH, t));
  else if (t < TOOK) p = inBowl;
  else if (t < TAKEN_H) p = handOf(hugh, 'R');
  else p = handOf(caspian, 'R');
  b.position.copy(p); b.rotation.y = t < PICK_GRAB ? .15 : 0;
}
function pose(name, t) {
  if (!BOWL) fit();
  sets.rainUpdate(t); farmerAct(t); caspianAct(t); foreNow.copy(forearm(caspian)); hughAct(t); props(t);
}

// ================================================================== faces (facial-acting: notice, fury, thinking, smile; the speakers' lines, the others' own beats)
const actors = { caspian, farmer, hugh };
const farmerSpot = () => P(12.5, F + 1.55, 8.6);                            // (where the farmer stood: Caspian's fury keeps looking there, so his face stays toward the field lenses after the farmer walks off)
const farmerHead = () => headOf(farmer).add(V(0, -.05, 0)), hughHead = () => headOf(hugh), caspHead = () => headOf(caspian), blockNow = () => sets.block.position.clone();
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'neutral', farmer: 'neutral', hugh: 'neutral' },
  beats: [
    { who: 'caspian', t: .2, emotion: 'pain', amount: .35, look: () => BOWL ?? V(0, 0, 0) },
    { who: 'caspian', t: E.SNORT + .3, emotion: 'pain', amount: .5, look: farmerHead },
    { who: 'caspian', t: E.SQUELCH + .1, emotion: 'notice', amount: .75, look: blockNow },
    { who: 'caspian', t: E.SQUELCH + 1.6, emotion: 'alarm', amount: .5, look: blockNow },
    { who: 'caspian', t: E.FURY, emotion: 'fury', amount: .55, look: farmerHead },
    { who: 'caspian', t: E.LEAP, emotion: 'fury', amount: .85, look: farmerSpot },
    { who: 'caspian', t: E.GRAB + .5, emotion: 'fury', amount: .85, look: farmerSpot },
    { who: 'caspian', t: E.RELEASE + .2, emotion: 'notice', amount: .45, look: hughHead },
    { who: 'caspian', t: E.GIVE_H + .3, emotion: 'notice', amount: .5, look: blockNow },
    { who: 'caspian', t: E.THINK, emotion: 'thinking', amount: .8, look: blockNow },
    { who: 'caspian', t: E.THINK + 1.8, emotion: 'thinking', amount: 1, look: blockNow },
    { who: 'farmer', t: .1, emotion: 'contempt', amount: .5, look: () => BOWL ?? V(0, 0, 0) },
    { who: 'farmer', t: E.PICK, emotion: 'contempt', amount: .7, look: () => B0 ?? V(0, 0, 0) },
    { who: 'farmer', t: E.SQUELCH + .2, emotion: 'contempt', amount: .85, look: blockNow },
    { who: 'farmer', t: E.LEAP + .4, emotion: 'alarm', amount: .35, look: caspHead },
    { who: 'hugh', t: .2, emotion: 'calm', amount: .6, look: caspHead },
    { who: 'hugh', t: E.WALK, emotion: 'alarm', amount: .35, look: caspHead },
    { who: 'hugh', t: E.GRAB + .3, emotion: 'resolve', amount: .5, look: caspHead },
    { who: 'hugh', t: E.KNEEL_H + .3, emotion: 'smile', amount: .7, look: blockNow },
    { who: 'hugh', t: E.GIVE_H, emotion: 'smile', amount: .6, look: caspHead },
  ],
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[1], emotion: 'smile', amount: 1, after: 'smile' }] });
const ROLL_MAX = 10 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t) { for (const n of Object.keys(actors)) actors[n].updateMatrixWorld(true); face.apply(t, Object.keys(actors), { headShare: .22 }); for (const n of Object.keys(actors)) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene
const directors = { fivedeer: t => { pose('x', t); applyFaces(t); } };

// ================================================================== the lenses: the camera skill's own calls (framedShot with a shotKind, pushIn on every hold, fewSharp on the lit group)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose('x', t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from, rate = .06, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip01 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from, rate, arc });
});
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const ALL = [caspian, farmer, hugh];
const follow = (f, off, lookOff, fov, rate, from) => pushIn(() => ({ pos: headOf(f).add(off), look: headOf(f).add(lookOff), fov }), { from, rate });      // (a lens that stays where it is built round a head: no side to get wrong)
const track = (pos, f, lookOff, fov, rate, from) => pushIn(() => ({ pos, look: headOf(f).add(lookOff), fov }), { from, rate });
// (the fence is the line z 9.5; Caspian faces north, the farmer south, Hugh kneels facing north-north-west: the field side's lenses see Caspian's and Hugh's faces and the farmer's back, the road side's the farmer's front)
const CAMS = {
  // wide: from the west along the road, low: the exile kneeling at the fence, the farmer across it, the plot and the rain beyond, Hugh waiting behind on the road (a push, CAMERA S2-style)
  wide: few(fixed(P(7.4, F + 1.9, 13.4), P(12.6, F + 1.2, 9.5), 40, .012, S.wide), ALL),
  // pick: from the road side and above the kneeling man's head: the farmer's front, his hand on the block on the rail, the bowl below
  pick: few(fixed(P(16.8, F + 1.5, 9.3), P(12.5, F + 1.3, 9.2), 34, .012, S.pick), [farmer, caspian]),
  // drop: along the fence from the east: the farmer's hand, the bowl and the exile face to face, the block let go between them
  drop: few(fixed(P(14.9, F + 1.3, 9.9), P(12.3, F + 1.25, 9.55), 28, .012, S.drop), [caspian, farmer]),
  // eyes: his face, three-quarters from the field side, the eyes on the block, then the fury (CAMERA S22's slow face)
  eyes: few(follow(caspian, V(-1.6, .05, -2.0), V(0, -.1, 0), 30, .05, S.eyes), [caspian]),
  // leap: from the field side, a little low: he rises toward the lens with his fist up
  leap: few(fixed(P(9.6, F + 1.6, 4.2), P(12.2, F + 1.6, 10.6), 24, .02, S.leap), [caspian]),
  // grab: from the field side, two men at the fence: the fist, Hugh's hand on the forearm
  grab: few(fixed(P(9.6, F + 1.6, 4.2), P(12.6, F + 1.55, 10.7), 26, .012, S.grab), [caspian, hugh]),
  // kneel: low and close from the field side's east, Hugh going down on his knee and taking the block out of the bowl on the rail
  kneel: few(fixed(P(14.2, F + 1.3, 7.3), P(12.8, F + 1.15, 10.7), 34, .012, S.kneel), [hugh]),
  // hero (CAMERA S4's low lens, BODY S7): the block held up to the sky on a straight arm, the lens low, looking up
  hero: few(fixed(P(12.7, F + 1.05, 6.9), P(12.95, F + 2.0, 10.8), 42, .008, S.hero), [hugh]),
  // hugh: his grin, the block at the top of the picture
  hugh: few(fixed(P(12.3, F + 1.45, 7.7), P(12.95, F + 1.95, 10.8), 28, .02, S.hugh), [hugh]),
  // give: the two together, the block coming down into Caspian's hand
  give: few(fixed(P(14.4, F + 1.5, 7.2), P(12.5, F + 1.45, 10.6), 34, .012, S.give), [hugh, caspian]),
  // think: his face over the block, slowly closer (CAMERA S22)
  think: few(follow(caspian, V(-1.6, 0, -2.0), V(0, -.3, 0), 34, .04, S.think), [caspian]),
};
CAMS.title = CAMS.think;
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural, overcast (N2), each shot naming its subject; the rain falls in every picture
const SUBJ = { wide: ALL, pick: [farmer, caspian], drop: [caspian, farmer], eyes: [caspian], leap: [caspian], grab: [caspian, hugh], kneel: [hugh], hero: [hugh], hugh: [hugh], give: [caspian, hugh], think: [caspian], title: [caspian] };
const CLOSE = ['eyes', 'leap', 'hugh', 'think', 'kneel', 'hero'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'overcast', subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } })));

// ---- the captions on first sight (rule 16: the place, Caspian, Hugh; English and Chinese) and the title card over black (a hard cut: no fade at the seam; the card itself fades in .7 s)
const CAPTIONS = [[.4, 3.4, 'Five-Deer Field, Westmarch  ·  644 BC', '卫国，五鹿  ·  公元前六四四年'], [3.6, 7.0, 'Caspian  ·  exiled prince of Jin', '重耳  ·  流亡的晋国公子'], [S.kneel + .15, E.LINE_HU - .1, 'Hugh  ·  Caspian\u2019s uncle', '狐偃  ·  重耳之舅']];
function overlay(ink, t) {
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .5, (b - t) / .5)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124);   // (top left, as clip 2: never on the subtitle rows; the lead, 2026-12-19) ink.restore();
  }
  if (t < S.title - 1e-6) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - E.TITLE) / .7, (END - t) / .4)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(32); ink.fillText('Episode 4 · The Exiled Hegemon', 640, 352);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第四集 · 流亡霸主', 640, 420);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 482); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 516);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 401, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { baseC, baseH, pose, applyFaces, handOf, headOf, fitNow: () => { if (!BOWL) fit(); }, marks: () => ({ bowl: BOWL, rest: BOWL_REST, b0: B0, meet: MEET, grabF: PICK_GRAB, drop: E.DROP, down: DOWN, took: TOOK, taken: TAKEN_H }), F, stage, sets, caspian, farmer, hugh, pc, pf, ph, LENSES, BOWL: () => BOWL, MEET: () => MEET, put, takeC, takeH, raise, giveH } });
