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
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeHallWorld, makeHallCast, makeBook, hallBodies, ST, W2, F, SEAT, MK, YAW, LENS } from './copperHall.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip18/timeline.js';
import { MIX, makeSound } from './clip18/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 18 (III.1a, Copper Keep's hall, George's grudge book, 633 BC), the speed process, 2026-12-19, on the shared module copperHall.js (clip 20 uses it too): Caspian, Duke of Jin, white-bearded by the hearth; old George walks in the length of the hall with
// a fat book (the game's written book) and holds it out with a dry question; the old court waits uneasy outside the doors (CUTAWAY under "Half the court"); Caspian takes the book (ARM G6), weighs it, and tosses it underhand into the hearth's fire (G11,
// shot from the south, the side away from his right hand); it lands on the coals and burns; he answers firm (FACE S3c) and George's dry face nods slowly. Arms at rest except the ones the story names: the book carried and held out, taken, weighed, tossed.
const world = await makeHallWorld({ day: true });
const { stage } = world;
const cast = await makeHallCast();
const { caspian, george, court } = cast;
const book = await makeBook(stage.scene);
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, F + y, z));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip18', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The grudge book', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.gOTS + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast: cast.all, audioDir: K.AUDIO_DIR });
const B = hallBodies({ act, cast });

// ================================================================== the walk, the arm moves, the book
const GM = MK.george, GA = YAW.george;
const wp = (t, x, z, o) => [t, ...W2(x, z), ...(o ? [o] : [])];                                                                // (the route is in the world's coordinates)
const GE = route([wp(-3.0, MK.gStart[0], MK.gStart[1], { yaw: 0 }), wp(3.4, -.2, 8.2), wp(E.ARRIVE, GM[0], GM[1], { yaw: GA }), wp(END, GM[0], GM[1])], { leg: george, accel: .3, turnTime: .5 });
const GIVEPT = P(-6.62, 1.1, 3.8), COAL = P(MK.fire[0], .52, MK.fire[1]);
const pg = G.perform(george), pc = G.perform(caspian);
pg.add(-3.5, { R: [{ f: 0, arm: CARRY }, { f: Math.round((E.GIVE + 3.5) * FPS) - 2, arm: CARRY }] });                                                                      // the book carried at his chest (from the first frame)
const mGive = pg.add(E.GIVE, G.give(george, { side: 'R', to: GIVEPT, wait: Math.round((E.TAKE + 16 / FPS - E.GIVE) * FPS) - 11, lean: .06, look: () => headOf(caspian) }));    // held out on "Whose name goes first?", let go as he takes it
const mTake = pc.add(E.TAKE, G.take(caspian, { side: 'R', at: GIVEPT, off: [0, 0, .06], wait: 5, lean: .06, look: () => headOf(george) }));                                   // ARM G6: the take
pc.add(E.WEIGH, { R: [{ f: 0, arm: CARRY }, { f: 9, arm: [.02, -.34, .6], ease: 'inout', bow: .06 }, { f: 19, arm: [.02, -.62, .46], ease: 'inout', bow: .06 }, { f: 29, arm: [.02, -.36, .58], ease: 'inout', bow: .06 }, { f: 38, arm: CARRY, ease: 'inout' }],
  body: [{ f: -3, v: {} }, { f: 10, v: { lookAmt: .5, look: () => book.g.position }, ease: 'inout' }, { f: 36, v: { lookAmt: .5, look: () => book.g.position } }, { f: 44, v: {}, ease: 'inout' }] });         // he weighs it, looking at it
const mToss = pc.add(E.TOSS, G.toss(caspian, { side: 'R', at: COAL, tempo: 1 }));                                                                                           // ARM G11: the underarm toss
const REL = mToss.release, LAND = E.LAND ?? REL + .55, FLY = LAND - REL;
let REL_AT = null;
const camPos = () => stage.camera.position;
const HOLD = V(0, .13, 0);
const handPt = (f, out = V()) => { f.handR.getWorldPosition(out); return out.add(HOLD); };
function bookAt(t) {
  const g = book.g;
  if (t < mTake.taken) { handPt(george, g.position); book.face(camPos()); book.char(0); }
  else if (t < REL) { handPt(caspian, g.position); book.face(camPos()); book.char(0); }
  else if (t < LAND) { if (!REL_AT) handPt(caspian, g.position); else G.flight(REL_AT, COAL, { time: FLY }).at(t - REL, g.position); book.face(camPos(), 0, (t - REL) * 11); book.char(0); }
  else {
    const k = smooth(LAND + .3, LAND + 3.2, t); g.position.copy(COAL).add(V(0, .03 + .02 * Math.sin(t * 17), 0)); book.lay(.5);  book.char(k);
  }
}
// the flames the book starts on the coals
const flames = Array.from({ length: 8 }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(.08, .12, .08), new T.MeshBasicMaterial({ color: i % 3 ? 0xe04a10 : 0xe8801a, transparent: true, opacity: .4 })); m.visible = false; stage.scene.add(m); return { m, i }; });
function flameAt(t) {
  const k = smooth(LAND - .05, LAND + .45, t) * (1 - .55 * smooth(LAND + 2.2, LAND + 5, t));
  for (const { m, i } of flames) { m.visible = k > .02; const a = i * 2.4 + t * .4, r = .17 + .08 * (i % 4) / 3; m.position.set(COAL.x + Math.cos(a) * r, COAL.y + .1 + .08 * k * (.6 + .4 * Math.sin(t * 13 + i * 2.1)), COAL.z + Math.sin(a) * r); m.scale.set(.7 + .5 * (i % 3), .6 + 1.3 * k * (.7 + .3 * Math.sin(t * 9 + i)), .7 + .5 * ((i + 1) % 3)); m.rotation.y = a; }
  return k;
}

// ================================================================== the bodies
const yawC = t => YAW.caspian - (PI / 4) * smooth(E.LAND + .3, E.LAND + 1.3, t);                                             // he turns in his chair to George for his answer
function poseHall(t) {
  { const yc = yawC(t), w = B.m(...MK.caspian, yc); B.seat(caspian, MK.caspian, yc, t, pc.pose(t, w, { ...B.idle.caspian(t), sit: true, seat: SEAT, y: F })); }
  { const w = GE(t), idle = B.idle.george(t); act(george, { ...w, y: F }, t, pg.pose(t, { ...w, y: F }, { ...idle, y: F })); george.updateMatrixWorld(true); }
  court.forEach((c, i) => { const [x, z] = MK.courtiers[i], w = B.m(x, z, YAW.courtiers[i]); act(c, w, t, { ...B.idle.court[i](t), y: F }); c.updateMatrixWorld(true); });
  bookAt(t); const k = flameAt(t); world.flicker(t, k);
}

// ================================================================== faces
const DRY = { lidU: .36, lidL: .12, browY: -.08, browTilt: 4, smile: -.06, mouthW: 1.85, headRoll: 0 };                    // FACE S9: the old champion, dry and weary
const NODD = { ...DRY, lidU: .42, browY: .05, smile: .25, headPitch: .3 };                                                     // the slow approving nod: eyes down and the head with them
const FIRM = { lidU: .24, lidL: .2, browY: -.3, browTilt: 8, smile: -.02, mouthW: 2.0, headRoll: 0 };                         // FACE S3c: the duke, firm
const UNEASY = { lidU: .12, lidL: .06, browY: .45, browTilt: -10, smile: -.3, mouthW: 1.7, headRoll: 0, headPitch: .04 };
const caspHead = () => headOf(caspian), gHead = () => headOf(george), doorPt = () => P(0, 1.5, 20), firePt = () => COAL;
const faceActors = { caspian, george, court0: court[0], court1: court[1], court2: court[2] };
const BEATS = [
  ['caspian', 0, 'calm', .55, doorPt], ['caspian', S.cas, 'notice', .45, doorPt], ['caspian', S.gWalk, 'calm', .6, gHead], ['caspian', S.gIn + .4, 'calm', .7, gHead], ['caspian', E.TAKE, 'thinking', .5, () => book.g.position],
  ['caspian', E.WEIGH + .1, 'thinking', .7, () => book.g.position], ['caspian', E.TOSS - .2, FIRM, .55, firePt], ['caspian', E.LAND + .2, FIRM, .8, firePt], ['caspian', S.casFirm - .1, FIRM, .9, gHead],
  ['george', 0, DRY, .6, firePt], ['george', S.gIn, DRY, .8, caspHead], ['george', E.TAKE + .6, DRY, .7, () => book.g.position], ['george', E.LAND + .3, 'notice', .45, firePt], ['george', E.LAND + 1.2, DRY, .7, caspHead],
  ['george', E.NOD0, DRY, .8, caspHead], ['george', E.NOD0 + .5, NODD, 1, caspHead], ['george', E.NOD0 + 1.2, DRY, .8, caspHead], ['george', E.NOD1, DRY, .8, caspHead], ['george', E.NOD1 + .5, NODD, 1, caspHead], ['george', E.NOD1 + 1.3, DRY, .8, caspHead],
  ...[0, 1, 2].map(i => ['court' + i, 0, UNEASY, .6 + .1 * i, null]),
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', george: DRY, court0: UNEASY, court1: UNEASY, court2: UNEASY }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: DRY, amount: .85, after: DRY, look: caspHead }, { ...LINES[1], emotion: FIRM, amount: .85, after: FIRM, look: gHead }] });
function applyFaces(t) {
  const on = Object.keys(faceActors);
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { hall: t => { poseHall(t); applyFaces(t); } };

// precompute the release point: the hand where the toss lets go
{ poseHall(REL); REL_AT = handPt(caspian, V()); }

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const L = (shot, pos, look, fov, rate = .008) => fixed(P(pos[0], pos[1], pos[2]), P(look[0], look[1], look[2]), fov, rate, S[shot]);
const bookPt = () => book.g.position.clone();
const CAMS = {
  wide: few(L('wide', [-1.6, 2.1, 1.8], [-7.6, 1.1, 4.3], 40, .004), [caspian]),
  cas: few(L('cas', [-8.6, 1.5, 6.6], [-6.7, 1.5, 4.5], 20, .008), [caspian]),
  gWalk: few(L('gWalk', [-10.0, 1.5, 6.6], [-5.2, 1.4, 4.3], 30, .006), [george]),
  gIn: few(L('gIn', [-4.6, 1.6, 5.8], [-6.6, 1.4, 3.2], 24, .008), [george, () => bookPt()]),
  court: few(L('court', [.4, 1.55, 15.5], [0, 1.5, 22.8], 30, .012), [court[0], court[1], court[2]]),
  gOTS: few(L('gOTS', [-5.3, 1.55, 5.9], [-6.65, 1.5, 3.15], 20, .006), [george]),
  takeIns: few(L('takeIns', [-9.0, 1.5, 2.2], [-6.62, 1.1, 3.8], 22, .004), [() => bookPt()]),
  weigh: few(L('weigh', [-9.6, 1.6, 1.0], [-6.7, 1.3, 4.3], 24, .006), [() => bookPt(), caspian]),
  toss: few(L('toss', [-9.0, 1.3, 8.8], [-8.0, 1.0, 4.6], 34, .006), [caspian, () => COAL]),
  fire: few(L('fire', [-7.4, 1.15, 6.3], [-9.5, .45, 4.5], 24, .006), [() => COAL]),
  casFirm: few(L('casFirm', [-8.4, 1.5, 2.4], [-6.7, 1.5, 4.5], 21, .008), [caspian]),
  gNod: few(L('gNod', [-4.8, 1.55, 5.6], [-6.65, 1.5, 3.15], 17, .008), [george]),
  casFirm2: few(L('casFirm2', [-9.4, 1.55, 2.0], [-6.7, 1.5, 4.5], 18, .008), [caspian]),
  gNod2: few(L('gNod2', [-5.2, 1.5, 5.8], [-6.65, 1.5, 3.15], 15, .008), [george]),
  wide2: few(L('wide2', [2.5, 2.2, 10.5], [-7.5, 1.2, 4.0], 40, .004), [caspian, george]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [caspian, george], cas: [caspian], gWalk: [george], gIn: [george], court: court, gOTS: [george], takeIns: [george, caspian], weigh: [caspian], toss: [caspian], fire: [caspian], casFirm: [caspian], gNod: [george], casFirm2: [caspian], gNod2: [george], wide2: [caspian, george] };
const CLOSE = ['cas', 'gWalk', 'gIn', 'court', 'gOTS', 'takeIns', 'weigh', 'toss', 'fire', 'casFirm', 'gNod', 'casFirm2', 'gNod2'];
const litShots = world.night.rig.shots(shots.map(sh => ({ ...sh, look: world.lookOf({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), wide: sh.name.startsWith('wide') }) })));

// ---- the captions on first sight (rule 16: the duke, George; English and Chinese, top left, one at a time, 2.5 s or more)
const CAPTIONS = [[S.cas + .1, S.cas + 2.7, 'Caspian  \u00b7  Duke of Jin', '晋文公  \u00b7  晋国国君'], [S.gOTS + .1, S.gOTS + 2.7, 'George  \u00b7  old champion of Jin', '乔治  \u00b7  晋国老将']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = Math.min(1, Math.max(0, Math.min((t - a) / .5, (b - t) / .5))); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast.all, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 418, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => world.light(), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast: cast.all, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, poseHall, applyFaces, headOf, F, stage, world, cast, book, CAMS, B, pg, pc, REL, LAND, REL_AT: () => REL_AT } });
