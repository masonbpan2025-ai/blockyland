import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, rackFocus, shotKind } from '../../../cineShots.js';
import { faceScript, EMOTIONS, emotionPose } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip07/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip07/timeline.js';
import { MIX, makeSound } from './clip07/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 7 (II.1a, Livia's whisper to the old Duke of Jin, Copper Keep, 655 BC), the speed process, 2026-12-19. Every moment is its skill's: the pair is facial-acting's S7 (a queen and her consort: composure, a thin smile; her faint smile and calm,
// his stern face that sets slowly into a grim squint, redwater/waders.js' GRIM copied here), the two-shot is camera-shots' S1 (framedShot on a twoShot key, a push through two keys, rackFocus from her to him in 12 frames), the cutaway
// to the garden is STORY_CONSISTENCY rule 15 (the line's "friends in every realm" shows the friends), every lens holds its few sharp (fewSharp), the light is cinematic-look's natural at night (N5) through siegeNight's look: the brazier the one
// declared source of the chamber, the moon and two torches the garden's. Livia walks in (cineGait's route, robeWalk) and leans (body and head, no arm); the old duke sits (the rig's `sit` on the game's stair chair); every other arm hangs at rest.
// Every head is levelled by common.js holdHead after the faces.
const sets = await makeSets();
const { stage, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                        // (yaw 0 faces -z: forward = -(sin yaw, cos yaw); the west is +PI/2)
const WEST = PI / 2, SOUTH = PI, NORTH = 0;

// ================================================================== the cast (cast.html's figures, made by the same calls)
const NAMES = ['livia', 'jinOldDuke', 'caspianExile', 'hugh', 'xavier', 'jorah'];
const [livia, duke, caspian, hugh, xavier, jorah] = await Promise.all(NAMES.map(id => K.makeFigure(id, { name: id === 'jinOldDuke' ? 'duke' : id === 'caspianExile' ? 'caspian' : id })));
for (const f of [livia, duke, caspian, hugh, xavier, jorah]) K.robeWalking(f);
const cast = [livia, duke, caspian, hugh, xavier, jorah];
const story = { id: 'broken-blocks-4-clip07', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Livia\u2019s whisper', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.face + 2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (copperHall's own coordinates)
const DUKE = [23.3, 4.5], SEAT = F + .62;                                 // the chair block (23, 4, 4): its low step to the west; he sits facing west
const LIV_A = [23.0, .2], LIV_B = [23.3, 3.15];                            // Livia walks in out of the dark at the north wall to his right side (the brazier lights her face from the south) and faces south, to him: the lens from the south-west sees her face in 3/4 beside his
const GARDEN = { jorah: [-2.5, -16.6], hugh: [-1.2, -16.2], caspian: [.1, -15.6], xavier: [1.4, -16.2] };   // Caspian at the centre, the three about him

// ================================================================== the bodies: the old duke sits, arms at rest; Livia walks in and leans to his ear; the four friends stand at ease
const idleD = live(71, A.addPose(REST, { lean: -.02, spine: 0, headPitch: .04 }), .03), idleL = live(72, A.addPose(REST, { lean: .02 }), .03);
const lean = t => smooth(E.LEAN0, E.LEAN1, t) * (1 - .45 * smooth(E.LINE_END + .6, E.LINE_END + 2.0, t));
let lRoute = null;
function dukeAct(t) { act(duke, { ...M(DUKE[0], DUKE[1], WEST), y: F }, t, { ...idleD(t), sit: true, seat: SEAT, y: F }); }
function liviaAct(t) {
  lRoute ??= route([[0, ...W2(...LIV_A), { yaw: yawToward(LIV_B[0] - LIV_A[0], LIV_B[1] - LIV_A[1]) }], ...timed(E.WALK0, E.WALK1, [W2(...LIV_A), W2(...LIV_B)], { yaw: SOUTH })], { leg: livia });
  const k = lean(t), w = t < E.WALK1 ? lRoute(Math.max(t, 0)) : { ...M(LIV_B[0], LIV_B[1], SOUTH) }, b = idleL(t);
  act(livia, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, { ...b, lean: (b.lean ?? 0) + .42 * k, spine: (b.spine ?? 0) + .06 * k, twist: (b.twist ?? 0) + .1 * k, headYaw: (b.headYaw ?? 0) - .62 * k, y: F });   // (headYaw > 0 looks to her left, away from the lens: her rest stance has .2, so the head turns .62 the other way, toward the south-west lens, about 25 degrees past straight)
}
const IDLE = { caspian: live(81, A.addPose(REST, { lean: .02 }), .05), hugh: live(82, A.addPose(REST, { lean: .04, tilt: -.02 }), .05), xavier: live(83, REST, .04), jorah: live(84, A.addPose(REST, { lean: .03 }), .05) };
const LAUGH = { caspian: { at: .1, amp: .035, rate: 3.2, tilt: .03 }, hugh: { at: .35, amp: .05, rate: 3.8, tilt: -.04 }, xavier: { at: .6, amp: .02, rate: 2.4, tilt: .02 }, jorah: { at: .25, amp: .04, rate: 4.4, tilt: -.02 } };
const FRIENDS = { caspian, hugh, xavier, jorah };
function gardenAct(t) {
  for (const [n, f] of Object.entries(FRIENDS)) { const [x, z] = GARDEN[n]; const toward = n === 'caspian' ? [GARDEN.hugh[0] + 1.2, -15.0] : GARDEN.caspian, b = IDLE[n](t), k = LAUGH[n], u = t - S.garden - k.at, env = u > 0 && u < 2.4 ? Math.sin(Math.PI * u / 2.4) : 0, bob = env * k.amp * Math.sin(u * k.rate * 2 * PI);   // (the body shakes with the laugh: the trunk bobs; no arm)
    act(f, { ...M(x, z, yawToward(toward[0] - x, toward[1] - z)), y: F }, t, { ...b, lean: (b.lean ?? 0) + bob, spine: (b.spine ?? 0) + .5 * bob, tilt: (b.tilt ?? 0) + env * k.tilt, y: F }); }
}
const sceneOf = t => SHOTS.find(s => t >= s.at && t < s.at + s.frames / FPS)?.scene ?? 'chamber';
function pose(name, t) { if (name === 'garden') gardenAct(t); else { dukeAct(t); liviaAct(t); } }

// ================================================================== faces (facial-acting S7: she is calm and cold with a faint smile, he is stern; his face sets slowly into a squint through her second sentence)
const GRIM = { lidU: .22, lidL: .22, browY: -.8, browTilt: 22, gazeY: .12, smile: -.5, mouthW: 2.0, headPitch: -.04, stare: 1, body: -.3 };   // (redwater/waders.js GRIM, copied: no head dip, the head stays upright)
EMOTIONS.laughOpen = { lidU: .4, lidL: .36, browY: .6, browTilt: -4, mouthOpen: .8, mouthW: 2.7, smile: 1, teeth: 1, headPitch: .06, blush: .2, body: .5 };   // (the open laugh: mouth open, brows up, eyes narrowed)
const faceActors = { livia, duke, caspian, hugh, xavier, jorah };
const ahead = () => P(18.5, F + 1.35, 4.6), dukeHead = () => headOf(duke), liviaHead = () => headOf(livia), ear = () => P(23.3, F + 1.45, 4.3);
const gh = n => () => headOf(FRIENDS[n]);
const L0 = E.LINE;
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { livia: 'calm', duke: 'calm', caspian: 'calm', hugh: 'calm', xavier: 'calm', jorah: 'calm' },
  beats: [
    { who: 'duke', t: .2, emotion: 'calm', amount: .55, look: ahead },
    { who: 'duke', t: L0 + 1.1, emotion: 'notice', amount: .22, look: ahead },
    { who: 'duke', t: L0 + 3.2, emotion: 'calm', amount: .5, look: ahead },
    { who: 'duke', t: S.face - .6, emotion: GRIM, amount: .12, look: ahead },
    { who: 'duke', t: S.face + 1.0, emotion: GRIM, amount: .4, look: ahead },
    { who: 'duke', t: S.face + 2.4, emotion: GRIM, amount: .7, look: ahead },
    { who: 'duke', t: E.LINE_END, emotion: GRIM, amount: .9, look: ahead },
    { who: 'duke', t: S.face + 4.4, emotion: GRIM, amount: 1, look: ahead },
    { who: 'livia', t: .2, emotion: 'calm', amount: .8, look: dukeHead },
    { who: 'livia', t: E.LEAN0 + .3, emotion: 'smile', amount: .3, look: ear },
    { who: 'livia', t: L0 + 5.2, emotion: 'smile', amount: .42, look: ear },
    { who: 'livia', t: L0 + 8.0, emotion: 'contempt', amount: .25, look: ear },
    { who: 'livia', t: E.LINE_END + .3, emotion: 'smile', amount: .3, look: dukeHead },
    // the garden: each laughs his own way, Caspian the centre of it (the beats follow sfx-e4-laugh): Caspian a full open laugh that comes and goes, Hugh a wide sly grin, Xavier a gruff short one, Jorah quiet shoulder-shaking
    ...[['caspian', [['smile', .8, 0], ['laughOpen', 1, .6], ['laughOpen', .8, 1.4], ['laughOpen', 1, 1.9], ['smile', .8, 2.5]], 'hugh'], ['hugh', [['smile', .7, .1], ['joy', 1, .7], ['smile', .8, 1.3], ['joy', .75, 1.8], ['smile', .6, 2.4]], 'caspian'],
      ['xavier', [['calm', .7, 0], ['smile', .55, .6], ['laughOpen', .7, 1.4], ['smile', .6, 2.1], ['smile', .45, 2.6]], 'caspian'], ['jorah', [['smile', .7, .2], ['smile', .85, .6], ['joy', .9, 1.2], ['joy', .75, 2.0], ['smile', .7, 2.5]], 'caspian']]
      .flatMap(([n, seq, to]) => seq.map(([emotion, amount, dt], i) => ({ who: n, t: S.garden - .3 + dt + (i ? 0 : -.3), emotion, amount, look: n === 'caspian' ? gh(i % 2 ? 'xavier' : 'hugh') : gh(to) }))),
  ],
  lines: [{ ...LINES[0], emotion: 'calm', amount: .9, after: 'smile' }] });
// Caspian's open laugh, posed straight on his face after the script (the script left his lord's face flat under it: the laugh is the face's own pose, with the script's blink and gaze kept)
const LAUGHK = [[9.75, 10.35, 1], [10.35, 10.7, .55], [10.7, 11.15, 1], [11.15, 11.5, .6], [11.5, 11.95, .95]];
function caspianLaugh(t) {
  const open = clamp(smooth(9.55, 9.9, t) * (1 - smooth(11.95, 12.1, t))); if (open <= 0) return;
  const bump = LAUGHK.find(([a, b]) => t >= a && t < b), k = open * (bump ? bump[2] : .5), tr = face.track('caspian')(t), p = emotionPose('laughOpen', k);
  caspian.face?.pose?.({ ...tr, ...p, lidU: Math.max(p.lidU, tr.lidU ?? 0), lidL: Math.max(p.lidL, tr.lidL ?? 0), gazeX: tr.gazeX, gazeY: tr.gazeY });
}
function applyFaces(t, scene = sceneOf(t)) {
  const on = scene === 'garden' ? ['caspian', 'hugh', 'xavier', 'jorah'] : ['livia', 'duke'];
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head); face.apply(t, on, { headShare: .22, eyesOnly: true }); if (on.includes('caspian')) caspianLaugh(t); return on;
}

// ================================================================== the scenes
const directors = { chamber: t => { pose('chamber', t); applyFaces(t, 'chamber'); sets.flicker(t); }, garden: t => { pose('garden', t); applyFaces(t, 'garden'); } };

// ================================================================== the lenses (camera-shots: the held two-shot with a rack, S1; the rest fixed lenses that push in, a few sharp)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose('chamber', t); } return c(t, k); }; };
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const follow = (f, off, lookOff, fov, rate, from) => pushIn(() => ({ pos: headOf(f).add(off), look: headOf(f).add(lookOff), fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const CAMS = {
  title: fixed(P(16.3, F + 1.45, 8.9), P(22.5, F + 1.2, 5.0), 40, .01, 0),
  // room (CAMERA S1's hold, wide): from the chamber's west end, low, the brazier at the right, the old duke in his chair, Livia coming in to his side
  room: few(fixed(P(16.2, F + 1.4, 9.2), P(22.3, F + 1.25, 5.3), 40, .012, S.room), [duke, livia]),
  // whisper (CAMERA S1): the two-shot from under the chins, a push, the focus from her to him
  whisper: rackFocus(few(fixed(P(19.8, F + 1.35, 6.5), P(23.3, F + 1.5, 4.0), 34, .09 / 2.9, S.whisper), [duke, livia]), { from: livia, to: duke, at: S.whisper + 1.1, frames: 12, fstop: 1.2 }),
  garden: few(fixed(P(-.1, F + 1.35, -11.6), P(-.3, F + 1.45, -16.1), 34, .014, S.garden), [caspian, hugh, xavier, jorah]),
  // livia: her cold face, her mouth by his ear, from the north-west
  livia: few(pushIn(() => ({ pos: P(21.0, F + 1.5, 6.3), look: headOf(livia).add(V(-.4, -.03, -.4)), fov: 20 }), { from: S.livia, rate: .025 }), [livia]),
  // face: his face from the west, her shoulder soft at the edge: the slow push (CAMERA S22) to the end
  face: few(follow(duke, V(-2.3, .0, .9), V(0, -.03, -.05), 30, .035, S.face), [duke]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural at night (N5) through siegeNight: the brazier the chamber's one source, the garden's moon and torches
const SUBJ = { title: [duke], room: [livia, duke], whisper: [livia, duke], garden: [caspian, hugh, xavier, jorah], livia: [livia], face: [duke] };
const CLOSE = ['whisper', 'livia', 'face'];
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), sources: sh.scene === 'garden' ? sets.SRC.garden : sets.SRC.chamber }) })));

// ---- the title card over black (a hard cut in: the black at once, the card fades in .7 s) and the captions on first sight (rule 16: the place, then Livia; top left, one at a time)
const CAPTIONS = [[E.CAP1, E.CAP1 + 2.7, 'Copper Keep, Jin  \u00b7  655 BC', '晋国，绛城  \u00b7  公元前六五五年'], [E.CAP2, E.CAP2 + 2.7, 'Lady Livia  \u00b7  the old duke\u2019s favourite', '骊姬  \u00b7  晋献公宠妃']];
function overlay(ink, t) {
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124);   // (top left, never on the subtitle rows)
    ink.restore();
  }
  if (t >= S.room - 1e-6) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp((t - .25) / .7); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  ink.font = SER(60, true); ink.fillText('Nineteen years earlier', 640, 350); ink.font = CJK(40); ink.fillText('十九年前', 640, 420);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 407, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, caspianLaugh, emotionPose, pose, applyFaces, headOf, F, stage, sets, livia, duke, caspian, hugh, xavier, jorah, CAMS } });
