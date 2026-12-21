import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as M from '../../../cineMelee.js';
import * as SF from '../../../cineSwordFight.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftShield } from '../../../minecraftWeapons.js';
import { blockMaterial, blockTex } from '../../../claudeStage.js';
import { CAST, buildEntry } from '../castIndex.js';
import { qiPrince } from '../cast.js';
import * as E2 from '../../episode-2/cast.js';
import { CAST as CAST3, buildEntry as buildEntry3 } from '../../episode-3/castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip02/sets.js';
import { makeMount } from './clip02/mount.js';
import { makeYear } from './clip02/year.js';
import { makeFlash } from './clip02/flash.js';
import { makeRaiseBook } from './clip02/book.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip02/timeline.js';
import { MIX, makeSound } from './clip02/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 2 (I.1, Goldport in chaos, 643 BC; I.1b, Sorrel takes Qi's place, 642 BC), the speed process, 2026-12-18 (B-06: Yorick's and Slythe's flight lines, the FLASH of episode 3's bricks (clip02/flash.js), I.1b (clip02/year.js)). Every moment is its skill's: the two sons' wrestle for the buckle is body-acting's S11 (a fist on the buckle each, pulled and twisted, the buckle the
// thing between them: world keys on the grips, the bodies leaning against each other on planted feet), the brawl is fight-scenes' IV-V (cineMelee's createPair: a shove with the empty hand, a step back from a cut, the blows
// stood by the engine), the kick onto his back is sword-fight's S7 (A.kick, SF.throwDown, the son up again later: nobody down for good), the two men's vault and gallop are horse-riding's S2 (`hurry`, quickOn) and S4
// (the gallop out), clip02/mount.js; the faces are facial-acting's (faceScript), the lenses camera-shots' (fixed lenses, pushIn on every hold, fewSharp), the light cinematic-look's natural day (N1, the sun high).
const sets = await makeSets();
const { stage, scene, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const M2 = (x, z, yaw) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y: F }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                       // (a figure at yaw 0 faces -z: forward = -(sin yaw, cos yaw))
const EAST = yawToward(1, 0), WESTY = yawToward(-1, 0);

// ================================================================== the cast (cast.html's figures, made by the same calls; the sons are copies of qiPrince by index, each his own face)
const makeSon = async (k, name) => { const entry = CAST.find(e => e.id === 'qiPrince0'); const { figure } = await buildEntry({ ...entry, make: () => qiPrince(k) }); figure.name = name; return figure; };
const [sonA, sonB, sonC, sonD, sonE, sonF] = await Promise.all(['sonA', 'sonB', 'sonC', 'sonD', 'sonE', 'sonF'].map((n, k) => makeSon(k, n)));
const [yorick, slythe, zane, sorin] = await Promise.all([K.makeFigure('yorick', { name: 'yorick' }), K.makeFigure('slythe', { name: 'slythe' }), K.makeFigure('zane', { name: 'zane' }), K.makeFigure('sorinDuke', { name: 'sorin' })]);
const kaelen = (await buildEntry3(CAST3.find(e => e.id === 'kaelen'))).figure; kaelen.name = 'kaelen';                  // (the FLASH's third man: episode 3's own cast page)
if (slythe.props?.key) slythe.props.key.visible = false;                                                                   // (the palace key is his on cast.html; both his hands carry a brick in the FLASH, as in episode 3's clip 1)
const entryOf = id => CAST.find(e => e.id === id);
const makeFrom = async (id, name, make) => { const { figure } = await buildEntry({ ...entryOf(id), make }); figure.name = name; return figure; };
const guards = await Promise.all([1, 2].map((k, i) => makeFrom('qiSwordsman0', 'g' + i, () => E2.qiSwordsman(k))));          // (Qi's court in the yard: the palace guards)
const soldiers = await Promise.all(Array.from({ length: 8 }, (_, i) => makeFrom('sorrelSoldier0', 's' + i, () => E2.sorrelSoldier(i + 1))));   // (Sorrel's foot: clip 3's shared hosts.js makes them the same way, each his own face)
const cast = [sonA, sonB, sonC, sonD, sonE, sonF, yorick, slythe, kaelen, zane, sorin, ...guards, ...soldiers];
for (const f of cast) K.robeWalking(f);
const story = { id: 'broken-blocks-4-clip02', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · Goldport in chaos', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...q, y: F }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); };
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const bare = ({ x, z, yaw, y, ...q }) => q;
// the swords of the sons who fight with them: the kit's (props.weapon, a tip, the fist round the grip); the two who wrestle have none in their hands
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
for (const g of [sonC, sonD, sonE, sonF]) { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); }
for (const g of [sonC, sonD, sonE, sonF]) g.props.shield = createMinecraftShield(g.handL, { width: .62, height: .94, gripGap: .125, plankColor: '#3a5a9a', plankDark: '#243c6a', trimColor: '#d8b040' });   // ("swords and boards": each sword-holding son has his board on the left arm, the fight-scenes kit's)
for (const g of [sonA, sonB]) g.props.sword.visible = false;
const stepMat = blockMaterial(await blockTex('stone_bricks.png'));   // (the mounting blocks: the game's stone bricks, INVENTIONS I-13)

// ================================================================== the wrestle (BODY S11): sons A and B, a fist each on the buckle, the buckle pulled and twisted between them on planted feet
// (turned 30 degrees toward the south lens each, so both faces are three-quarter to it; the north hand of each on the buckle (A's left, B's right), behind the plate, so the plate stands clear in front of the fists; the other arm hangs)
const TURN = 30 * PI / 180, WA = M2(-87.1, 29.0, yawToward(Math.cos(TURN), Math.sin(TURN))), WB = M2(-85.6, 29.0, yawToward(-Math.cos(TURN), Math.sin(TURN))), BK0 = P(-86.35, F + 1.22, 29.07);
const tug = t => Math.sin(t * 3.4) * .7 + Math.sin(t * 5.9 + 1) * .3;       // the pull: to and fro about every 1.8 s, with a quicker jerk in it
const twist = t => Math.sin(t * 2.3 + .4) * .6 + Math.sin(t * 4.1) * .25;   // the buckle twisted this way and that
const buckleC = t => BK0.clone().add(V(.13 * tug(t), .06 * Math.sin(t * 2.9), .03 * Math.sin(t * 3.4)));
const gripA = t => buckleC(t).add(V(-.15, 0, -.08)), gripB = t => buckleC(t).add(V(.15, 0, -.08));
const READY_A = A.posesFor(sonA).ready, READY_B = A.posesFor(sonB).ready;
const HANG_R = { armR: [0, .06], elbowR: .12, wristR: [0, 0, 0] }, HANG_L = { armL: [0, -.06], elbowL: .12, wristL: [0, 0, 0] };
const pa = G.perform(sonA), pb = G.perform(sonB);
G.hold(pa, 0, 'L', { world: () => gripA(tNow), hand: { palm: 'in' }, elbow: 'out' });
G.hold(pb, 0, 'R', { world: () => gripB(tNow), hand: { palm: 'in' }, elbow: 'out' });
let tNow = 0;
function wrestle(t) {
  tNow = t; const k = tug(t), w = twist(t);
  const qa = pa.pose(t, WA, { ...A.addPose(READY_A, { lean: -.02 + .12 * k, spine: .02, twist: .26 * w, headPitch: .0 }), ...HANG_R, y: F });
  actR(sonA, WA, t, qa);
  const qb = pb.pose(t, WB, { ...A.addPose(READY_B, { lean: -.02 - .12 * k, spine: .02, twist: .26 * w, headPitch: .0 }), ...HANG_L, y: F });
  actR(sonB, WB, t, qb);
  sets.buckle.position.copy(buckleC(t)); sets.buckle.rotation.set(0, PI + .5 * w, .4 * Math.sin(t * 3.4 + .5));
}

// ================================================================== the brawl (FIGHT IV-V): C and D, a shove with the empty hand, a step back from a cut; E and F, then the kick
const fplay = (fig, p, t, extra) => { const r = A.resolve(fig, { y: F }, p); act(fig, r, t, { y: F, ...(extra ? { ...r.q, ...extra } : r.q) }); return r; };
const KC = SF.swordKit(sonC, { hand: 'R', shield: true }), KD = SF.swordKit(sonD, { hand: 'R', shield: true }), KE = SF.swordKit(sonE, { hand: 'R', shield: true }), KF = SF.swordKit(sonF, { hand: 'R', shield: true });
const [cx, cz] = W2(-83.2, 37.5), [dx, dz] = W2(-80.9, 37.5), [ex, ez] = W2(-90.2, 46.5), [fx, fz] = W2(-87.9, 46.5);
const pairCD = M.createPair(sonC, sonD, { name: 'brawl C-D', kits: [KC, KD], t0: 0, to: S.gatein, start: { a: { x: cx, z: cz }, b: { x: dx, z: dz } }, ground: F, play: fplay, seed: 4, drift: 14, script: [
  { f: 40, by: 'a', blow: 'cut', take: 'parry', hold: 10 },
  { f: 96, by: 'b', blow: 'cut', take: 'parry', hold: 10 },
  { f: 150, by: 'a', blow: 'thrust', take: 'void' },
  { f: 204, by: 'b', blow: 'cut', take: 'stagger', push: .6 },
  { f: 252, by: 'a', blow: 'shove', take: 'stagger', push: 1.0, name: 'I.1: a shove with the empty hand' },
  { f: 296, by: 'b', blow: 'cut', take: 'void', name: 'I.1: the step back from a cut' },
  { f: 344, by: 'a', blow: 'cut', take: 'parry', hold: 10 },
  { f: 392, by: 'b', blow: 'cut', take: 'stagger', push: .5 },
  { f: 440, by: 'a', blow: 'thrust', take: 'void' },
  { f: 488, by: 'b', blow: 'cut', take: 'parry', hold: 10 },
  ...Array.from({ length: 7 }, (_, j) => ({ f: 536 + 52 * j, by: j % 2 ? 'b' : 'a', blow: 'cut', take: ['parry', 'stagger', 'void'][j % 3], ...(j % 3 === 0 ? { hold: 10 } : j % 3 === 1 ? { push: .5 } : {}) })),
] });
const T_KICK = E.FK, T0K = T_KICK - 2.0, FKf = 60, DT = 1 / FPS;
const pairEF = M.createPair(sonE, sonF, { name: 'brawl E-F', kits: [KE, KF], t0: 0, to: T0K, start: { a: { x: ex, z: ez }, b: { x: fx, z: fz } }, ground: F, play: fplay, seed: 6, drift: 14, script: [
  { f: 40, by: 'a', blow: 'cut', take: 'parry', hold: 10 },
  { f: 92, by: 'b', blow: 'cut', take: 'parry', hold: 10 },
  { f: 146, by: 'a', blow: 'thrust', take: 'void' },
  { f: 200, by: 'b', blow: 'cut', take: 'stagger', push: .6 },
  { f: 252, by: 'a', blow: 'cut', take: 'parry', hold: 10 },
  { f: 300, by: 'b', blow: 'cut', take: 'parry', hold: 10 },
] });
// the kick (SWORD S7): E's left foot into F's chest, F thrown onto his back, then up on his feet (nobody down for good)
const kickA = A.kick(sonE, { side: 'L', tall: .5 }), HE = (sonE.height ?? 2) * (sonE.baseScale ?? 1);
const KUP = bare(pairEF.perf.a(T0K));   // (the sword arm as the fight holds it)
const kickKeys = kickA.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KUP.armR, elbowR: KUP.elbowR, wristR: KUP.wristR, armL: KUP.armL ?? q.armL, elbowL: KUP.elbowL ?? q.elbowL, wristL: KUP.wristL ?? q.wristL }))(k.pose) }));
const wEF = pairEF.where(T0K), LL = Math.hypot(wEF.b.x - wEF.a.x, wEF.b.z - wEF.a.z), LINE = [(wEF.b.x - wEF.a.x) / LL, (wEF.b.z - wEF.a.z) / LL];
const locK = (o, x, z) => ({ x: o.x + LINE[0] * x - LINE[1] * z, z: o.z + LINE[1] * x + LINE[0] * z });
const VM = { x: wEF.b.x, z: wEF.b.z }, G_K = locK(VM, -.24 - kickA.sole.ahead, -kickA.sole.side), G_S = locK(G_K, -.19 * HE, .13 * HE), G_0 = { x: wEF.a.x, z: wEF.a.z };
const mk = K.kitMark;
const [mE, mF] = K.kitMarks([mk(0, G_0), mk(FKf - 14, G_0), mk(FKf - 5, G_S, { ease: 'smooth' }), mk(FKf - 1, G_K, { ease: 'smooth' }), mk(FKf + 90, G_K)]   // (he stays where he kicked: a mark moved back after the kick left his feet behind and sat him down, draft 1)
  , [mk(0, VM), mk(FKf + 90, VM)], T0K);
// (the poses the two have in the fight at T0K, as the engine plays them: legs by angle, like the kick's own keys; the kit's `guard` is a stance (feet and hips) that sat the kicker down after the kick, draft 2)
const poseE = bare(pairEF.perf.a(T0K)), poseF = bare(pairEF.perf.b(T0K));
const sE = K.kitScript(sonE, T0K, END, 7).key(0, poseE).key(FKf - 14, poseE, 'smooth').keys(kickKeys, FKf).key(FKf + 9, poseE, 'smooth').key(FKf + 90, poseE);
const sF = K.kitScript(sonF, T0K, END, 8).key(0, poseF).key(FKf - 12, poseF, 'smooth').key(FKf + 90, poseF);
const stE = sE.perf(mE), stF = sF.perf(mF);
const WINDED = A.addPose(A.posesFor(sonF).ready, { lean: .22, headPitch: -.1, hips: [0, -.06, .05] });
const lie = Math.max(10, Math.round(((S.kick + 3.5) - (T_KICK + 6 * DT)) * FPS));
const kicked = SF.throwDown(sonF, { kind: 'kick', on: 'body', weight: 3 }, { at: T_KICK, from: [VM.x, VM.z], dir: LINE, dist: 2.6, apex: .4, slide: .5, ground: F, yaw: SF.facing(-LINE[0], -LINE[1]), from0: stF(T_KICK), lie, rise: { knees: 7, feet: 7, into: WINDED } });
const flungF = (() => { const p = SF.grip(sonF, { ...KF.guard, armL: [.25, -1.4], elbowL: .08 }, { side: 'L', blade: 'arm' }); return { armL: p.armL, elbowL: p.elbowL, wristL: p.wristL ?? [0, 0, 0] }; })();
const mix3 = (a, b, k) => (a ?? [0, 0, 0]).map((x, i) => (x ?? 0) + ((b[i] ?? 0) - (x ?? 0)) * k);
const sm01 = x => { const k = clamp(x); return k * k * (3 - 2 * k); };
const armOutF = (p, k) => (k <= 0 ? p : { ...p, armL: mix3(p.armL, flungF.armL, k).slice(0, 2), elbowL: (p.elbowL ?? 0) + (flungF.elbowL - (p.elbowL ?? 0)) * k, wristL: mix3(p.wristL, flungF.wristL, k) });
// (after the kick E is put down on his own two feet by hand: the footwork of kitScript kept his feet where the lunge began and sat him on the ground, drafts 1-2)
const T_DOWN_F = T_KICK + (lie + 6 + 10) * DT, T_DOWN = T_KICK + 5 * DT, aDown = A.resolve(sonE, { y: F }, stE(T_DOWN)), eStand = A.resolve(sonE, { y: F }, { ...poseE, x: G_K.x, z: G_K.z, yaw: stE(T_KICK + .3).yaw, y: F });
const eAfter = t => { const k = sm01((t - T_DOWN) / .4), q = A.blendPose(aDown.q, eStand.q, k, sonE), lerp = (a, b) => a + (b - a) * k; act(sonE, { x: lerp(aDown.x, eStand.x), z: lerp(aDown.z, eStand.z), yaw: aDown.yaw + (eStand.yaw - aDown.yaw) * k, y: F }, t, { ...q, y: F }); };
// (the arm with the board flung out as he lands, so the board lies beside him and does not stand over his face; it comes back as he rises)
const fAt = t => (t <= T_KICK ? stF(t) : armOutF(kicked(t), sm01((t - T_KICK) / (4 * DT)) * (1 - sm01((t - T_DOWN_F) / .5))));
function brawl(t) {
  pairCD.draw(t);
  if (t < T0K) pairEF.draw(t);
  else { if (t < T_DOWN) fplay(sonE, stE(t), t); else eAfter(t); const p = fAt(t); fplay(sonF, p, t, p.lie ? { lie: p.lie } : undefined); sonF.userData.airborne = !!p.airborne; }
}

// ================================================================== Yorick and Slythe: they watch from the yard's edge, slip away, run to the horses and vault on (HORSE S2), gallop out (S4)
const REST_Y = [-95.5, 40.5, yawToward(-84 + 95.5, 36 - 40.5), yawToward(-8, 1), S.slip - 1.5, S.slip - .3], REST_S = [-94.3, 41.6, yawToward(-84 + 94.3, 36 - 41.6), yawToward(-8, 0), S.slip - 1.4, S.slip - .2];   // (watching the brawl, then turned to go: toward the lens, west)
const idleY = live(71, A.addPose(REST, { lean: .06, headPitch: .04 }), .06), idleS = live(72, A.addPose(REST, { lean: .08, headPitch: .06 }), .06);
const MT = makeMount({ scene, act, W2, F, yorick, slythe, S0: S.mount, atY: E.MOUNT_Y, atS: E.MOUNT_S, rest: { y: REST_Y, s: REST_S, idleY, idleS }, stepMat, walkAt: [S.slip2 + .1, S.sface + .1] });
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const yearCtx = { P, V, W2, F, act, actR, upper, REST, live, handOf: (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); }, headOf, sets, S, E, END, FPS,
  sons: { sonA, sonB, sonC, sonD, sonE, sonF }, zane, sorin, guards, soldiers };
const year = makeYear(yearCtx);
const flash = makeFlash({ sets, act, live, REST, handOf: yearCtx.handOf, F, kaelen, yorick, slythe, S, FPS, few });

// ================================================================== the scene's poses
// 643 BC (to the gate), the FLASH (episode 3's chambers, 9 frames), 642 BC (the yard a year on: the palace steps, Sorrel's column, the court)
const YEAR_FIGS = () => [sorin, zane, ...guards, ...soldiers];
// the game's shut book in Sorin's raised fist (b06): the kit lays it along the forearm, inside the arm; lifted, it stands on the fist head end up, its cover to the hero lens
// (the way clip 3's builder turns it: its long axis from the grip to the far end, its thin axis to the lens), eased in as the arm goes up
const BOOKG = sorin.props.book, T3 = T;
function axesOfBook(o) {
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), box = new T3.Box3();
  o.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); } });
  const ext = ['x', 'y', 'z'].map(k => box.max[k] - box.min[k]), ax = k => { const v = new T3.Vector3(); v[k] = Math.abs(box.max[k]) >= Math.abs(box.min[k]) ? 1 : -1; return v; };
  const order = [0, 1, 2].sort((a, b) => ext[b] - ext[a]); return { long: ax('xyz'[order[0]]), thin: ax('xyz'[order[2]]), box };
}
const raiseBook = makeRaiseBook({ book: BOOKG, fist: () => yearCtx.handOf(sorin, 'R'), cam: () => year.lens.hero.pos, raise: E.RAISE });   // (clip02/book.js, shared with clip 3's flash)
function pose(name, t) {
  const yr = t >= S.gatein - 1e-6, fl = t >= S.flash - 1e-6 && t < S.slip2 - 1e-6;
  for (const g of [sonC, sonD, sonE, sonF]) { g.props.sword.visible = !yr; g.props.shield.visible = !yr; }              // (the sons lay their swords and boards aside for the kneel)
  sets.steps.visible = yr; kaelen.visible = fl;
  for (const f of YEAR_FIGS()) f.visible = yr;
  yorick.visible = slythe.visible = !yr;
  if (fl) { flash.pose(t); return; }
  if (yr) { MT.off(); year.pose(t); raiseBook(t); return; }
  wrestle(t); brawl(t); MT.pose(t);
}

// ================================================================== faces (facial-acting: fury, alarm, pain, fear, resolve; the sons' line, the others' own beats)
const actors = { sonA, sonB, sonC, sonD, sonE, sonF, yorick, slythe, kaelen, zane, sorin, g0: guards[0], g1: guards[1], ...Object.fromEntries(soldiers.map((q, i) => ['s' + i, q])) };
const brawlCentre = () => P(-85, F + 1.4, 36);
const sulk = [['sonA', 'grief', .4], ['sonB', 'contempt', .55], ['sonC', 'doubt', .6], ['sonD', 'pain', .3], ['sonE', 'fear', .4], ['sonF', 'contempt', .45]];
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: Object.fromEntries(Object.keys(actors).map(n => [n, 'neutral'])),
  beats: [
    { who: 'sonA', t: .1, emotion: 'fury', amount: .85, look: () => headOf(sonB) },
    { who: 'sonB', t: .1, emotion: 'fury', amount: .85, look: () => headOf(sonA) },
    { who: 'sonA', t: 3.2, emotion: 'fury', amount: 1, look: () => sets.buckle.position.clone() },
    { who: 'sonB', t: 3.6, emotion: 'fury', amount: 1, look: () => sets.buckle.position.clone() },
    { who: 'sonA', t: 6.0, emotion: 'pain', amount: .6, look: () => headOf(sonB) },
    { who: 'sonB', t: 6.4, emotion: 'fury', amount: .9, look: () => headOf(sonA) },
    { who: 'sonC', t: .1, emotion: 'fury', amount: .8, look: () => headOf(sonD) },
    { who: 'sonD', t: .1, emotion: 'fury', amount: .7, look: () => headOf(sonC) },
    { who: 'sonD', t: 8.7, emotion: 'alarm', amount: .8, look: () => headOf(sonC) },
    { who: 'sonC', t: 8.9, emotion: 'fury', amount: 1, look: () => headOf(sonD) },
    { who: 'sonC', t: 10.3, emotion: 'alarm', amount: .7, look: () => headOf(sonD) },
    { who: 'sonD', t: 10.4, emotion: 'fury', amount: .9, look: () => headOf(sonC) },
    { who: 'sonE', t: .1, emotion: 'fury', amount: .8, look: () => headOf(sonF) },
    { who: 'sonF', t: .1, emotion: 'fury', amount: .7, look: () => headOf(sonE) },
    { who: 'sonE', t: T_KICK - .8, emotion: 'resolve', amount: .9, look: () => headOf(sonF) },
    { who: 'sonF', t: T_KICK - .3, emotion: 'alarm', amount: .7, look: () => headOf(sonE) },
    { who: 'sonF', t: T_KICK + .1, emotion: 'pain', amount: 1, look: () => headOf(sonE) },
    { who: 'sonF', t: T_KICK + 1.6, emotion: 'pain', amount: .6, look: () => headOf(sonE) },
    { who: 'sonF', t: T_KICK + 2.4, emotion: 'fury', amount: .6, look: () => headOf(sonE) },
    { who: 'yorick', t: .2, emotion: 'alarm', amount: .6, look: brawlCentre },
    { who: 'slythe', t: .2, emotion: 'fear', amount: .6, look: brawlCentre },
    { who: 'yorick', t: 9.0, emotion: 'alarm', amount: .8, look: brawlCentre },
    { who: 'slythe', t: 9.5, emotion: 'fear', amount: .75, look: brawlCentre },
    { who: 'yorick', t: S.slip + .6, emotion: 'resolve', amount: .7, look: () => P(-103, F + 1.5, 32) },
    { who: 'slythe', t: S.slip + .6, emotion: 'fear', amount: .6, look: () => P(-103, F + 1.5, 32) },
    { who: 'yorick', t: S.mount + 1.2, emotion: 'alarm', amount: .6, look: () => P(-130, F + 2, 32) },
    { who: 'slythe', t: S.mount + 1.2, emotion: 'alarm', amount: .6, look: () => P(-130, F + 2, 32) },
    { who: 'yorick', t: S.gallop, emotion: 'resolve', amount: .8, look: () => P(-170, F + 2, 32) },
    { who: 'slythe', t: S.gallop, emotion: 'resolve', amount: .6, look: () => P(-170, F + 2, 32) },
    // the flight (B-06): Yorick glances back at the brawl as he goes, Slythe's eyes on the horses; the FLASH: the three's smiles as they set the bricks (episode 3's)
    { who: 'yorick', t: E.YO + 1.3, emotion: 'fear', amount: .6, look: () => P(-100, F + 1.5, 34) },
    { who: 'yorick', t: E.YO + 2.1, emotion: 'fear', amount: .6, look: brawlCentre },
    { who: 'yorick', t: S.slip2, emotion: 'alarm', amount: .7, look: () => P(-103, F + 1.5, 32) },
    { who: 'slythe', t: S.slip + 1.2, emotion: 'fear', amount: .5, look: () => headOf(yorick) },
    { who: 'kaelen', t: S.flash - .05, emotion: 'smile', amount: .5, look: () => P(-4.4, F + .9, -2.5) },
    { who: 'slythe', t: S.sface, emotion: 'alarm', amount: .75, look: () => headOf(yorick) },
    { who: 'slythe', t: S.sface + 1.3, emotion: 'fear', amount: .6, look: () => P(-130, F + 1.6, 34) },
    { who: 'slythe', t: E.SL + 4.0, emotion: 'fear', amount: .4, look: () => P(-130, F + 2, 32) },
    { who: 'sorin', t: S.zcut - .2, emotion: 'resolve', amount: .85, look: () => P(-98, F + 1.8, 34) },
    { who: 'zane', t: S.zcut, emotion: 'calm', amount: .45, look: () => P(-98, F + 1.6, 33) },
    // 642 BC: the lords stern, Zane overawed, the sons each sulking his own way, the soldiers in ranks, then the cheer
    { who: 'sorin', t: S.gatein, emotion: 'calm', amount: .6, look: () => P(-100, F + 1.6, 34) },
    { who: 'sorin', t: E.HALT, emotion: 'resolve', amount: .45, look: () => headOf(sonA) },
    { who: 'sorin', t: E.TAKE1 + 1.0, emotion: 'resolve', amount: .5, look: () => headOf(zane) },
    { who: 'sorin', t: S.bow, emotion: 'resolve', amount: .55, look: () => P(-85.6, F + 1.2, 34) },
    { who: 'zane', t: S.gatein, emotion: 'alarm', amount: .3, look: () => P(-100, F + 1.6, 33) },
    { who: 'zane', t: S.hand2 + .8, emotion: 'calm', amount: .4, look: () => headOf(sorin) },
    { who: 'zane', t: S.bow, emotion: 'alarm', amount: .25, look: () => P(-85.6, F + 1.2, 33) },
    ...sulk.map(([who, emotion, amount], i) => ({ who, t: S.gatein + .1 + i * .05, emotion, amount, look: () => (who === 'sonA' ? sets.buckle.position.clone() : headOf(sonA)) })),
    ...sulk.map(([who, emotion, amount]) => ({ who, t: S.bow + .1, emotion: 'calm', amount: .35, look: () => P(-86.4, F + .3, 34) })),
    ...guards.map((g, i) => ({ who: 'g' + i, t: S.gatein, emotion: 'calm', amount: .5, look: () => P(-92, F + 1.5, 34) })),
    ...soldiers.map((q, i) => ({ who: 's' + i, t: S.gatein, emotion: 'resolve', amount: .3, look: () => P(-86, F + 1.6, 34) })),
    ...soldiers.map((q, i) => ({ who: 's' + i, t: year.cheerT(i) - .05, emotion: 'shout', amount: .85, look: () => headOf(sorin) })),
    ...soldiers.map((q, i) => ({ who: 's' + i, t: year.cheerT(i) + 1.9, emotion: 'smile', amount: .6, look: () => headOf(sorin) })),
  ],
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[1], emotion: 'fear', amount: .55, after: 'alarm', to: brawlCentre() },
    { ...LINES[2], emotion: 'fear', amount: .35, after: 'alarm', to: P(-103, F + 1.5, 32) }, { ...LINES[3], emotion: 'resolve', amount: .8, after: 'resolve', to: P(-96, F + 1.6, 34) }] });
const ROLL_MAX = 3 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();                    // (B-06: heads upright, roll capped at 3 degrees)
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 4; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .002) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
// every head stays upright (the user, 2026-12-18, the farmer's head of clip 1): a head pitched forward or back reads from a side lens as a head rolled over, so its pitch is held to 10 degrees (a nod or a turn is fine), except the kicked
// son's while he lies and gets up, and the court's while it bows (the bow is the heads going down, G20)
const PITCH_MAX = 10 * PI / 180, _pf = new T.Vector3();
const pitchOf = h => { _pf.set(0, 0, -1).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _pf.y))); };
function holdPitch(h) { for (let i = 0; i < 4; i++) { const r = pitchOf(h), over = r - Math.max(-PITCH_MAX, Math.min(PITCH_MAX, r)); if (Math.abs(over) < .003) return; const x0 = h.rotation.x; h.rotation.x = x0 - over; if (Math.abs(pitchOf(h)) > Math.abs(r)) h.rotation.x = x0 + over; } }
const F_DOWN = [T_KICK - .1, T_KICK + (lie + 6 + 10 + 24) * DT], BOWERS = new Set([...Object.keys(year.BOW)]);
function applyFaces(t) {
  const on = Object.keys(actors).filter(n => actors[n].visible);
  for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 });
  for (const n of on) if (actors[n].head) { holdRoll(actors[n].head); if (!(n === 'sonF' && t > F_DOWN[0] && t < F_DOWN[1]) && !(BOWERS.has(n) && t > S.bow)) holdPitch(actors[n].head); }
}

// ================================================================== the scene
const directors = { goldport: t => { pose('x', t); applyFaces(t); }, chambers: t => { pose('x', t); applyFaces(t); } };

// ================================================================== the lenses (the camera skill's own calls: fixed lenses with a slow push on every hold, fewSharp on the lit group, the mount's two from clip02/mount.js)
// the kick's lens: square to the line of the kick, on the south side, at the middle of the two
const KM = { x: (G_K.x + VM.x) / 2, z: (G_K.z + VM.z) / 2 }, KP = [-LINE[1], LINE[0]], KS = KP[1] > 0 ? 1 : -1;
const KL = [LINE[1], -LINE[0]], kickPos = V(KM.x + KL[0] * 5.2 - LINE[0] * 1.8, F + 1.35, KM.z + KL[1] * 5.2 - LINE[1] * 1.8), kickLook = V(KM.x + LINE[0] * .5, F + 1.0, KM.z + LINE[1] * .5);
// the kick's lens starts near the two and draws back and across as he is thrown, so he stays whole in the frame, flat on his back, then rising
const LAND = kicked.spot, KMID = { x: (G_K.x + LAND[0]) / 2, z: (G_K.z + LAND[1]) / 2 };
const farPos = V(KMID.x + KL[0] * 7.0, F + 1.5, KMID.z + KL[1] * 7.0), farLook = V(KMID.x, F + .8, KMID.z);
const kickCam = t => { const u = sm01((t - T_KICK + .35) / .85); return { pos: kickPos.clone().lerp(farPos, u), look: kickLook.clone().lerp(farLook, u), fov: 34 + 8 * u }; };
const gate = t => { const [gx, gz] = W2(-173.5, 36.8), s = MT.paths.pYo.sample(Math.max(t, S.gate)); return { pos: V(gx, F + 1.55, gz), look: V(s.x, F + 1.8, s.z), fov: 40 }; };
// the mount's lens (B-06: Slythe speaks as they run, both faces to it): from the west, off the lane, looking at the two horses, panning with the riders once they are away
const MLENS = P(-99.5, F + 1.7, 25.0), MLOOK0 = P(-102.5, F + 1.2, 35.5);
const mountCam = t => { const a = MT.paths.pYo.sample(Math.max(t, MT.times.goY)), b = MT.paths.pSl.sample(Math.max(t, MT.times.goS ?? MT.times.goY)), k = clamp((t - MT.times.goY + .2) / 1.8), e = k * k * (3 - 2 * k);
  return { pos: MLENS, look: MLOOK0.clone().lerp(V((a.x + b.x) / 2, F + 1.45, (a.z + b.z) / 2), e), fov: 50 }; };   // (the men run toward it, the riders pass it going west)
const heroBase = fixed(year.lens.hero.pos, year.lens.hero.look, year.lens.hero.fov, year.lens.hero.rate, S.hero);
const CAMS = {
  wide: few(fixed(P(-76, F + 3.0, 22), P(-90, F + 1.2, 38), 42, .035, S.wide), [sonA, sonB, sonC, sonD, sonE]),
  buckle: few(fixed(P(-86.4, F + 1.4, 31.7), P(-86.4, F + 1.2, 29.0), 28, .004, S.buckle), [() => sets.buckle.position.clone()]),
  wrestle: few(fixed(P(-86.4, F + 1.5, 32.4), P(-86.4, F + 1.3, 29.0), 36, .012, S.wrestle), [sonA, sonB]),
  brawl: few(fixed(P(-80.0, F + 1.6, 44.8), P(-82.2, F + 1.4, 37.8), 36, .01, S.brawl), [sonC, sonD]),
  kick: few(kickCam, [sonE, sonF]),
  slip: few(fixed(P(-104, F + 1.55, 41.2), P(-97.2, F + 1.45, 38.6), 34, .008, S.slip), [yorick, slythe]),
  flash: flash.lens,
  slip2: few(t => ({ pos: P(-103.4, F + 1.5, 40.2), look: headOf(yorick).add(V(0, -.08, 0)), fov: 30 }), [yorick, slythe]),
  sface: few(t => { const p = slythe.position, y = slythe.rotation.y, fw = V(-Math.sin(y), 0, -Math.cos(y)), rt = V(Math.cos(y), 0, -Math.sin(y)); return { pos: V(p.x, F + 1.55, p.z).addScaledVector(fw, 2.5).addScaledVector(rt, .45), look: V(p.x, F + 1.6, p.z), fov: 32 }; }, [slythe]),   // (B-06b: Slythe's face, the lens going ahead of him as he walks toward it)
  mount: few(mountCam, [yorick, slythe]),
  gallop: few(MT.gallopCam, [yorick, slythe]),
  gate: few(gate, [yorick, slythe]),
  // 642 BC (clip02/year.js): the column in at the gate, on the march toward the lens, the sons kneeling, the buckle's two hand-overs, the bow, the book to the sky, the cheer
  gatein: few(fixed(year.lens.gatein.pos, year.lens.gatein.look, year.lens.gatein.fov, year.lens.gatein.rate, S.gatein), [() => headOf(sorin), zane, soldiers[0], soldiers[1]]),
  column: few(t => year.colCam(t), [sorin, zane, soldiers[0], soldiers[1]]),
  kneel: few(fixed(year.lens.kneel.pos, year.lens.kneel.look, year.lens.kneel.fov, year.lens.kneel.rate, S.kneel), [sonE, sonA, sonB, sonD]),
  hand1: few(fixed(year.lens.hand1.pos, year.lens.hand1.look, year.lens.hand1.fov, year.lens.hand1.rate, S.hand1), [sonA, sorin]),
  hand2: few(fixed(year.lens.hand2.pos, year.lens.hand2.look, year.lens.hand2.fov, year.lens.hand2.rate, S.hand2), [sorin, zane]),
  bow: few(fixed(year.lens.bow.pos, year.lens.bow.look, year.lens.bow.fov, year.lens.bow.rate, S.bow), [sonE, sonA, sonB, sonD]),
  zcut: few(fixed(year.lens.zcut.pos, year.lens.zcut.look, year.lens.zcut.fov, year.lens.zcut.rate, S.zcut), [zane, sorin]),
  hero: few((t, k) => { const c = heroBase(t, k), u = sm01((t - (E.SO + 6.5)) / 1.5); if (u <= 0) return c; return { ...c, pos: c.pos.clone().lerp(c.look, .25 * u), look: c.look.clone().add(V(0, .15 * u, 0)), fov: c.fov * (1 - .1 * u) }; }, [sorin]),   // (the hold, then a slow push-in on "Me!")
  cheer: few(fixed(year.lens.cheer.pos, year.lens.cheer.look, year.lens.cheer.fov, year.lens.cheer.rate, S.cheer), [soldiers[0], soldiers[1], soldiers[2], soldiers[3]]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural day (N1), each shot naming its subject
const SUBJ = { gatein: [sorin, zane], column: [sorin, zane], kneel: [sonA, sonE, sonB], hand1: [sonA, sorin], hand2: [sorin, zane], bow: [sonA, sonE, sonB], hero: [sorin], zcut: [zane, sorin], sface: [slythe], cheer: [soldiers[0], soldiers[1], soldiers[2]], flash: flash.THREE, slip2: [yorick, slythe], wide: [sonA, sonB, sonC, sonD, sonE, sonF], wrestle: [sonA, sonB], buckle: [sonA, sonB], brawl: [sonC, sonD], kick: [sonE, sonF], slip: [yorick, slythe], mount: [yorick, slythe], gallop: [yorick, slythe], gate: [yorick, slythe] };
const CLOSE = ['wrestle', 'buckle', 'brawl', 'kick', 'slip', 'slip2', 'sface', 'hand1', 'hand2', 'zcut', 'hero'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flash' ? sets.night.look({ subject: flash.THREE }) : { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));

// ---- the captions on first sight (rule 16: the place and year; Yorick and Slythe; English and Chinese)
const CAPTIONS = [[.4, 3.7, 'Goldport, Qi  ·  643 BC', '齐国，临淄  ·  公元前六四三年'], [S.slip + .3, S.slip2 + 1.3, 'Yorick  ·  the cook', '易牙（厨子）'], [S.sface + .15, S.sface + 2.3, 'Slythe  ·  the courtier', '竖刁（内侍）'],
  [S.gatein + .3, S.gatein + 3.0, 'Goldport, Qi  ·  642 BC', '齐国，临淄  ·  公元前六四二年'], [S.column + .25, S.column + 2.55, 'Sorin  ·  Duke of Sorrel', '宋襄公'], [S.hand2 + .1, S.hand2 + 1.9, 'Zane  ·  Haldor\'s heir', '公子昭（齐孝公）']];   // (B-06b: drawn top left, never on the subtitle row)
function overlay(ink, t) {
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b && !(t >= S.flash && t < S.slip2)) {
    const k = clamp(Math.min((t - a) / .5, (b - t) / .5)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 402, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { year, flash, cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { kickKeys, pose, applyFaces, headOf, F, stage, sets, MT, pairCD, pairEF, stE, stF, fAt, kicked, LINE, VM, G_K, G_S, wrestle, T_KICK, T0K, yorick, slythe, sonA, sonB, sonC, sonD, sonE, sonF } });
