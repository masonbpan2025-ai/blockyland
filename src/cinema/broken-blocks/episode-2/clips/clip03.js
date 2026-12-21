import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, truck, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, DAIS, STEP_TOP, MELON } from './clip03/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS } from './clip03/timeline.js';
import { HOPS, MIX, makeSound } from './clip03/sound.js';
import { medalCast, medalFlashes } from './clip03/flash.js';
import { murderCast, murderFlash } from './flashes/murder.js';
import { frontierWorld, frontierFlash } from './flashes/v2/frontier.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 3 (I.3, "Xander's reign of chaos"), the speed process, 2026-12-09. Every moment is its skill's: the lenses camera-shots' (frameFor and shotKind('closeUp'), twoSharp, pushIn), the faces facial-acting's (faceScript: S5 the
// court's laugh and its stop, S6 the duke over his kneeling captains, S3 the whispered two lords), the bodies body-acting's (the kneel is collapse(kind 'knees', stay), the blow's answer is act()'s `answer` beat, the kick's
// timing is kick()'s keys on a seated hip, a living idle), the arms arm-gestures' (armActingMoves.js Act IV: the carry [.02, -.5, .5] held with G.hold, 133; Act VII: throwOver and flight, 144-147, FLY7). Nobody walks. Nothing here
// types an arm angle or drives a pose by a loop.
const sets = await makeSets(frontierWorld());   // (the pocket kit, 2026-12-15: Yan's keep and its white field raised in this world for the captains' flash, yanF)
const { stage, scene, at, F } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => { const [wx, , wz] = at(x, 0, z); return [wx, wz]; };
const M = (x, z, yaw, y = F) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W2(x, z)), yaw, y });
const WEST = PI / 2, EAST = -PI / 2;

// ================================================================== the cast (cast.html's figures, made by the same calls; the captains and the court each their own index)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [xander, wylan, bors, galen, cap0, cap1, ...nobles] = await Promise.all([
  K.makeFigure('xander', { name: 'xander' }), K.makeFigure('wylan', { name: 'wylan' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('galen', { name: 'galen' }),
  copy('frontierCaptain0', () => EC.frontierCaptain(0), 'cap0'), copy('frontierCaptain0', () => EC.frontierCaptain(1), 'cap1'),
  ...[0, 1, 2, 3, 4].map(k => copy('qiNoble0', () => EC.qiNoble(k), `noble${k}`)),
]);
xander.props.crown.visible = true;
for (const f of [wylan, bors, galen, ...nobles]) for (const k of ['sword', 'weapon', 'bow', 'shield']) if (f.props?.[k]) f.props[k].visible = false; // (the court is in session: the swords are drawn in I.4's coup, clip 5, "SHING!"; the cast kit has no scabbard: INVENTIONS I3-11; Galen's bow is borrowed only in I.6, Bors's sword and shield are not in his hands here)
const caps = [cap0, cap1];
// the captains' flash (yanF, 2026-12-15): the same two as copies, so the hall's own stay kneeling (clips/flashes/v2/frontier.js)
const capsY = await Promise.all([copy('frontierCaptain0', () => EC.frontierCaptain(0), 'capY0'), copy('frontierCaptain0', () => EC.frontierCaptain(1), 'capY1')]);
// B-28 (2026-12-14): the flashes' people: the knight and the headsman (clip03/flash.js), Luvale's old duke and his killer (flashes/murder.js, with this clip's own Xander at the table)
const FC = await medalCast(), MC = await murderCast({ xander });
const cast = [xander, wylan, bors, galen, ...caps, ...nobles, ...FC.list, ...MC.list, ...capsY];
const story = { id: 'broken-blocks-2-clip03', subsEndAtCut: true, title: '临淄', englishTitle: "Xander's reign of chaos", noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.throne + 1.0, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { xander: live(31, .04), wylan: live(32, .05), bors: live(33, .06), galen: live(34, .03) };
// the court: BODY S1's line-up (bodyActingMoves.js 61, A.lineup(n, seed, { bases, kinds, looks })): each noble his own stance, his own two gestures and periods, no two moving together
// (the skills-fix round, 2026-12-14; the bases are the court's rest, turned and leant five ways: the test's own bases are fighters' stances with weapons, and the court holds none, B-02)
const NOBLE_IDLE = A.lineup(5, 3, { bases: [REST, A.mirrorPose(REST), A.addPose(REST, { lean: .1, spine: .08, headPitch: .05 }), A.addPose(A.mirrorPose(REST), { lean: .02, twist: .08 }), A.addPose(REST, { lean: -.02, headPitch: -.05, twist: -.06 })],
  kinds: [['adjust', 'glance'], ['glance', 'chinUp'], ['lookDown', 'adjust'], ['glance', 'shiftFoot'], ['chinUp', 'glance']], looks: [1, -1, 1, -1, 1], energy: .08 });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5]; // (armActingMoves.js: CARRY = [.02, -.5, .5], where a hand carries a thing)
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
// the three flashes under Bors's whisper (B-28): each poses only its own people and things; the director hides the rest
const FM = medalFlashes({ cast: FC, xander, act, scene, place: at, headOf, handOf, CARRY }, { medal: S.medal, block: S.block, lift: E.LIFT });
const MU = murderFlash({ cast: MC, act, scene, place: at, headOf }, S.murder);
const YF = frontierFlash({ act, sets, cast: capsY, shots: SHOTS, fps: FPS });
console.info('pocket windows', JSON.stringify(YF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(YF.problems));
sets.sky(YF.pk.sky());
const FLASH = { ...FM.shots, murder: MU, yanF: YF };

// ================================================================== Xander: sprawled on the throne (the sitting pose of clip 1 and episode 1's clip 20, fitted to the throne's seat: thighs on its top), the crown crooked; the arms at rest
const SEAT = M(15.45, 32.0, WEST, DAIS), SEAT_Y = DAIS + .69;
// (ironFigure.js: `sit` fixes both legs at 1.5, so the seat is the hips lowered by `crouch` with the legs and knees given: the same sitting pose, one leg free to kick)
const sX = xander.scale.x, CR = (xander.legLen + (xander.spec.hipLift ?? 0)) * sX - (SEAT_Y - DAIS);
const SPRAWL = { crouch: CR, legL: 1.5, kneeL: 1.5, legR: 1.5, kneeR: 1.5, lean: -.2, spine: -.05, headPitch: .05, headRoll: .1, legLz: -.3, legRz: .3 };
// the kick: body-acting's kick() gives the timing (chamber one frame before the contact, out on it, on him two frames, back by five); the angles are solved for a seated hip (INVENTIONS I3-2)
const KICK = A.kick(xander, { side: 'R', tall: .5 });
const CHAMBER = { legR: 1.6, kneeR: 1.9 };
let OUT = { legR: .62, kneeR: .06 };
const kickKeys = out => [{ f: -4, pose: SPRAWL }, { f: -1, pose: { ...SPRAWL, ...CHAMBER, lean: -.12 }, ease: 'out' }, { f: 0, pose: { ...SPRAWL, ...out, lean: -.12 }, ease: 'even' }, { f: 2, pose: { ...SPRAWL, ...out, lean: -.12 }, ease: 'even' }, { f: 13, pose: SPRAWL, ease: 'smooth' }];
let keys = kickKeys(OUT);
const EASES = { out: k => 1 - (1 - k) ** 2, smooth: k => k * k * (3 - 2 * k), even: k => k };
const keyed = (ks, f) => { if (f <= ks[0].f) return ks[0].pose; if (f >= ks.at(-1).f) return ks.at(-1).pose; let i = 1; while (ks[i].f <= f) i++; const a = ks[i - 1], b = ks[i]; return A.blendPose(a.pose, b.pose, (EASES[b.ease] ?? EASES.smooth)((f - a.f) / (b.f - a.f)), xander); };
const tryOut = (legR, kneeR) => { OUT = { legR, kneeR }; keys = kickKeys(OUT); xanderAct(E.KICK); xander.updateMatrixWorld(true); const so = A.soleOf(xander, 'R'); return [so.x, so.y, so.z].map(x => +x.toFixed(3)); };
const pX = G.perform(xander);
G.hold(pX, 0, 'R', { arm: CARRY });                                                   // (the half-rotten melon in his right fist, in his lap)
let gHurl = null, mHurl = null;
function xanderAct(t) {
  const body = keyed(keys, (t - E.KICK) * FPS);
  const q = pX.pose(t, SEAT, { ...idle.xander(t), ...body, y: DAIS });
  act(xander, SEAT, t, q);
}

// ================================================================== the captains: kneeling on both knees before the dais (collapse 'knees', stay: the skill's kneel), each holding a ripe melon in both hands (CARRY, held); the second is struck on the helmet
const KM = [M(7.0, 30.3, EAST), M(7.0, 33.8, EAST)];
const KN = caps.map((c, i) => A.collapse(c, { at: -1, kind: 'knees', from: REST, mark: KM[i], stay: true, ground: F }));
const KQ = caps.map((c, i) => A.resolve(c, {}, KN[i](1)));
const pC = caps.map(c => { const p = G.perform(c); G.hold(p, 0, 'R', { arm: CARRY }); G.hold(p, 0, 'L', { arm: CARRY }); return p; });
const HITQ = A.addPose(KQ[1].q, { lean: KQ[1].q.lean - .22, spine: (KQ[1].q.spine ?? 0) - .12, headPitch: (KQ[1].q.headPitch ?? 0) + .42, headRoll: .12, twist: -.2 }); // (recoil's torso, as much as a kneeling man gives)
const struck = A.act(cap1, { base: KQ[1].q, beats: [{ name: 'the melon', at: E.HIT, answer: true, react: 3, hit: HITQ, hold: 9, settle: 12, then: KQ[1].q }] });
function capAct(i, t) {
  const r = KQ[i], q = i === 1 ? struck(t) : r.q, w = { x: r.x, z: r.z, yaw: r.yaw, y: r.q.y ?? F };
  act(caps[i], w, t, pC[i].pose(t, w, { ...q, y: w.y }));
}

// ================================================================== Wylan, Bors, Galen, the court: standing, living idles; no arm move the story gives them
const WM = M(5.0, 36.8, yawTo([5.0, 36.8], [15, 32])), BM = M(2.0, 22.6, yawTo([2.0, 22.6], [15, 32])), GM = M(8.2, 42.5, yawTo([8.2, 42.5], [15, 32]));
const NOB = [[0.2, 26.4], [1.8, 26.2], [4.0, 26.0], [6.2, 26.5], [3.0, 28.6]].map(([x, z]) => M(x, z, yawTo([x, z], [12, 32])));
function standAct(f, m, id, t) { act(f, { ...m, y: F }, t, { ...idle[id](t), y: F }); }
const bodies = t => {
  xanderAct(t); capAct(0, t); capAct(1, t);
  act(wylan, { ...WM, y: F }, t, { ...idle.wylan(t), y: F }); act(bors, { ...BM, y: F }, t, { ...idle.bors(t), y: F }); act(galen, { ...GM, y: F }, t, { ...idle.galen(t), y: F });
  nobles.forEach((n, i) => { const r = A.resolve(n, { ...NOB[i], y: F }, NOBLE_IDLE[i](t)); act(n, { x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); }); // (the stance's own feet: A.resolve, as clip 5's play)
};

// ================================================================== the hurl: the duke's right arm, an overarm throw (Act VII: throwOver, then flight at FLY7); it ends on the second captain's helmet
let AIM = null, HAND = null, flyM = null, hops = null, P0 = null;
function prepare() {
  capAct(1, E.RELEASE - .2); AIM = headOf(cap1).add(V(0, .13, 0));
  gHurl = G.throwOver(xander, { side: 'R', at: AIM, from: { arm: CARRY } });
  mHurl = pX.add(E.RELEASE - gHurl.marks.release / FPS, gHurl);
  bodies(E.RELEASE); HAND = handOf(xander, 'R');
  flyM = G.flight(HAND, AIM, { time: E.FLY });
  bodies(E.KICK); P0 = A.soleOf(xander, 'R').clone(); P0.y = DAIS + .03;
  const [, , oz] = at(0, 0, 0), zg = P0.z - oz; // (the foot's own line, in the hall's coordinates: the scroll drifts a little north as it goes)
  const pts = [P0, P(12.9, DAIS + .03, zg - .28), P(11.5, STEP_TOP[11] + .03, zg - .56), P(10.5, STEP_TOP[10] + .03, zg - .84), P(9.5, STEP_TOP[9] + .03, zg - 1.12), P(8.4, F + .03, zg - 1.4)];
  const dur = [HOPS[0] - E.KICK, ...HOPS.slice(1).map((h, i) => h - HOPS[i])];
  hops = pts.slice(1).map((to, i) => G.flight(pts[i], to, { time: dur[i] }));
}
// the burst point: where the melon meets the helmet
function things(t) {
  // the scroll: at the duke's foot, then kicked off the dais and down the half-steps
  const sc = sets.scroll; sc.visible = true;
  if (t < E.KICK) { sc.position.copy(P0); sc.quaternion.copy(qy(WEST)).multiply(sets.FLAT); }
  else {
    let k = t - E.KICK, i = 0; while (i < hops.length - 1 && k > hops[i].time) { k -= hops[i].time; i++; }
    const h = hops[i], u = Math.min(1, k / h.time), landed = t >= HOPS.at(-1);
    sc.position.copy(h.at(k));
    const spin = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), (landed ? 0 : (1 - u) * (3 + i) * 1.2));
    sc.quaternion.copy(qy(WEST)).multiply(sets.FLAT).multiply(spin);
  }
  // the melons: the captains' in both hands; the duke's in his right, then in the air, then the burst
  sets.ripe.forEach((m, i) => { m.visible = true; m.position.copy(handOf(caps[i], 'R').lerp(handOf(caps[i], 'L'), .5)); m.quaternion.copy(qy(caps[i].rotation.y)); });
  const r = sets.rotten;
  if (t < mHurl.release) { r.visible = true; r.position.copy(handOf(xander, 'R')); r.quaternion.copy(qy(xander.rotation.y)); }
  else if (t < E.HIT) { r.visible = true; r.position.copy(flyM.at(t - mHurl.release)); r.rotation.set(t * 9, t * 5, 0); }
  else r.visible = false;
  sets.burst(AIM, t - E.HIT);
}

// ================================================================== faces (facial-acting: S5 a court: the laugh, then its stop; S6 the duke over the kneeling; S3 the whisperers)
const actors = { xander, wylan, bors, galen, cap0, cap1, ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, n])), [FC.knight.name]: FC.knight, [FC.headsman.name]: FC.headsman, luvaleDuke: MC.duke, [MC.killer.name]: MC.killer, capY0: capsY[0], capY1: capsY[1] };
const nobleBeats = nobles.flatMap((n, i) => [
  { who: `noble${i}`, t: .1 + i * .13, emotion: 'joy', amount: .5, look: () => headOf(xander) },
  { who: `noble${i}`, t: E.KICK + .15 + i * .05, emotion: 'fear', amount: .6, look: () => headOf(xander) },
  // (B-28, OPPS-clip03 row 2: FACIAL S5's court, every face its own, with S1's staggered follow, facialActingFilm.js:126-130, 296-302): each laughs at the burst melon on his own beat,
  //  then, one after another as the duke's glare reaches him (`out`), each face drops to fear and the laugh stops
  { who: `noble${i}`, t: E.HIT + .1 + [0, .2, .07, .27, .14][i], emotion: 'joy', amount: [.7, .55, .8, .6, .65][i], look: () => headOf(cap1) },
  { who: `noble${i}`, t: S.out + .12 + [.3, 0, .45, .15, .6][i], emotion: 'fear', amount: [.7, .6, .75, .65, .7][i], look: () => headOf(xander) }]);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { xander: 'contempt', wylan: 'smile', bors: 'doubt', galen: 'neutral', cap0: 'grief', cap1: 'grief', ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, 'smile'])), ...FM.opening, ...MU.opening, ...YF.opening },
  beats: [
    ...nobleBeats, ...FM.beats, ...MU.beats,
    { who: 'xander', t: S.block, emotion: 'contempt', amount: .4, look: () => headOf(cap1), snap: true }, { who: 'xander', t: S.captains, emotion: 'contempt', amount: .4, look: () => headOf(cap1), snap: true }, // (back in the hall after a flash)
    { who: 'xander', t: .2, emotion: 'smile', amount: .5, look: () => P(5, 7.8, 32) },
    { who: 'xander', t: E.KICK - .3, emotion: 'smile', amount: .65, look: () => P0 },
    { who: 'xander', t: E.KICK + .6, emotion: 'contempt', amount: .55, look: () => headOf(cap0) },
    { who: 'xander', t: S.bors, emotion: 'contempt', amount: .4, look: () => headOf(cap1) },
    { who: 'wylan', t: E.KICK + .2, emotion: 'neutral', amount: .5, look: () => headOf(xander) },
    { who: 'wylan', t: E.GA + 3.5, emotion: 'notice', amount: .6, look: () => headOf(xander) },
    { who: 'wylan', t: E.XA + 1.6, emotion: 'surprise', amount: .8, look: () => headOf(xander) },
    { who: 'wylan', t: E.XA + 3.0, emotion: 'fury', amount: .45, look: () => headOf(xander) },
    { who: 'cap0', t: 1, emotion: 'grief', amount: .45, look: () => headOf(xander) },
    { who: 'cap1', t: 1, emotion: 'fear', amount: .4, look: () => headOf(xander) },
    { who: 'cap0', t: E.HIT, emotion: 'surprise', amount: .7, look: () => headOf(cap1) },
    { who: 'cap1', t: E.HIT, emotion: 'alarm', amount: .85, look: () => headOf(xander) },
    { who: 'bors', t: E.GA, emotion: 'doubt', amount: .5, look: () => headOf(xander) },
    { who: 'galen', t: E.BA + 1, emotion: 'contempt', amount: .3, look: () => headOf(cap1) },
    { who: 'galen', t: E.XA + 1, emotion: 'resolve', amount: .5, look: () => headOf(xander) },
    { who: 'bors', t: E.XA + 1, emotion: 'fear', amount: .5, look: () => headOf(xander) },
  ],
  lines: [{ ...LINES[0], emotion: 'fury', amount: .45, after: 'doubt', look: () => headOf(xander) }, { ...LINES[1], emotion: 'contempt', amount: .4, after: 'resolve', look: () => headOf(cap1) },
    { ...LINES[2], to: 'cap1', emotion: 'fury', amount: .7, after: 'contempt' }] });
const ALLN = nobles.map((n, i) => `noble${i}`);
const FACES = { hall: ['xander', 'wylan', ...ALLN], throne: ['xander'], steps: ['xander'], bors: ['bors'], medal: FM.shots.medal.faces, block: FM.shots.block.faces, borsB: ['bors'], murder: MU.faces, captains: ['cap0', 'cap1'], bors2: ['bors'], galen: ['galen'], wylan: ['wylan'], captains2: ['cap1', 'cap0'],
  decree1: ['xander'], wylan2: ['wylan'], decree2: ['xander'], yanF: YF.faces, decree2B: ['xander'], throw: ['xander'], hit: ['cap1', 'cap0', ...ALLN], out: ['xander'], fin: ['xander', 'cap0', 'cap1', 'wylan', ...ALLN] };
// (the skills-fix round's tilt follow-up, 2026-12-14: a head's roll held within 10 degrees, the rule clips 15 and 16 keep by clamping the head's own roll. Here the roll that is held is
//  the eye line's against the horizontal, so a roll the neck or the body carries (a sprawl, a lunge, a recoil) is held too: the head's own roll is turned back by what is over.)
const ROLL_MAX = 10 * Math.PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) {
  const fl = FLASH[name]; FM.off(); MU.off();
  if (fl) { sets.scroll.visible = sets.rotten.visible = false; sets.ripe.forEach(m => { m.visible = false; }); fl.pose(t); return; }   // (a flash: the hall's things put out of it)
  bodies(t); if (hops) things(t);
}
const scene_ = () => t => { YF.pk.sync(t); const n = shotAt(t).name;   // (the pocket kit: sync first, every frame)
  pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { keep: scene_() };
prepare();

// ================================================================== the lenses: the camera skill's own calls (CAMERA_SHOTS; the pattern clips 12 and 16 now use; the skills-fix round, 2026-12-14)
// framedShot / frameFor with a shotKind, solved on the figures as the film poses them (cineShots.js 145, 197), each hold moving. One subject: no lens of the clip's own, so the look rig
// gives it its lens focused on the face (cineLook.js 988, 1047-1059; B-36); two: twoSharp (cineShots.js 486, CAMERA S15 cameraShotsFight.js 210); a group: fewSharp, at most five sharp
// (cineCrowdShots.js 94, as armyRushBattleFocus.js 30). No `fixed`, `sharpOn` or f/8 `deep` any more. The close-ups keep the speed build's sizes, sides and push rates (the user, B-02: "clip 3 looks good").
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip03 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from, rate, arc });
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const bearing = (fromXZ, yaw, camXZ) => { const f = [-Math.sin(yaw), -Math.cos(yaw)], r = [-f[1], f[0]], d = [camXZ[0] - fromXZ[0], camXZ[1] - fromXZ[1]]; return Math.atan2(d[0] * r[0] + d[1] * r[1], d[0] * f[0] + d[1] * f[1]) * 180 / PI; }; // (frameFor's `side`, degrees from the front)
const close = (what, fig, t0, o, from, rate) => framed(what, fig, [{ t: t0, ...shotKind('closeUp'), ...o }], { from, rate });
const XS = [15.45, 32.0]; // (the duke's seat, the hall's coordinates)
// hall and fin: the framing and composition the user approved (B-02) are kept as they were; under them, the skill: FACIAL S5's court dolly (facialActingFilm.js 302 lineCam: a dolly
// along the line, here slow for the far lens), and fewSharp on at most five (the rest of the court soft)
const APPROVED = { hall: { pos: [-5.0, 7.8, 31.4], look: [11.5, 7.6, 32.0], fov: 50, rate: .03, across: .35 }, fin: { pos: [12.6, 9.4, 27.0], look: [4.0, 7.0, 33.5], fov: 50, rate: .02, across: .25 } };
const approved = (name, from) => { const a = APPROVED[name]; return pushIn(truck(() => ({ pos: P(...a.pos), look: P(...a.look), fov: a.fov }), { from, across: a.across }), { from, rate: a.rate }); };
const LAND = () => hops.at(-1).at(hops.at(-1).time);
// (the tilt follow-up, 2026-12-14: a close-up's Dutch tilt is the closeUp kind's 10 degrees (cineShots.js 560), turned against the head where the head leans the lens's way (tilt: -10),
//  so the picture never adds the two: before, the duke's sprawl and the lens leaned the same way, 21-34 degrees in the picture)
const CAMS = {
  hall: few(approved('hall', S.hall), [nobles[1], nobles[4], nobles[2], wylan], { behind: 2.5 }),
  // throne: the kick, framedShot on the duke with the scroll at his foot inside (`also`), from the side the speed build's lens stood on
  throne: framed('throne', xander, [{ t: E.KICK, ...shotKind('free'), size: .7, height: 1.1, fov: 45, side: bearing(XS, WEST, [11.6, 28.8]), also: [P0] }], { from: S.throne, rate: .05 }),
  // steps: the duke and the scroll's way down the half-steps (`also`: where it comes to rest), both sharp
  // steps: the scroll's hops down the steps, a thing and not a figure (frameFor sizes figures; a point has no height, cineShots.js 146): the speed build's lens laid on the steps, kept, as clip 16's
  // `prints`, now pushed in with an arc; the scroll and the duke sharp (fewSharp), not the whole hall at f/8
  steps: few(pushIn(() => ({ pos: P(10.4, 7.6, 27.0), look: P(10.4, 7.0, 30.6), fov: 60 }), { from: S.steps, rate: .04, arc: 1.5 }), [() => sets.scroll.getWorldPosition(V(0, 0, 0)), xander], { behind: 4 }),
  bors: close('bors', bors, S.bors + .5, { size: 1.6, side: 'frontRight', height: 'chest', tilt: 0 }, S.bors, .03),
  // the flashes (B-28): their own lenses (clip03/flash.js, flashes/murder.js); Bors between them on the same close-up
  medal: FM.shots.medal.cam, block: FM.shots.block.cam, murder: MU.cam,
  borsB: close('borsB', bors, S.borsB + .5, { size: 1.8, side: 'frontRight', height: 'chest', tilt: 0 }, S.borsB, .03),
  // captains: FACIAL S6 (facialActingFilm.js 306 pairCam: the two at the eyes' height, square to them, pushing in), the kit's two-shot under twoSharp
  captains: twoSharp(framed('captains', caps, [{ t: S.captains + .5, ...shotKind('twoShot'), size: .55, height: 'eye', facing: EAST, side: -60, fov: 40 }], { from: S.captains, rate: .05 }), cap0, cap1),
  bors2: close('bors2', bors, S.bors2 + .5, { size: 2.0, side: 'frontRight', height: 'chest', tilt: 0 }, S.bors2, .04),
  galen: close('galen', galen, S.galen + .5, { size: 1.6, side: 'frontLeft', height: 'chest', tilt: 0 }, S.galen, .03),
  wylan: close('wylan', wylan, S.wylan + .5, { size: 1.6, side: 'frontRight', height: 'chest', tilt: 0 }, S.wylan, .03),
  captains2: close('captains2', cap1, S.captains2 + .5, { size: 1.1, side: 'front', height: 'chest', headroom: .12, tilt: 0 }, S.captains2, .03),   // (from his front: from the side his bowed head read as a 36-degree lean)
  // (parity round, 2026-12-15: CAMERA S14's push is 8% a second: decree1, wylan2, decree2 and out were 3-4%; wylan2 was level, now tilted as the test)
  decree1: close('decree1', xander, S.decree1 + .5, { size: 1.7, side: 'frontLeft', height: 'chest', tilt: -10 }, S.decree1, .08),
  wylan2: close('wylan2', wylan, S.wylan2 + .5, { size: 2.0, side: 'frontRight', height: 'chest', tilt: 0 }, S.wylan2, .08),   // (the tilt sweep, 2026-12-15: a listener, level; Xander's raging decree keeps its tilt: decree1, decree2, out)
  decree2: close('decree2', xander, S.decree2 + .5, { size: 1.4, side: 'frontRight', height: 'chest', tilt: -10 }, S.decree2, .08),
  // throw: ARM G12's own lens (armActingMoves.js 239: on the throwing arm's side, 68 degrees off his front, 1.4 m up, fov 36, the target's side of the picture open, creeping in 1 % with an arc of .4)
  throw: framed('throw', xander, [{ t: E.RELEASE - .1, ...shotKind('free'), size: .62, height: 1.4, fov: 36, side: 68, x: -.3 }], { from: S.throw, rate: .01, arc: .4 }),
  // hit: the man it is for, framedShot on the struck captain as it bursts on his helmet, pushed in
  hit: framed('hit', cap1, [{ t: E.HIT, ...shotKind('free'), size: .8, height: 'chest', fov: 36, side: -60, x: .15 }], { from: S.hit, rate: .05 }),
  out: close('out', xander, S.out + .5, { size: .95, side: 'front', height: 'chest', tilt: -10 }, S.out, .08),
  fin: few(approved('fin', S.fin), [cap0, cap1, wylan, nobles[2], nobles[3]], { behind: 3 }),   // (B-28: the user's framing kept; the two nobles nearest the lens sharp too, their silence the subject: at most five)
  yanF: YF.cam,   // (CAMERA S12's flash, the montage's medium, pushed 30% a second: clips/flashes/v2/frontier.js)
};
CAMS.decree2B = CAMS.decree2;   // (the wind-up's own lens runs on through the flash)
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the film's own light (by day; the high windows declared as its sources); each shot names its subject
const rig = createLookRig(stage, { default: 'natural' });
const SUBJECT = { hall: [xander, ...nobles], throne: xander, steps: xander, bors: bors, medal: FM.shots.medal.subject, block: FM.shots.block.subject, borsB: bors, murder: MU.subject, captains: caps, bors2: bors, galen: galen, wylan: wylan, captains2: cap1, decree1: xander, wylan2: wylan, decree2: xander, yanF: YF.subject, decree2B: xander, throw: xander, hit: cap1, out: xander, fin: [xander, ...caps] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'yanF' ? YF.look() : { name: 'natural', subject: SUBJECT[sh.name], ...(sh.name === 'murder' ? { sources: MU.sources } : FLASH[sh.name] ? {} : { sources: sets.lightSources }) } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 303, ...MIX, ...opts });
await director.mount({ shots: litShots, light: YF.pk.light((site, t) => { const fl = FLASH[shotAt(t).name]; sets.light(site, t, fl?.key ?? 'e2Hall', fl?.L ?? K.LIGHT_I); }), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { FM, MU, FC, MC, tryOut, stage, sets, xander, wylan, bors, galen, caps, nobles, pX, mHurl, gHurl, AIM, P0, HAND, handOf, headOf, KQ, struck } });
