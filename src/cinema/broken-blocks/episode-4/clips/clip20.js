import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeHallWorld, hallBodies, KIT_PROPS, strip, ST, W2, F, SEAT, MK } from './copperHall.js';
import { makeMountain, makeDust, stripTrees, FAR } from './clip20/scenery.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip20/timeline.js';
import { MIX, makeSound } from './clip20/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 20 (III.1c, Copper Keep's hall by day, the rewards, Jorah's empty place, the window, 633 BC), the speed process, 2026-12-20, on the shared module copperHall.js (day: the sun west through the openings of the west wall, the hearth low): the companions stand in a line, one place empty (FACE S5);
// Caspian hands each his reward, an emerald to Hugh and a sword to Xavier (ARM G6-G7: the held out, the taken; the emerald and the gold are the game's items, the sword is held as cast.html holds one, head end up), and walks on to the empty place with the third reward still
// in his hand; Hugh tells him gently (ep4-hugh-jorah; under "gone to the mountains with his mother" the CUTAWAY: a far mountain path at dawn, two small figures climbing); Caspian's reaction is held (FACE S3b) and he walks through the window's light to the sill and
// looks out at the far blue mountains with his hand over his eyes (ARM G5, the shade; CAMERA S14: the tilted push-in); ep4-ca-jorah. The window's light is a declared source and no wash: the sun at 25 degrees, the face exposed. Hand-made (INVENTIONS I-43): Jorah's mountain
// and its range, the dust in the shaft of light. Arms at rest unless the story names the move: the gifts, the take, the walk to the window and the hand over the eyes.
const world = await makeHallWorld({ day: true, windows: [{ z: [7, 9], y: [F + 1, F + 3] }], skySun: [.55, .62, .25] });
const { stage } = world;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, F + y, z));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];

// ------------------------------------------------------------------ the cast
const mk = async (id, name) => { const f = await K.makeFigure(id, { name }); strip(f, KIT_PROPS); return f; };
const [caspian, hugh, xavier, rA, rB, jorah, mother] = await Promise.all([mk('caspian', 'caspian'), mk('hugh', 'hugh'), mk('xavier', 'xavier'), mk('jinRider0', 'riderA'), mk('jinRider0', 'riderB'), mk('jorah', 'jorah'), mk('farmer', 'mother')]);
for (const f of [caspian, hugh, jorah, mother]) K.robeWalking(f);
const cast = { caspian, hugh, xavier, rA, rB, jorah, mother, all: [caspian, hugh, xavier, rA, rB, jorah, mother] };
for (const f of [rA, rB]) { const h = f.head?.getObjectByName('hood'); if (h) h.visible = false; }
const mount = makeMountain(stage), dust = makeDust(stage.scene);
mother.scale.setScalar(.94);

// the rewards: the sword in the hand (the game's iron sword, head end up), the emerald and the gold as the game's items, free props over the hand, their flat faces to the lens
const swordC = await createMinecraftSword(caspian.handR, 'iron_sword', { hand: 'R' }), swordX = await createMinecraftSword(xavier.handR, 'iron_sword', { hand: 'R' });
const swordMat = [swordC, swordX]; swordC.visible = swordX.visible = false;
async function item(name, id, length) {
  const spr = await createMinecraftSword(null, id, { length, depth: .05, metalness: .15, roughness: .45 });
  const g = new T.Group(); g.name = name; g.add(spr); stage.scene.add(g); g.updateMatrixWorld(true);
  spr.position.sub(new T.Box3().setFromObject(spr).getCenter(V(0, 0, 0)));
  const d = V(); g.visible = false;
  return { g, face(toward) { d.copy(toward).sub(g.position); d.y = 0; if (d.lengthSq() < 1e-6) d.set(1, 0, 0); g.rotation.set(0, Math.atan2(-d.z, d.x), 0); } };
}
const emerald = await item('the emerald', 'emerald', .3), ingot = await item('the gold', 'gold_ingot', .22);
const camPos = () => stage.camera.position;
const HOLD = V(0, .13, 0);
const handPt = (f, out = V()) => { f.handR.getWorldPosition(out); return out.add(HOLD); };

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip20', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The empty place', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.gap + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast: cast.all, audioDir: K.AUDIO_DIR });
const B = hallBodies({ act, cast: { caspian, george: hugh, court: [rA, rB, xavier] } });

// ------------------------------------------------------------------ the marks (copperHall's coordinates): the line faces south at z 8.6, Caspian north of it at z 10.2
const LZ = 8.7, CZ = 10.0, XH = -3.2, XX = -4.8, XG = -6.4, SOUTH = PI, NORTH = 0;
const LINE = { rA: [0, LZ], rB: [-1.6, LZ], hugh: [XH, LZ], xavier: [XX, LZ] };
const wp = (t, x, z, o) => [t, ...W2(x, z), ...(o ? [o] : [])];
const SILL = [-12.9, 8.5];
const CR = route([wp(-1, XH, CZ, { yaw: NORTH }), wp(E.WALK1[0], XH, CZ), wp(E.WALK1[1], XX, CZ, { yaw: NORTH }), wp(E.WALK2[0], XX, CZ), wp(E.WALK2[1], XG, CZ, { yaw: NORTH }), wp(E.WALKW[0], XG, CZ), wp(E.WALKW[0] + 2.0, -9.6, 9.5), wp(E.WALKW[1], SILL[0], SILL[1], { yaw: PI / 2 }), wp(END, SILL[0], SILL[1])], { leg: caspian, accel: .3, turnTime: .5 });

// the cutaway: Jorah and his mother climb the winding path up the NEAR mountain's east slope (the game's terrain, mount.js), a step a second, he a little ahead
const U0 = 60, VCL = .85, T0 = S.path - 1.5;                           // metres up the path where they are at T0; their speed
const climb = lag => route(Array.from({ length: 27 }, (_, i) => { const t = T0 + i, w = mount.walk(U0 - lag + VCL * (t - T0)); return [t, w.x, w.z, { yaw: w.yaw }]; }), { leg: .6, accel: .3, turnTime: .5 });
const CJ = climb(0), CM = climb(1.6);
const pathFig = (f, w, t) => { const y = mount.groundY(w.x, w.z); act(f, { ...w, y }, t, { ...B.upper(B.REST), y }); f.updateMatrixWorld(true); };
const PW = mount.walk(U0 + 1.2), PWY = mount.groundY(PW.x, PW.z);

// ------------------------------------------------------------------ the gestures
const pc = G.perform(caspian), ph = G.perform(hugh), px = G.perform(xavier);
const MEET = P(XH, 1.1, 9.35), MEETX = P(XX, 1.1, 9.35);
const framesOf = (a, b) => Math.round((b - a) * FPS);
const holdR = (p, a, b, from = false) => p.add(a, { R: [from ? { f: 0, rest: true } : { f: 0, arm: CARRY }, { f: 8, arm: CARRY, ease: 'inout' }, { f: framesOf(a, b), arm: CARRY }] });
holdR(pc, -1.5, E.G1 - .05);                                                                                                                               // the emerald at his chest
const mT1 = ph.add(E.T1, G.take(hugh, { side: 'R', at: MEET, off: [0, 0, .06], wait: 5, lean: .05, look: () => headOf(caspian) }));                              // ARM G6: Hugh takes it
const mG1 = pc.add(E.G1, G.give(caspian, { side: 'R', to: MEET, wait: Math.round((E.T1 + 16 / FPS - E.G1) * FPS) - 11, lean: .05, look: () => headOf(hugh) })); // ARM G7: it is held out, then let go
holdR(pc, mG1.end + .1, E.G2 - .05, true);                                                       // the sword at his chest
const mT2 = px.add(E.T2, G.take(xavier, { side: 'R', at: MEETX, off: [0, 0, .06], wait: 5, lean: .05, look: () => headOf(caspian) }));
ph.add(mT1.end, { R: [{ f: 0, arm: CARRY }, { f: 2400, arm: CARRY }] });                                                                        // (Hugh keeps it at his chest)
const mG2 = pc.add(E.G2, G.give(caspian, { side: 'R', to: MEETX, wait: Math.round((E.T2 + 16 / FPS - E.G2) * FPS) - 11, lean: .05, look: () => headOf(xavier) }));
px.add(mT2.end, { R: [{ f: 0, arm: CARRY }, { f: 2400, arm: CARRY }] });                                                                        // (Xavier keeps the sword at his chest, head end up)
const H3 = mG2.end + .15;
pc.add(H3, { R: [{ f: 0, rest: true }, { f: 8, arm: CARRY, ease: 'inout' }, { f: framesOf(H3, E.PUT), arm: CARRY }, { f: framesOf(H3, E.PUT) + 12, rest: true, ease: 'inout' }] });         // the third reward at his chest, put away at the cut
const MOUNT = () => P(FAR.at[0], 120, FAR.at[2]);
const mShade = pc.add(E.SHADE, G.shade(caspian, { side: 'R', at: MOUNT, hold: Math.round((END - E.SHADE) * FPS) + 30, scan: .05 }));                           // ARM G5: the hand over his eyes

function itemsAt(t) {
  const inH = t < mG1.taken, inC2 = t >= mG1.end + .05 && t < mG2.taken, inX = t >= mG2.taken, inC3 = t >= H3 && t < E.PUT;
  emerald.g.visible = t >= -2; ingot.g.visible = inC3;
  // the emerald: Caspian's hand until Hugh has it, then Hugh's
  if (inH) handPt(caspian, emerald.g.position); else handPt(hugh, emerald.g.position);
  emerald.face(camPos());
  swordC.visible = inC2; swordX.visible = inX;
  if (inC3) { handPt(caspian, ingot.g.position); ingot.face(camPos()); }
}

// ------------------------------------------------------------------ the bodies
const idle = { hugh: B.live(231, undefined, .03, ['glance']), xavier: B.live(232, undefined, .03, ['glance']), rA: B.live(233, undefined, .035, ['glance', 'adjust']), rB: B.live(234, undefined, .04, ['glance', 'adjust']) };
function poseHall(t) {
  { const w = CR(t), i = B.idle.caspian(t); act(caspian, { ...w, y: F }, t, pc.pose(t, { ...w, y: F }, { ...i, y: F })); caspian.updateMatrixWorld(true); }
  { const w = B.m(...LINE.hugh, SOUTH); act(hugh, w, t, ph.pose(t, w, { ...idle.hugh(t), y: F })); hugh.updateMatrixWorld(true); }
  { const w = B.m(...LINE.xavier, SOUTH); act(xavier, w, t, px.pose(t, w, { ...idle.xavier(t), y: F })); xavier.updateMatrixWorld(true); }
  for (const [f, key, i] of [[rA, 'rA', 0], [rB, 'rB', 1]]) { const w = B.m(...LINE[key], SOUTH + (i ? .05 : -.04)); act(f, w, t, { ...idle[key](t), y: F }); f.updateMatrixWorld(true); }
  pathFig(jorah, CJ(t), t); pathFig(mother, CM(t), t);
  itemsAt(t); dust.update(t); world.flicker(t);
}

// ------------------------------------------------------------------ the faces: each in the line its own
const HOPE = { lidU: .2, lidL: .15, browY: .35, browTilt: -8, smile: .4, mouthW: 2.0, headRoll: 0 };                         // Hugh: moved, the old uncle's pride
const PROUD = { lidU: .3, lidL: .2, browY: -.25, browTilt: 6, smile: .3, mouthW: 2.2, headPitch: -.04, headRoll: 0 };        // Xavier: the soldier's
const STOIC = { lidU: .32, lidL: .1, browY: -.2, browTilt: 3, smile: -.05, mouthW: 1.85, headRoll: 0 };                      // a rider: steady
const EAGER = { lidU: .1, lidL: .05, browY: .3, browTilt: -3, smile: .12, mouthW: 1.95, headRoll: 0 };                       // the other: eager, hoping he is next
const SOFT = { lidU: .24, lidL: .2, browY: .32, browTilt: -9, smile: .06, mouthW: 1.8, headRoll: 0, headPitch: .03 };         // Hugh gentle with the news
const GRAVE = { lidU: .36, lidL: .2, browY: .2, browTilt: -6, smile: -.25, mouthW: 1.75, headRoll: 0, headPitch: .06 };       // Xavier, the gap's weight
const REACT = { lidU: .3, lidL: .12, browY: .55, browTilt: -12, smile: -.28, mouthW: 1.7, headRoll: 0, headPitch: .08 };      // FACE S3b: the duke, held, hurt
const QUIET = { lidU: .34, lidL: .22, browY: -.05, browTilt: 4, smile: -.12, mouthW: 1.8, headRoll: 0 };                       // against the light, quiet
const caspHead = () => headOf(caspian), hHead = () => headOf(hugh), xHead = () => headOf(xavier), gapPt = () => P(XG, 1.45, LZ), mtnPt = () => MOUNT();
const faceActors = { caspian, hugh, xavier, rA, rB };
const BEATS = [
  ['caspian', 0, 'calm', .55, hHead], ['caspian', E.T1 + .3, 'calm', .65, hHead], ['caspian', E.T2 + .3, 'calm', .65, xHead], ['caspian', S.toGap + .6, 'thinking', .5, gapPt], ['caspian', S.gap, REACT, .35, gapPt], ['caspian', S.hughA, 'listening', .6, hHead],
  ['caspian', S.hughB + .5, REACT, .55, hHead], ['caspian', S.casReact, REACT, .9, hHead], ['caspian', E.WALKW[0] + .3, 'thinking', .6, mtnPt], ['caspian', S.winB - .2, QUIET, .85, mtnPt], ['caspian', S.mtn + 1.5, QUIET, .9, mtnPt], ['caspian', S.faceEnd, REACT, .55, mtnPt],
  ['hugh', 0, 'calm', .5, caspHead], ['hugh', E.T1, HOPE, .85, () => emerald.g.position], ['hugh', E.T1 + 1.0, HOPE, .9, caspHead], ['hugh', S.toGap, 'calm', .6, caspHead], ['hugh', S.hughA - .1, SOFT, .85, caspHead], ['hugh', S.hughB, SOFT, .8, caspHead], ['hugh', S.casReact, SOFT, .6, caspHead],
  ['xavier', 0, STOIC, .7, caspHead], ['xavier', E.T2, PROUD, .9, () => swordX.getWorldPosition(V())], ['xavier', E.T2 + 1.2, PROUD, 1, caspHead], ['xavier', S.toGap + .8, 'calm', .6, gapPt], ['xavier', S.gap, GRAVE, .8, gapPt], ['xavier', S.hughB, GRAVE, .7, caspHead],
  ['rA', 0, STOIC, .8, caspHead], ['rA', S.gap, 'doubt', .5, gapPt], ['rA', S.hughA, STOIC, .7, hHead],
  ['rB', 0, EAGER, .8, caspHead], ['rB', E.T1 + .2, EAGER, .9, () => emerald.g.position], ['rB', S.gap, 'fear', .3, gapPt], ['rB', S.hughB, SOFT, .6, hHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', hugh: 'calm', xavier: STOIC, rA: STOIC, rB: EAGER }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: SOFT, amount: .85, after: SOFT, look: caspHead }, { ...LINES[1], emotion: QUIET, amount: .85, after: QUIET, look: mtnPt }] });
function applyFaces(t) {
  const on = Object.keys(faceActors);
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { hall: t => { poseHall(t); applyFaces(t); } };
poseHall(0);

// ------------------------------------------------------------------ the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const L = (shot, pos, look, fov, rate = .008) => fixed(P(pos[0], pos[1], pos[2]), P(look[0], look[1], look[2]), fov, rate, S[shot]);
const tilt = (cam, from, r0, rate) => (t, k) => ({ ...cam(t, k), roll: r0 + rate * (t - from) });          // CAMERA S14: the horizon leaning further as the lens pushes in
const pt = f => () => headOf(f);
const CAMS = {
  wide: few(L('wide', [3.5, 2.3, 15.6], [-4.2, 1.2, 9.2], 46, .003), [caspian, hugh, xavier]),
  giveHugh: few(L('giveHugh', [-8.6, 1.55, 12.2], [-3.4, 1.3, 9.5], 26, .002), [() => emerald.g.position], { behind: 6, share: .04, soft: .3 }),
  hughF: few(L('hughF', [-.2, 1.62, 11.4], [-3.2, 1.58, 8.7], 15, .005), [hugh]),
  giveX: few(L('giveX', [-9.4, 1.5, 9.5], [-4.8, 1.3, 9.35], 24, .002), [() => (swordX.visible ? swordX.getWorldPosition(V()) : swordC.getWorldPosition(V()))], { behind: 6, share: .04, soft: .3 }),
  xavF: few(L('xavF', [-2.9, 1.65, 12.2], [-4.8, 1.65, 8.7], 17, .006), [xavier]),
  toGap: few(L('toGap', [-9.4, 1.5, 11.6], [-5.6, 1.3, 9.4], 30, .006), [caspian, xavier]),
  gap: few(L('gap', [-3.0, 1.6, 14.6], [-5.0, 1.3, 9.0], 30, .004), [caspian, xavier]),
  hughA: few(L('hughA', [-3.8, 1.6, 12.4], [-3.2, 1.6, 8.6], 19, .006), [hugh]),
  path: few(fixed(V(PW.x + 20, PWY + 12, PW.z + 15), V(PW.x - 4, PWY + 4, PW.z - 2), 32, .002, S.path), [jorah, mother], { behind: 6, share: .5, soft: 1 }),
  hughB: few(L('hughB', [-5.8, 1.6, 10.9], [-3.2, 1.6, 8.6], 18, .006), [hugh]),
  casReact: few(L('casReact', [-6.4, 1.6, 6.4], [-6.4, 1.6, 10.2], 17, .006), [caspian]),
  walkW: few(L('walkW', [-9.0, 1.6, 13.4], [-9.4, 1.4, 9.3], 34, .004), [caspian]),
  winA: few(L('winA', [-18.0, 1.7, 8.6], [-12.4, 1.7, 8.5], 28, .006), [caspian]),
  winB: few(tilt(L('winB', [-17.4, 1.72, 8.6], [-12.9, 1.72, 8.5], 21, .01), S.winB, .02, .012), [caspian]),
  mtn: L('mtn', [-12.7, 1.72, 8.5], [FAR.at[0], 135, FAR.at[2]], 26, .003),
  faceEnd: few(tilt(L('faceEnd', [-17.0, 1.72, 8.6], [-12.9, 1.72, 8.5], 17, .012), S.winB, .02, .012), [caspian]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15 || stage.camera.far !== (shot.name === 'mtn' ? 5000 : 700)) { stage.camera.near = .15; stage.camera.far = shot.name === 'mtn' ? 5000 : 700; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [caspian, hugh, xavier], giveHugh: [hugh, caspian], hughF: [hugh], giveX: [xavier, caspian], xavF: [xavier], toGap: [caspian], gap: [caspian], hughA: [hugh], path: null, hughB: [hugh], casReact: [caspian], walkW: [caspian], winA: [caspian], winB: [caspian], mtn: null, faceEnd: [caspian] };
const CLOSE = ['giveHugh', 'hughF', 'giveX', 'xavF', 'toGap', 'gap', 'hughA', 'hughB', 'casReact', 'walkW', 'winA', 'winB', 'faceEnd'];
const SHARP = { close: 0, medium: 0, wide: 0, far: 0 };   // (the landscape shots: no lens blur)
const litShots = world.night.rig.shots(shots.map(sh => ({ ...sh, look: (look => (sh.name === 'mtn' ? { ...look, blur: SHARP, key: { ...look.key, intensity: (look.key?.intensity ?? 3) * .42 }, air: { ...look.air, strength: 0 }, grade: { ...look.grade, saturation: 1.3, contrast: 1.12 } } : sh.name === 'path' ? { ...look, blur: SHARP } : look))(world.lookOf({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), exposure: sh.name.startsWith('give') ? 1.3 : sh.name === 'mtn' ? .8 : null, wide: sh.name === 'wide' || sh.name === 'mtn' || sh.name === 'path' })) })));

compactCast(cast.all, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 420, ...MIX, ...opts });
stripTrees();                                                       // (the hall's own land is made in the mount: no savanna trees to hide the window's horizon)
await director.mount({ shots: litShots, light: (site, t) => world.light(), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast: cast.all, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, poseHall, applyFaces, headOf, F, stage, world, cast, CAMS, B, pc, ph, px, mG1, mG2, mT1, mT2, mShade, emerald, ingot, mount, dust } });
