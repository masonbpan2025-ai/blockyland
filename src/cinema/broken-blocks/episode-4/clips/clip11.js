import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SF from '../../../cineSwordFight.js';
import * as MM from '../../../cineMelee.js';
import { wristFists } from '../../../ironFigure.js';
import * as C from '../../../brokenCastGemini4.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip11/sets.js';
import { makeHorses } from './clip11/horses.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip11/timeline.js';
import { MIX, makeSound } from './clip11/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 11 (II.2c, the road, the rude awakening, 644-639 BC), the speed process, 2026-12-19. Every moment is its skill's: the waking is facial-acting's S1 (one face: the lids, the eyes finding the road, the horror; a close lens from above, he lies on the
// game's hay), the stumble and the stoop for the sword are body-acting's (a hungover sway on the walk; arm-acting's G6 pickUp for the sword, the only arm move: the story names it), the swing is body-acting's S12 cut at Hugh's head as clip 8's fourth
// cut was (the engine's `void` take, the blade a hand's breadth off) and Hugh's lean away is S14's (clip 8's leanBack, his own over the engine's pose), then his duck round the horse (a crouched walk, the dodge starting on the strike's first frame,
// R7); Hugh's line is facial-acting's S3 over Caspian's shoulder. The light is cinematic-look's natural by day (L1), a low warm sun. Heads are levelled by common.js holdHead after the faces (not on the lying body). Caspian's sword is the cast
// sword prop (clip 8's way: C.sword in the hand, shown from the moment the hand closes on it).
const sets = await makeSets();
const { stage, scene, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                         // (yaw 0 faces -z; east is -PI/2, west +PI/2)
const [OX, OZ] = W2(0, 0), inv = (wx, wz) => [wx - OX, wz - OZ];
const EAST = -PI / 2, GY = F;

// ================================================================== the cast
const [caspian, hugh] = await Promise.all([K.makeFigure('caspianExile', { name: 'caspian' }), K.makeFigure('hugh', { name: 'hugh' })]);
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const arm = g => { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); };
const dull = w => w.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.emissive) m.emissiveIntensity *= .2; });   // (steel without a white bloom)
for (const f of [caspian, hugh]) { const o = f.props.sword; if (o) o.parent?.remove(o); }   // (the cast's own sword in the fist stood upright in the wake: only the clip's sword, on the hay, is seen)
caspian.props.sword = C.sword(caspian.handR); caspian.props.sword.rotation.x = -PI / 2; arm(caspian); caspian.props.sword.visible = false; dull(caspian.props.sword);
hugh.props.sword = C.sword(hugh.handR); hugh.props.sword.rotation.x = -PI / 2; arm(hugh); hugh.props.sword.visible = false;     // (a sword that is never drawn: the engine's cut needs the kit of the man it is cut at)
const cast = [caspian, hugh];
for (const f of cast) K.robeWalking(f);
const story = { id: 'broken-blocks-4-clip11', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The road', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.swing + 1.2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (the road outside Qi's garden gate: the heap x 4..7, z 27..29, its top a metre up; the road z 24..27)
const HEAP_TOP = F + 1.0;
const LIE = { x: 6.1, z: 28.0 };                                                  // his feet; he lies with his head to the west (x 4.4), face up
const STAND0 = [4.7, 28.2], STUMBLE = [5.4, 27.9], EDGE = [6.5, 28.3], MID = [7.55, 27.95], STOP = [7.5, 27.75];            // where he stands from the cut, stumbles to, and stoops
const SWORD_GRIP = P(6.9, HEAP_TOP + .05, 27.35);                                // the sword lies on the hay at his left (north, the lens's side), the blade to the west
const HUGH0 = W2(10.4, 26.6);
const HORSE_A = [11.5, 25.5];                                                      // the creamy horse faces north, broadside to the heap; Hugh hides on its far (east) side by the rump and leans out round it (a horse's back is higher than his head)                                                      // Hugh by the horse's rump
const PEEKAT = W2(12.5, 27.15);                                                    // behind the horse, where he peeks out
const roadAt = () => P(5.4, F + 1.3, 24.5);
const caspHead = () => headOf(caspian), hughHead = () => headOf(hugh);

// ================================================================== the horses (the road's two, grazing: A creamy by Hugh, B chestnut beside the heap)
const HORSES = makeHorses({ scene, F, specs: [
  { name: 'hA', coat: 'creamy', size: 1.5, ...(([x, z]) => ({ x, z }))(W2(...HORSE_A)), yaw: 0, blowAt: 15.3, seed: 0 },
  { name: 'hB', coat: 'chestnut', size: 1.42, ...(([x, z]) => ({ x, z }))(W2(14.6, 22.9)), yaw: PI / 2, blowAt: 40, seed: 2 }] });

// ================================================================== the sword lying on the hay (the prop in his hand is hidden till the hand closes on it)
const restHolder = new T.Group(); scene.add(restHolder); const restSword = C.sword(restHolder); dull(restSword);
restHolder.position.copy(SWORD_GRIP); restHolder.rotation.set(0, 0, PI / 2);      // (the blade runs west along the hay, the grip at its east end)
restHolder.position.y -= .02;

// ================================================================== the fight (clip 8's fourth cut, clip 8's pattern): Caspian's cut at Hugh's head, the blade a hand's breadth off; Hugh's lean
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); act(fig, r, t, { y: GY, ...(extra ? { ...r.q, ...extra } : r.q) }); return r; };
const bare = ({ x, z, yaw, y, ...q }) => q;
const KC = SF.swordKit(caspian, { hand: 'R' }), KH = SF.swordKit(hugh, { hand: 'R' });
const AFRAID = A.addPose(A.POSES.restStand, { lean: -.06, hips: [0, -.04, .05], headPitch: .08, footL: [-.16, .05, 0], footR: [.16, -.05, 0] });
const BITE = .095, D4 = 1.2;
const HEAPC = W2(6.9, 28.0), dirH = (() => { const dx = HEAPC[0] - HUGH0[0], dz = HEAPC[1] - HUGH0[1], d = Math.hypot(dx, dz); return [dx / d, dz / d]; })();
const MARK = { x: HUGH0[0] + dirH[0] * D4, z: HUGH0[1] + dirH[1] * D4 };
const pair = MM.createPair(caspian, hugh, { name: 'the swing', kits: [KC, KH], t0: E.TA, to: E.TA + 4.0, start: { a: MARK, b: { x: HUGH0[0], z: HUGH0[1] } }, ground: GY, play, seed: 9, drift: 0, rests: { b: AFRAID }, enter: { b: AFRAID },
  script: [{ f: 34, by: 'a', blow: 'cut', aim: [-.3, .4, 1], bite: BITE, take: 'void', name: 'II.2c: Caspian\u2019s cut at Hugh\u2019s head, leaned away from' }] });
const melee = MM.createMelee({ cuts: [E.TA], pairs: [pair], loose: [], gait: (fig, w, t, keys) => act(fig, { ...w, y: GY }, t, { ...keys, y: GY }) });
const LV = MM.leave(pair, 'a');
const TC = pair.contacts[0]?.t ?? E.TA + 1.3;
E.SNORT = TC + .85; HORSES.horses[0].blowAt = E.SNORT;
const LEANP = { ...AFRAID, lean: -.42, spine: -.12, hips: [0, .02, .16], headPitch: -.2, headYaw: 0 };
function leanBack(t) {   // (BODY S14: the engine's void keeps him standing, so the lean is his own over the engine's pose)
  const w = pair.where(t), ca = w.a, hu = w.b, k = smooth(TC - .12, TC - .03, t) * (1 - smooth(TC + .1, TC + .3, t));
  if (k <= 0) return false;
  let dx = hu.x - ca.x, dz = hu.z - ca.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
  play(hugh, { x: hu.x + dx * .03 * k, z: hu.z + dz * .03 * k, yaw: yawToward(ca.x - hu.x, ca.z - hu.z), ...A.blendPose(AFRAID, LEANP, k, hugh) }, t);
  return true;
}
// Hugh's duck: a crouched scuttle round the horse's rump to its far side (from the hay), then a look round it
const hw = pair.where(TC + .3).b;
const K1 = W2(10.95, 27.9), K2 = W2(12.5, 28.5);
const duckWalk = route([[TC + .3, hw.x, hw.z], [TC + .8, K1[0], K1[1]], [TC + 1.35, K2[0], K2[1]], [TC + 2.0, PEEKAT[0], PEEKAT[1], { yaw: PI / 2 + .22 }]], { leg: hugh, accel: .12, turnTime: .3 });
const CROUCH = { lean: .62, spine: .28, headPitch: .22, tilt: .04, twist: -.08 };
const idleH = live(82, A.addPose(REST, { lean: .02, tilt: -.02 }), .05), idleC = live(81, A.addPose(REST, { lean: .12, spine: .1, headPitch: .1 }), .06);

// ================================================================== Caspian: lies; is up and stumbling on the hay; stoops for the sword (G6); runs; the cut; stands, sword low
const LIEPOSE = { lie: 'back', armL: [0, -.18], armR: [0, .18], elbowL: .12, elbowR: .12, legL: .03, legR: -.02, kneeL: .08, kneeR: .18, headPitch: .04 };
const STOPW = W2(...STOP), toHugh = yawToward(HUGH0[0] - STOPW[0], HUGH0[1] - STOPW[1]), toSword = yawToward(SWORD_GRIP.x - STOPW[0], SWORD_GRIP.z - STOPW[1]);
const hayRoute = route([[0, ...W2(...STAND0), { yaw: EAST }], [5.0, ...W2(...STAND0)], [5.8, ...W2(...STUMBLE)], [6.5, ...W2(...EDGE)], [7.2, ...W2(...MID)], [8.3, ...W2(...MID), { yaw: toHugh }], [9.1, ...W2(...STOP), { yaw: toHugh }], [10.2, ...W2(...STOP), { yaw: toHugh }], [10.75, ...W2(...STOP), { yaw: toSword }], [E.RUN0, ...W2(...STOP)], [E.TA, MARK.x, MARK.z]], { leg: caspian, accel: .25, turnTime: .3 });
const yOn = x => F + 1 - smooth(6.85, 7.6, inv(x, 0)[0]);                           // (the heap's edge is at x 7: a metre's drop in the step off it)
const pc = G.perform(caspian);
const pickC = pc.add(E.PICK, G.pickUp(caspian, { side: 'R', at: () => SWORD_GRIP, carry: [.04, -.45, .55], lean: .42, turn: .18, reach: 14, wait: 5 }));
const KEEPLOW = bare(KC.low), KEEPG = bare(KC.guard);
function caspianAct(t) {
  if (t < S.rise) { caspian.props.sword.visible = false; restHolder.visible = true; const w = { x: OX + LIE.x, z: OZ + LIE.z, yaw: EAST, y: HEAP_TOP }; act(caspian, w, t, { ...LIEPOSE, y: HEAP_TOP }); return; }
  caspian.props.sword.visible = t >= pickC.grab;
  restHolder.visible = t < pickC.grab;
  if (t < E.TA - .05) {
    const w = hayRoute(t), y = yOn(w.x), sway = t < E.PICK - .3 ? { tilt: .13 * Math.sin(t * 2.3), lean: .12 + .09 * Math.sin(t * 1.4 + 1), twist: .12 * Math.sin(t * 1.7), headPitch: .12 } : {};
    const base = { ...idleC(t), ...sway };
    if (t < pickC.carried + .08) { act(caspian, { ...w, y }, t, { ...pc.pose(t, { ...w, y }, base), y }); return; }
    const run = A.runStyle(w, { carry: 'weapon' }), k = smooth(pickC.carried + .08, pickC.carried + .3, t);
    act(caspian, { ...w, y }, t, { ...A.blendPose(pc.pose(t, { ...w, y }, base), run, k, caspian), y });   // (from the hand's carry into the run)
    return;
  }
  melee.draw(t, { only: [caspian] });
  if (t >= LV.t) { const w = pair.where(Math.min(t, E.TA + 3.9)).a, to = yawToward(PEEKAT[0] - w.x, PEEKAT[1] - w.z), k = smooth(TC + .5, TC + 1.3, t), low = smooth(LV.t - .1, LV.t + .6, t);
    play(caspian, { x: w.x, z: w.z, yaw: w.yaw + (to - w.yaw) * k, ...A.blendPose(KEEPG, KEEPLOW, low, caspian) }, t); }
}
function hughAct(t) {
  if (t < E.TA - .05) {
    const k = smooth(E.TA - 1.4, E.TA - .05, t); play(hugh, { x: HUGH0[0], z: HUGH0[1], yaw: yawToward(HEAPC[0] - HUGH0[0], HEAPC[1] - HUGH0[1]), ...A.blendPose({ ...REST, ...idleH(t) }, AFRAID, k, hugh) }, t); return;
  }
  melee.draw(t, { only: [hugh] });
  if (t < TC + .3) { leanBack(t); return; }
  const w = duckWalk(t), k = smooth(TC + .3, TC + .55, t) * (1 - smooth(TC + 1.6, TC + 2.1, t));
  const pose = { ...idleH(t), ...A.blendPose({ ...REST, ...idleH(t) }, { ...REST, ...CROUCH }, Math.max(k, 0), hugh), headRoll: 0 };
  pose.lean = (pose.lean ?? 0) + .52 * smooth(TC + 1.9, TC + 2.5, t);   // (he leans out past the rump to look)
  act(hugh, { ...w, y: GY }, t, { ...upper(pose), y: GY });
}
const poseAll = t => { HORSES.pose(t); caspianAct(t); hughAct(t); };

// ================================================================== faces (facial-acting S1: the waking; then fury; S3: Hugh deadpan)
const faceActors = { caspian, hugh };
const BEATS = [
  ['caspian', 0, 'asleep', .9, null], ['caspian', E.EYES, 'groggy', .7, roadAt], ['caspian', 1.8, 'groggy', 1, roadAt], ['caspian', E.ROAD, 'notice', .65, roadAt], ['caspian', E.HORROR, 'alarm', 1, roadAt], ['caspian', E.HORROR + .6, 'fear', 1, roadAt],
  ['caspian', S.rise + .2, 'groggy', .55, roadAt], ['caspian', LINES[0].start + 3.35, 'fury', .8, hughHead], ['caspian', E.PICK, 'fury', 1, hughHead], ['caspian', E.RUN0 + .3, 'shout', .8, hughHead], ['caspian', TC - .1, 'shout', .9, hughHead],
  ['caspian', TC + .5, 'fury', .8, hughHead], ['caspian', TC + 1.6, 'doubt', .6, hughHead], ['caspian', S.reply, 'doubt', .8, hughHead], ['caspian', S.reply + .9, 'grief', .35, hughHead], ['caspian', S.peek2 + 1.5, 'doubt', .5, hughHead], ['caspian', S.end + .4, 'grief', .45, hughHead],
  ['hugh', 0, 'calm', .6, caspHead], ['hugh', E.TA - 1.0, 'alarm', .5, caspHead], ['hugh', TC - .1, 'alarm', .9, caspHead], ['hugh', TC + .9, 'alarm', .5, caspHead], ['hugh', LINES[1].start - .2, 'calm', .75, caspHead],
  ['hugh', S.peek2 + .8, 'doubt', .3, caspHead], ['hugh', S.peek2 + 2.3, 'resolve', .55, caspHead], ['hugh', S.end, 'calm', .7, caspHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'asleep', hugh: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: 'fury', amount: .85, after: 'fury', look: hughHead }, { ...LINES[1], emotion: 'calm', amount: .8, after: 'calm', look: caspHead }] });
function applyFaces(t) {
  const on = ['caspian', 'hugh'];
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (faceActors[n].head && !(n === 'caspian' && t < S.rise)) K.holdHead(faceActors[n].head);   // (the lying head is not levelled: he is on his back)
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { road: t => { poseAll(t); applyFaces(t); } };

// ================================================================== the lenses (camera-shots: held, a slow push, a few sharp)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); poseAll(t); } return c(t, k); }; };
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const pairCam = ({ az = 0, d = 4.6, h = 1.2, up = 1.35, fov = 38, side = -1 } = {}) => t => {   // the pair's side view: the lens on the road's north side (the garden wall behind them)
  const w = pair.where(Math.max(t, E.TA)), L = w.line; let n = [-L[1], L[0]]; if (n[1] * side < 0) n = [-n[0], -n[1]];
  const k = az * PI / 180, dir = [n[0] * Math.cos(k) - L[0] * Math.sin(k), n[1] * Math.cos(k) - L[1] * Math.sin(k)];
  return { pos: V(w.mid[0] + dir[0] * d, GY + h, w.mid[1] + dir[1] * d), look: V(w.mid[0], GY + up, w.mid[1]), fov, roll: 0 };
};
const CAMS = {
  wake: few(fixed(P(8.5, F + 3.3, 26.2), P(5.5, HEAP_TOP + .1, 27.8), 34, .01, S.wake), [caspian]),
  road: fixed(P(3.6, HEAP_TOP + .55, 27.4), P(-14.0, F + 1.0, 26.6), 42, .006, S.road),
  horror: few(fixed(P(6.7, F + 2.7, 27.2), P(4.5, HEAP_TOP + .15, 28.0), 19, .012, S.horror), [caspian]),
  rise: few(fixed(P(9.6, F + 1.6, 23.6), P(5.6, F + 1.9, 28.0), 40, .004, S.rise), [caspian]),
  rant: few(fixed(P(9.5, F + 2.2, 25.6), P(7.5, F + 1.6, 28.0), 28, .014, S.rant), [caspian]),
  snatch: few(fixed(P(9.4, F + 2.2, 25.6), P(7.1, F + 1.25, 27.9), 36, .01, S.snatch), [caspian]),
  swing: few(pairCam({ az: 12, d: 4.7, h: 1.3, up: 1.35, fov: 36, side: -1 }), [caspian, hugh]),
  duck: few(fixed(P(7.4, F + 1.9, 30.4), P(11.6, F + 1.0, 26.8), 38, .006, S.duck), [hugh]),
  peek: few(fixed(P(6.9, F + 1.7, 28.35), P(12.1, F + 1.58, 27.2), 20, .006, S.peek), [hugh]),
  reply: few(pushIn(() => ({ pos: P(11.8, F + 3.0, 28.8), look: caspHead(), fov: 27 }), { from: S.reply, rate: .008 }), [caspian]),
  peek2: few(fixed(P(6.9, F + 1.7, 28.35), P(12.1, F + 1.58, 27.2), 17, .006, S.peek2), [hugh]),
  end: few(fixed(P(4.2, F + 1.7, 24.4), P(9.6, F + 1.4, 27.0), 40, .004, S.end), [caspian, hugh]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural by day (L1), a low warm sun from the north-east, the fill soft
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { wake: [caspian], road: [], horror: [caspian], rise: [caspian, hugh], rant: [caspian], snatch: [caspian], swing: [caspian, hugh], duck: [hugh, caspian], peek: [hugh], reply: [caspian], peek2: [hugh], end: [caspian, hugh] };
const CLOSE = ['wake', 'horror', 'rant', 'peek', 'reply', 'peek2', 'snatch'];
const SUNS = { duck: [-.5, .6, .3], peek: [-.5, .6, -.1], peek2: [-.5, .6, -.1], reply: [.3, .6, .6], swing: [.3, .55, .55], end: [-.3, .6, .3], horror: [.3, .6, .1] };   // (the sun from the lens's side: the faces' fronts lit, not the sun behind them)
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUNS[sh.name] ?? sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ cut: TC });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 411, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => sets.light(), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, poseAll, applyFaces, headOf, F, stage, sets, caspian, hugh, HORSES, pair, TC, LV, pickC, MARK, HUGH0, PEEKAT, CAMS } });
