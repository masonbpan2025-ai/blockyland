import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { wristFists } from '../../../ironFigure.js';
import { CUP_PARTS, CUP_RIM } from '../../../skillTests/armActingMoves.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip10/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip10/timeline.js';
import { MIX, makeSound } from './clip10/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 10 (II.2b, Lady Jessamine's last cup, Qi's walled rose garden, 644-639 BC), the speed process, 2026-12-19. Every moment is its skill's: the couple at the table is facial-acting's S7 (two who are at ease: warm smiles, her wit under it),
// Hugh and Jessamine's look under the arch is S3e (the cheated two-shot: bodies turned 30 degrees to the lens, heads taking less of each look, the eyes going across, applyFace's `cheat`), the jug, the cup handed over and the drink are
// body-acting's arm gestures (cineGesture.js, as skillTests/armActingMoves.js plays them: G.pickUp, a custom pour, G.putDown, G.pickUp/G.give for the cup, G.take, G.drink from the carry with the test's cup, G.wipe), every lens holds its few sharp
// (fewSharp) and pushes in, the light is cinematic-look's natural at golden hour (L1). The pair sits on the pavilion's bench (the rig's `sit`); every arm not named by the story hangs at rest. Every head is levelled by common.js holdHead.
const sets = await makeSets();
const { stage, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const NORTH = 0, F30 = 1 / 30;

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [jess, hugh, caspian] = await Promise.all([['jessamine', 'jess'], ['hugh', 'hugh'], ['caspianExile', 'caspian']].map(([id, name]) => K.makeFigure(id, { name })));
for (const f of [jess, hugh, caspian]) { K.robeWalking(f); wristFists(f); }
const cast = [jess, hugh, caspian];
const story = { id: 'broken-blocks-4-clip10', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The last cup', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.drink + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (qiGarden's own coordinates: the table x -2..2 z -11 (top F+1), the bench x -1..1 z -10 (seat .5, the back to the south))
const TY = F + .88, SEAT = F + .62, SEATZ = -9.72;
const CAS = [-.3, SEATZ], JES = [.95, SEATZ];                                   // side by side on the bench, facing north to the table
const CUPC = P(.6, TY + .12, -10.4), CUP0 = P(.795, TY + .12, -10.4);          // the cup's body centre on the table; its fist point (the test's cup: the fist .195 to the right of the body)
const JUG0 = P(1.45, TY + .1, -10.3), POURH = P(.8, TY + .39, -10.3);           // the jug's fist point on the table; where her fist is while she pours (the spout over the cup)
const MEET = P(.5, TY + .32, -10.2), CUPD = P(.25, TY + .12, -10.35);          // where she holds the cup out; where he sets it down
const CARRY = [.02, -.5, .5];
const GATE = { hugh: [-.1, 18.55, -PI / 2 + .8], jess: [1.1, 18.55, PI / 2 - .8] };   // under the garden's arch: turned 30 degrees to the lens (the garden, north)
const LENS = { couple: P(1.2, F + 1.6, -14.4), arch: P(.8, F + 1.55, 13.0) };

// ================================================================== the arm moves (the marks come back in seconds)
const PJ = G.perform(jess), PC = G.perform(caspian);
const mJug = PJ.add(E.JUG, G.pickUp(jess, { side: 'R', at: JUG0, carry: CARRY, lean: .06, tempo: .67 }));
const pourG = { R: [{ f: 0, arm: CARRY }, { f: 10, world: POURH, ease: 'inout', bow: .1, drag: .3 }, { f: 40, world: POURH, drag: 0 }, { f: 50, arm: CARRY, ease: 'inout', bow: .1, elbow: 'down', drag: .5 }],
  body: [{ f: -5, v: {} }, { f: 9, v: { lean: .05, look: () => CUPC, lookAmt: .8 }, ease: 'inout' }, { f: 41, v: { lean: .05, look: () => CUPC, lookAmt: .8 } }, { f: 52, v: {}, ease: 'inout' }], marks: { over: 10, end: 50 }, frames: 50 };
const mPour = PJ.add(E.POUR, pourG);
const mPutJ = PJ.add(E.PUTJ, G.putDown(jess, { side: 'R', at: JUG0, from: { arm: CARRY }, lean: .05, tempo: .67 }));
const mCupPick = PJ.add(E.CUPPICK, G.pickUp(jess, { side: 'L', at: CUP0, carry: CARRY, lean: .06, tempo: .8 }));
const mGive = PJ.add(E.GIVE, G.give(jess, { side: 'L', to: MEET, from: { arm: CARRY }, wait: 8, lean: .03, look: () => headOf(caspian), lookAmt: .7 }));
const mTake = PC.add(E.TAKE, G.take(caspian, { side: 'R', at: MEET, off: [-.19, -.19, 0], carry: CARRY, lean: .03, look: () => headOf(jess) }));
// the drink from the carry: G.drink's keys from the mouth on (the keys of the reach, the grab and the lift are dropped, the arm starts at the carry), the cup's own tip and its table at CUPD
const drinkG = G.drink(caspian, { side: 'R', cup: CUPD, rim: CUP_RIM, sip: 24, pause: 14 });
{ const k = drinkG.R, iM = k.findIndex(x => x.f === 36), down = drinkG.marks.down; drinkG.R = [{ f: 22, arm: CARRY, hand: k[1].hand, drag: 0 }, ...k.slice(iM)];
  drinkG.body = [{ f: 18, v: {} }, ...drinkG.body.filter(b => b.f >= 33)]; drinkG.held = f => f >= 22 && f <= down; }
const mDrink = PC.add(E.DRINK - 22 * F30, drinkG);
const mWipe = PC.add(mDrink.lowered + 2 * F30, G.wipe(caspian, { side: 'L' }));
// (the story's cup: filled, handed, drunk, set down; asserted here so a changed gesture shows in the console)
for (const [name, got, want, tol] of [['jug grab', mJug.grab, 8.75, .06], ['jug down', mPutJ.down, 11.05, .06], ['cup grab', mCupPick.grab, 11.98, .06], ['cup taken', mGive.taken, 12.95, .06], ['cup down', mDrink.down, E.CUPDOWN, .08]]) if (Math.abs(got - want) > tol) console.warn(`clip10: ${name} at ${got.toFixed(2)} s, planned ${want}`);

// ================================================================== the things: the cup (the test's), the jug and its stream
const mats = { clay: new T.MeshStandardMaterial({ color: 0x9c6a4a, roughness: .8 }), drink: new T.MeshStandardMaterial({ color: 0x5a1c24, roughness: .3 }), jug: new T.MeshStandardMaterial({ color: 0x8a5a3a, roughness: .75 }) };
const mk = (parts, m) => { const g = new T.Group(); for (const [size, pos, mat] of parts) { const b = new T.Mesh(new T.BoxGeometry(...size), mats[mat ?? m]); b.position.set(...pos); b.castShadow = true; g.add(b); } stage.scene.add(g); return g; };
const cup = mk(CUP_PARTS), JUG_PARTS = [[[.13, .2, .13], [-.12, 0, 0], 'jug'], [[.07, .05, .07], [-.12, .125, 0], 'jug'], [[.05, .03, .09], [-.2, .125, -.06], 'jug'], [[.03, .13, .05], [-.035, .02, 0], 'jug']];
const jug = mk(JUG_PARTS); jug.scale.setScalar(1.4);
const table = new T.Mesh(new T.BoxGeometry(4.9, .04, 1), new T.MeshStandardMaterial({ color: 0xb08850, roughness: .85 })); table.position.set(...at(.45, 0, -10.5).map((v, i) => (i === 1 ? TY - .02 : v))); table.receiveShadow = true; stage.scene.add(table);   // (INVENTIONS I-10b: the pavilion table's top, a thin board, since the game's trapdoor top did not mesh)
const stream = new T.Mesh(new T.BoxGeometry(.012, 1, .012), mats.drink); stream.visible = false; stage.scene.add(stream);
const tableCup = { position: CUP0, quaternion: new T.Quaternion() }, _p = V(0, 0, 0), _q = new T.Quaternion(), _s = V(0, 0, 0);
const tilt = t => -.78 * smooth(mPour.over + .05, mPour.over + .35, t) * (1 - smooth(mPour.end - .55, mPour.end - .2, t));   // (the jug tips forward over the cup, back before the arm leaves)
function things(t) {
  // the cup: on the table, in her left hand, handed across (a short slide into his), in his right hand and drunk from, on the table again
  if (t < mCupPick.grab) { cup.position.copy(CUP0); cup.quaternion.identity(); }
  else if (t < mGive.taken - F30) { jess.handL.getWorldPosition(cup.position); G.cupFrame(jess, 'L', 0, cup.quaternion); }
  else if (t < E.DRINK) { jess.handL.getWorldPosition(_s); caspian.handR.getWorldPosition(cup.position); cup.position.lerp(_s, 1 - smooth(mGive.taken - F30, mGive.taken + 5 * F30, t)); G.cupFrame(caspian, 'R', 0, cup.quaternion); }
  else if (t <= mDrink.down) G.cupPose(cup, caspian, 'R', drinkG, t, { position: CUPD });
  else { cup.position.copy(CUPD); cup.quaternion.identity(); }
  // the jug: on the table, in her right hand (tipped by the pour), on the table again
  if (t < mJug.grab || t >= mPutJ.down) { jug.position.copy(JUG0); jug.quaternion.identity(); }
  else { jess.handR.getWorldPosition(jug.position); G.cupFrame(jess, 'R', tilt(t), jug.quaternion); }
  // the stream: from the spout to the wine in the cup while the jug is tipped
  const tp = jug.visible && t >= mJug.grab && t < mPutJ.down ? -tilt(t) : 0; stream.visible = tp > .35;
  if (stream.visible) { _s.set(-.2, .125, -.06).applyQuaternion(jug.quaternion).add(jug.position); const top = CUPC.y + .08, h = Math.max(.02, _s.y - top); stream.scale.set(1, h, 1); stream.position.set(_s.x, top + h / 2, _s.z); stream.position.lerp(V(CUPC.x, stream.position.y, CUPC.z), .25); }
}

// ================================================================== the bodies
const ARMS = { armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };   // (the arms hang as the arm-acting test's people's do: the rig's rest stance had them bent up when seated)
const idleC = live(91, A.addPose(REST, { lean: .03, headPitch: .03 }), .04), idleJ = live(92, A.addPose(REST, { lean: .02, spine: .02 }), .04), idleH = live(93, A.addPose(REST, { lean: .04 }), .03);
function tableAct(t) {
  const wC = M(CAS[0], CAS[1], NORTH), wJ = M(JES[0], JES[1], NORTH);
  act(caspian, wC, t, PC.pose(t, wC, { ...idleC(t), ...ARMS, sit: true, seat: SEAT, y: F })); act(jess, wJ, t, PJ.pose(t, wJ, { ...idleJ(t), ...ARMS, sit: true, seat: SEAT, y: F }));
  caspian.updateMatrixWorld(true); jess.updateMatrixWorld(true); things(t);
}
function archAct(t) {
  if (t >= S.hughnod) { const wH = M(GATE.hugh[0], GATE.hugh[1], -.35); act(hugh, wH, t, { ...idleH(t), ...ARMS, y: F }); return; }   // Hugh alone, square to the garden
  const wH = M(...GATE.hugh), wJ = M(...GATE.jess); act(hugh, wH, t, { ...idleH(t), ...ARMS, y: F }); act(jess, wJ, t, { ...idleJ(t), ...ARMS, y: F });
}
const sceneOf = t => SHOTS.find(s => t >= s.at && t < s.at + s.frames / FPS)?.scene ?? 'table';

// ================================================================== faces (S7 at the table, S3e under the arch: the look is cheated toward the lens; Caspian's last smile goes slack, his lids heavy)
const KNOW = { lidU: .3, lidL: .12, browY: .1, browAsym: .3, smile: .35, smirk: .5, mouthW: 2.0, headPitch: .02 };                 // her sharp wit: a one-sided, knowing smile
const SLY = { lidU: .4, lidL: .08, browY: .02, browAsym: .35, smile: .1, smirk: .65, mouthW: 1.8, headPitch: .02 };               // Hugh deadpan and sly
const DROWSY = { lidU: .95, lidL: .25, browY: -.1, smile: .55, mouthW: 2.0, mouthOpen: .05, headPitch: 0, stare: 0 };              // the drugged smile: slack, the lids heavy
EMOTIONS.drowsyContent = DROWSY;
const faceActors = { jess, hugh, caspian };
const asideLook = () => P(3.0, F + 1.35, -11.6), hd = f => () => headOf(f), cupLook = () => CUPC.clone().add(V(.0, .04, 0)), mouthLook = () => headOf(caspian);
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { jess: 'smile', hugh: 'calm', caspian: 'smile' },
  beats: [
    { who: 'caspian', t: .2, emotion: 'smile', amount: .5, look: hd(jess) }, { who: 'caspian', t: 1.8, emotion: 'calm', amount: .6, look: () => P(.5, F + 1.4, -16) }, { who: 'caspian', t: 3.2, emotion: 'smile', amount: .75, look: hd(jess) },
    { who: 'caspian', t: 5.0, emotion: 'smile', amount: .6, look: hd(jess) }, { who: 'caspian', t: E.JUG + .3, emotion: 'smile', amount: .55, look: cupLook }, { who: 'caspian', t: E.POUR + 2.0, emotion: 'smile', amount: .7, look: hd(jess) },
    { who: 'caspian', t: E.GIVE + .3, emotion: 'smile', amount: .6, look: cupLook }, { who: 'caspian', t: E.DRINK + .4, emotion: 'calm', amount: .6, look: cupLook }, { who: 'caspian', t: mDrink.lowered, emotion: 'joy', amount: .55, look: hd(jess) },
    { who: 'caspian', t: mDrink.down, emotion: 'smile', amount: .8, look: hd(jess) }, { who: 'caspian', t: S.aside + .4, emotion: DROWSY, amount: .3, look: hd(jess) },
    { who: 'caspian', t: S.end + .2, emotion: 'smile', amount: .75, look: hd(jess) }, { who: 'caspian', t: S.end + 1.4, emotion: DROWSY, amount: .6, look: () => P(.4, F + 1.2, -10.5) }, { who: 'caspian', t: S.end + 2.6, emotion: DROWSY, amount: .9, look: () => P(.5, F + 1.05, -10.5) },
    { who: 'caspian', t: END - .2, emotion: DROWSY, amount: 1, look: () => P(.5, F + .95, -10.5) },
    { who: 'jess', t: .2, emotion: 'smile', amount: .55, look: hd(caspian) }, { who: 'jess', t: 2.4, emotion: KNOW, amount: .35, look: hd(caspian) }, { who: 'jess', t: 3.3, emotion: 'joy', amount: .35, look: hd(caspian) },
    { who: 'jess', t: 5.0, emotion: 'smile', amount: .6, look: hd(caspian) }, { who: 'jess', t: S.arch, emotion: KNOW, amount: .75, look: hd(hugh) }, { who: 'jess', t: S.arch + 1.2, emotion: KNOW, amount: 1, look: hd(hugh) },
    { who: 'jess', t: S.pour, emotion: 'calm', amount: .7, look: () => JUG0 }, { who: 'jess', t: E.POUR + .1, emotion: 'calm', amount: .7, look: cupLook }, { who: 'jess', t: E.PUTJ + .5, emotion: 'smile', amount: .6, look: hd(caspian) },
    { who: 'jess', t: E.GIVE - .1, emotion: 'smile', amount: .8, look: hd(caspian) }, { who: 'jess', t: E.LINE + 3.5, emotion: 'smile', amount: .6, look: hd(caspian) },
    { who: 'jess', t: E.ASIDE - .5, emotion: KNOW, amount: .9, look: asideLook }, { who: 'jess', t: E.ASIDE, emotion: KNOW, amount: 1, look: asideLook }, { who: 'jess', t: E.LINE_END, emotion: KNOW, amount: .8, look: asideLook },
    { who: 'hugh', t: S.arch, emotion: 'calm', amount: .6, look: hd(jess) }, { who: 'hugh', t: S.arch + .5, emotion: SLY, amount: .7, look: hd(jess) }, { who: 'hugh', t: S.arch + 1.6, emotion: SLY, amount: 1, look: hd(jess) },
    { who: 'hugh', t: S.hughnod - .1, emotion: SLY, amount: .8, look: () => P(.6, F + 1.5, -9.7) }, { who: 'hugh', t: S.hughnod + .6, emotion: 'calm', amount: .7, look: () => P(.6, F + 1.4, -9.7) },
  ],
  lines: [{ ...LINES[0], emotion: 'smile', amount: .8, after: 'smile' }] });
function applyFaces(t, scene = sceneOf(t)) {
  const on = scene === 'arch' ? (t >= S.hughnod ? ['hugh'] : ['hugh', 'jess']) : ['caspian', 'jess'], cheat = { toward: scene === 'arch' ? LENS.arch : LENS.couple, by: .45 };
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .4, cheat }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head); if (scene === 'arch' && t >= S.hughnod) { const u = (t - S.hughnod - .55) / .6, env = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; hugh.head.rotateX(-.17 * env); }   // (Hugh's slight nod: a quarter second down and back)
  face.apply(t, on, { headShare: .4, eyesOnly: true, cheat }); return on;
}
const directors = { table: t => { tableAct(t); applyFaces(t, 'table'); }, arch: t => { archAct(t); applyFaces(t, 'arch'); } };

// ================================================================== the lenses (camera-shots: fixed lenses that push in, a few sharp)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const CAMS = {
  couple: few(fixed(LENS.couple, P(.3, F + 1.62, -10.0), 30, .008, 0), [caspian, jess]),                           // FACE S7: the two of them at the table, from the north-east, the table's edge a thin foreground line
  arch: few(fixed(LENS.arch, P(.5, F + 1.3, 18.5), 34, .006, S.arch), [hugh, jess]),                              // FACE S3e: the cheated two-shot, the road beyond the gate
  pour: few(fixed(P(1.9, F + 1.4, -12.7), P(.95, TY + .22, -10.2), 27, .008, S.pour), [() => POURH, () => CUPC, jess]),   // her hand, the jug and the cup close (the test's cup lens, from the side of the table)
  hand: few(fixed(P(.6, F + 1.3, -12.6), P(.45, TY + .28, -10.2), 28, .01, S.hand), [() => MEET, caspian, jess]),         // the cup passing between their hands
  drink: few(fixed(P(-3.4, F + 1.55, -11.0), P(-.2, F + 1.3, -9.85), 34, .006, S.drink), [caspian]),                 // the drink in near profile from his left, away from the drinking hand, so the cup's rim at his lips shows past his face (the lead's second look); Jessamine is far behind him
  aside: few(fixed(P(2.2, F + 1.5, -13.0), P(.95, F + 1.4, -9.7), 22, .012, S.aside), [jess]),                    // her head turned aside as she says it
  hughnod: few(fixed(P(.2, F + 1.6, 14.6), P(-.1, F + 1.55, 18.55), 20, .008, S.hughnod), [hugh]),                // Hugh's deadpan nod at the arch
  end: few(fixed(P(.7, F + 1.4, -13.0), P(-.3, F + 1.4, -9.8), 22, .02, S.end), [caspian]),                       // his face to the end
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural at golden hour (L1): a low warm sun from the north, the fill soft
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { couple: [caspian, jess], arch: [hugh, jess], pour: [jess, caspian], hand: [jess, caspian], drink: [caspian], aside: [jess], hughnod: [hugh], end: [caspian] };
const CLOSE = ['drink', 'aside', 'hughnod', 'end'];
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));

// ---- the captions on first sight (rule 16: the place, then Jessamine; top left, one at a time, 2.6 s each)
const CAPTIONS = [[E.CAP1, E.CAP1 + 2.5, 'Goldport, Qi  \u00b7  644-639 BC', '齐国，临淄  \u00b7  公元前六四四至前六三九年'], [E.CAP2, E.CAP2 + 2.5, 'Lady Jessamine  \u00b7  Caspian\u2019s wife, of Qi', '齐姜  \u00b7  重耳之妻']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.9)'; ink.shadowBlur = 9;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 410, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => sets.light(), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, sets, jess, hugh, caspian, cup, jug, stream, marks: { mJug, mPour, mPutJ, mCupPick, mGive, mTake, mDrink, mWipe }, CAMS } });
