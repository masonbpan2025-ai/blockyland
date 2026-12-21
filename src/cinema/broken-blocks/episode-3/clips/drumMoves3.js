// The performance and the lenses of the drumming skill test (drummingStory.js; film/guides/DRUMMING.md), apart from the
// set's blocks, the cast's costumes and faces, the host, the light and the sound, so the same performance is drawn two
// ways: by the film (drummingFilm.js, in a browser) and by film/scripts/acting-strip.mjs on box figures
// (film/guides/tests/DRUMMING/study.mjs: no browser, every frame in seconds).
// Everything a drummer does is src/cinema/cineDrum.js: the strikes (drumBeats, humanize), the drums (makeDrum), the
// drummers (drummer: the stance, the bob, the strokes as cineGesture.js gestures), the cloth (makeDrumCover, coverPull,
// pullCover). The warden's order is cineGesture.cheer, his hand to the mallet cineGesture.pickUp.
//
//   createDrumMoves({ corps: [four rigged figures], lord }, { GY, pose }) -> { direct, shots, drums, great, cover,
//       mallet, players (who plays when), sound (the strikes of each drum), marks, times, impacts, check() }
import * as T from 'three';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as DR from '../../../cineDrum.js';
import { pushIn, truck, impactCam } from '../../../cineCamera.js';
import { CUT, AT, BEATS, CUES, tiredAt, FPS } from '../../../skillTests/drummingStory.js';

const F = 1 / FPS;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** Where the corps' drums stand (x; the row is on z = 0 and everyone faces -z, the lens's side), the great drum in the middle. */
export const ROW = [4.2, 2.4, -2.4, -4.2];
const SEEDS = [11, 23, 37, 53];
/** A figure's height against the cast's 2.125 m: a drum's skin is at its drummer's hips. */
const tallOf = f => (f.height ?? 2.125) * (f.baseScale ?? 1) / 2.125;

export function createDrumMoves({ corps, lord }, { GY = 3, pose, at = { x: 0, z: 0, yaw: 0 }, lordUntil = Infinity, tired = null, carry = null, land: landAt = null, lift = .8 }) {
  // (clip 17, E, 2026-12-19, added: tired (t, i) -> 0..1, the corps' own spent-ness (default the test's tiredAt: a fresh corps passes () => 0); carry, where the warden carries the mallet
  // (default the test's CARRY); land, where the cloth comes down (a point of the world; default the test's, in the row's frame); lift, how high the cloth is flung (default the test's .8))
  // (clip 17, 2026-12-19, added: lordUntil, the time the warden's strikes end (the story's "strikes it three times": he does not play on with the corps' answer); by default he plays on, as the test)
  // (clip 16-17, 2026-12-17: the test's corps laid on another place: the row's own frame (x along the row, -z the lens's side, the drummers face -z) is turned by at.yaw and moved to (at.x, at.z); every drum stands there, so the drummers' marks, the cloth and the lenses follow)
  const CY = Math.cos(at.yaw), SY = Math.sin(at.yaw);
  const XW = (x, z) => [at.x + x * CY + z * SY, at.z - x * SY + z * CY];
  const Xv = (x, y, z) => { const w = XW(x, z); return v(w[0], y, w[1]); };
  const toL = (x, z) => { const dx = x - at.x, dz = z - at.z; return { x: dx * CY - dz * SY, z: dx * SY + dz * CY }; };
  // ---------------------------------------------------------------- the drums
  const drums = ROW.map((x, i) => { const d = DR.makeDrum({ name: 'drum' + (i + 1), radius: .5, head: .86 * tallOf(corps[i]), seed: 3 + i, shell: ['#8a2c20', '#7e2a24', '#8e3320', '#84281e'][i] }); { const w = XW(x, 0); d.position.set(w[0], GY, w[1]); d.rotation.y = at.yaw; } d.updateMatrixWorld(true); return d; });
  const great = DR.makeDrum({ name: 'great drum', radius: .8, height: .74, head: 1.02, sides: 16, shell: '#6e2018', stud: '#d8b048', seed: 9 }); { const w = XW(0, 0); great.position.set(w[0], GY, w[1]); great.rotation.y = at.yaw; } great.updateMatrixWorld(true);
  const cover = DR.makeDrumCover(great, { colour: '#5a5560', trim: '#3a3640', drop: .34 });
  const mallet = DR.makeMallet(null); mallet.rotation.set(0, 0, 0);

  // ---------------------------------------------------------------- the strikes: one list a drum, the picture's and the sound's
  const beat = (sec, seed, o = {}) => DR.humanize(DR.drumBeats(sec), { seed, ...o });
  const lists = corps.map((fig, i) => {
    const seed = SEEDS[i], more = [-.12, 0, .06, .12][i];           // (the fourth is the most spent, the first the least)
    const both = DR.drumBeats([BEATS.march, BEATS.double]); both[both.length - 1].power = 1.35;
    return [
      ...(i === 1 ? beat(BEATS.solo, seed, { spread: .004 }) : []), ...(i === 1 ? beat(BEATS.after, seed, { spread: .004 }) : []),
      ...DR.humanize(both, { seed, spread: .01 }),
      ...beat(BEATS.first, seed, { spread: .01 }), ...beat(BEATS.second, seed, { spread: .012, tired: clamp(.5 + more) }), ...beat(BEATS.third, seed, { spread: .014, tired: clamp(1 + more) }),
      ...beat(BEATS.answer, seed, { spread: .012 }),
    ];
  });
  const beforeStrikes = beat(BEATS.before, SEEDS[1], { spread: .004 });
  const lordStrikes = [...BEATS.alone.map((t, i) => ({ t, hand: 'R', power: 1.3 + .03 * i })), ...DR.drumBeats(BEATS.lord)].filter(s => s.t < lordUntil);
  lordStrikes[lordStrikes.length - 1].power = 1.45;

  // ---------------------------------------------------------------- the corps
  const players = corps.map((fig, i) => DR.drummer(fig, { drum: drums[i], strikes: lists[i], seed: SEEDS[i], lift: [1.05, 1, .95, 1.08][i], tired: tired ? t => tired(t, i) : t => tiredAt(t, [-.12, 0, .06, .12][i]) }));
  // the "before": the same drummer, the same sticks, the faults the guide names
  const bad = DR.drummer(corps[1], { drum: drums[1], strikes: beforeStrikes, seed: SEEDS[1], sticks: players[1].sticks, mark: players[1].mark, fault: { late: .13, float: true, shoulder: true } });

  // ---------------------------------------------------------------- the warden
  const STAND = { footL: [-.1, .012, 0], footR: [.11, -.015, 0], hips: [0, 0, .008], lean: 0, spine: -.02, headPitch: .02, armR: [.05, .08], elbowR: .2, armL: [.05, -.08], elbowL: .2 };
  const AT_DRUM = { ...DR.DRUM_STANCE, footL: [-.14, .06, 0], footR: [.15, -.06, 0], hips: [0, .015, .04], lean: .07, armL: [.12, -.1], elbowL: .35, armR: [.2, .1], elbowR: .4 };
  const stance = t => { const k = smooth(CUES.pull - .2, CUES.pull + .35, t); return k <= 0 ? STAND : k >= 1 ? AT_DRUM : A.blendPose(STAND, AT_DRUM, k, lord); };
  const P = G.perform(lord), CARRY = carry ?? [.04, -.42, .46], TORN = [.62, .42, .3];   // (where the mallet is carried; where the hand that tore the cloth away ends)
  const head = DR.drumHead(great), FAR = v(0, GY + 2.2, -30);
  const lordMark = DR.standAt(lord, great, { reach: .8, stance: AT_DRUM, stickReach: mallet.userData.tip.length(), hands: 'R' });
  const land = landAt ?? Xv(1.2, GY, -3.0);                                   // where the cloth comes down: in front of the row, between the great drum and the next (the cloth passes 0.3 m clear of that drum and its drummer: outputs probe6.mjs)
  const pull = DR.coverPull(cover, great, { hand: lord.handR, grab: CUES.pull + 11 * F, free: CUES.pull + 17 * F, land, spin: -1, lift });
  const malletRest = { p: head.C.clone().addScaledVector(head.x, .16).addScaledVector(head.u, -.34).addScaledVector(head.n, .04), q: new T.Quaternion().setFromUnitVectors(v(0, 1, 0), head.x.clone().negate().addScaledVector(head.u, .3).normalize()) };
  const times = {
    order: P.add(CUES.order, G.cheer(lord, { side: 'R', pumps: 2, hold: 3, tempo: 1.15 })),
    pull: P.add(CUES.pull, DR.pullCover(lord, { side: 'R', at: pull.grip, to: TORN, rest: false })),
    take: P.add(CUES.take, G.pickUp(lord, { side: 'R', at: malletRest.p, carry: CARRY, reach: 12, wait: 4, lean: .12, from: { arm: [TORN[0] * .96, TORN[1] + .06, TORN[2] - .1] } })),
  };
  const warden = DR.drummer(lord, { drum: great, strikes: lordStrikes, hands: 'R', sticks: { R: mallet }, perf: P, start: { R: { arm: CARRY } }, lift: 1.5, stance, mark: lordMark, keep: true, seed: 7 });
  const _p = v(0, 0, 0), _q = new T.Quaternion(), _s = v(1, 1, 1);
  /** The mallet: under the cloth on the skin; in his fist from the grab (it turns into the fist's line in 4 frames). */
  function malletAt(t) {
    mallet.visible = t >= pull.marks.grab + 2 * F;
    if (t < times.take.grab) { mallet.matrixAutoUpdate = false; mallet.matrix.compose(malletRest.p, malletRest.q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); return; }
    DR.carry(mallet, lord.handR);
    const k = smooth(times.take.grab, times.take.grab + 4 * F, t);
    if (k < 1) { _p.copy(malletRest.p).lerp(mallet.position, k); _q.copy(malletRest.q).slerp(mallet.quaternion, k); mallet.matrix.compose(_p, _q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); }
  }

  // ---------------------------------------------------------------- everyone, at a time
  const act = (fig, r, t, q) => { fig.visible = true; pose(fig, r, t, q); };
  const who = t => players.map((p, i) => (i === 1 && t >= AT.before && t < AT.after ? bad : p));
  function all(t) {
    for (const p of who(t)) p.play(t, act);
    warden.play(t, act); lord.updateMatrixWorld(true);
    pull.pose(t); malletAt(t);
    for (const o of [cover, mallet]) o.updateMatrixWorld(true);
  }
  pull.prime(t => { warden.play(t, act); lord.updateMatrixWorld(true); });
  const direct = Object.fromEntries([...new Set(CUT.map(s => s.scene))].map(s => [s, all]));

  // ---------------------------------------------------------------- the lenses (the row is seen from -z: every drummer from the front)
  const M = players.map(p => p.mark), ML = M.map(m => toL(m.x, m.z)), lmL = toL(lordMark.x, lordMark.z), eye = GY + 1.82, c = (pos, look, fov) => () => ({ pos: Xv(...pos), look: Xv(...look), fov, roll: 0 });
  const impacts = lordStrikes.filter(s => s.t < AT.answer).map(s => ({ t: s.t, pos: head.C.clone(), weight: 2, shake: .07, punch: .025, felt: true }));
  const LENS = [
    pushIn(c([ML[1].x + 1.7, GY + 1.2, -2.7], [ML[1].x, GY + 1.2, .45], 34), { from: AT.solo, rate: .03, arc: -2 }),                         // the drummer and her drum, three-quarter front
    pushIn(c([ML[1].x - 1.0, GY + 1.12, -1.3], [ML[1].x + .05, GY + .93, .1], 30), { from: AT.solo2, rate: .05, arc: 3 }),                   // across the skin
    pushIn(c([ML[1].x + .55, GY + 1.5, -1.75], [ML[1].x, eye - .12, ML[1].z], 27), { from: AT.solo3, rate: .04 }),                            // her face, the sticks coming up into it
    pushIn(c([ML[1].x - .3, GY + 1.25, -3.4], [ML[1].x, GY + 1.15, .5], 34), { from: AT.before, rate: .02 }),                                // before
    pushIn(c([ML[1].x - .3, GY + 1.25, -3.4], [ML[1].x, GY + 1.15, .5], 34), { from: AT.after, rate: .02 }),                                 // after: the same lens
    truck(c([.9, GY + 1.15, -7.1], [.1, GY + 1.6, 1], 42), { from: AT.march, across: -.3, pan: .4 }),                                     // the corps before the host
    pushIn(c([.95, GY + .95, -2.7], [0, GY + 1.8, lmL.z], 36), { from: AT.order, rate: .06 }),                                        // the warden, from low
    truck(c([7.3, GY + 1.5, -2.3], [0, GY + 1.15, .55], 38), { from: AT.double, across: .35, pan: .5 }),                                   // down the line
    pushIn(c([(ROW[2] + ROW[3]) / 2 + .6, GY + 1.3, -3.5], [(ROW[2] + ROW[3]) / 2, GY + 1.25, .7], 36), { from: AT.double2, rate: .04 }),   // two of them
    truck(c([-.7, GY + 1.3, -6.3], [-.1, GY + 1.6, 1], 48), { from: AT.first, across: .25, pan: .4 }),                                       // the first drum
    truck(c([-5.9, GY + 1.35, -4.4], [-1.6, GY + 1.2, .5], 36), { from: AT.second, across: -.25, pan: .5 }),                                // the second, three-quarter from the other end
    pushIn(c([(ROW[0] + ROW[1]) / 2 - .5, GY + 1.3, -3.3], [(ROW[0] + ROW[1]) / 2, GY + 1.2, .7], 36), { from: AT.third, rate: .025, arc: 1.5 }),   // the third: two who are spent
    pushIn(c([1.2, GY + 1.92, -1.0], [0, GY + 2.0, lmL.z], 25), { from: AT.doubt, rate: .05 }),                                       // the warden's face, from the side he looks to (and the sun's)
    pushIn(c([-1.5, GY + 1.5, -4.3], [.15, GY + 1.3, .6], 36), { from: AT.rip, rate: .03, arc: 2 }),                                       // the cloth
    impactCam(pushIn(c([1.25, GY + 1.78, -3.1], [0, GY + 1.5, .7], 40), { from: AT.great, rate: .035, arc: -2 }), impacts),                 // the warden beats it: from above the skin (12 degrees: at 5 its own hoop hid it), under his eyes; the lens shaken by each blow
    pushIn(c([0, GY + 1.45, -7.3], [0, GY + 1.05, 1], 42), { from: AT.answer, rate: .012, arc: 2.5 }),                                      // the drums answer
    truck(c([5.0, GY + 1.7, -5.8], [0, GY + 1.3, 2.2], 40), { from: AT.host, up: .85, along: -.9, across: -.3, pan: 0 }),                  // up and back: the host
  ];
  const SUBJECT = [1, 1, 1, 1, 1, 'lord', 'lord', 0, 2, 'lord', 3, 1, 'lord', 'lord', 'lord', 'lord', 'lord'];
  // who each shot is about (at most five): their heads are what the lens keeps sharp, and in a close shot their drums'
  // skins too ('d1': the second drum's; 'G': the great drum's): with the heads alone the lens opened until a stick on
  // its skin, a metre nearer than the face, was 10 px soft. `soft`: how soft the nearest and farthest of them may be (px).
  const ALL = [0, 1, 2, 3, 'L'], FEW = [[1, 'd1'], ['d1'], [1], [1, 'd1'], [1, 'd1'], ALL, ['L'], ALL, [2, 3, 'd2', 'd3'], ALL, ALL, [0, 1, 'd0', 'd1'], ['L'], ['L', 'G'], ['L', 'G'], ALL, ALL];
  const headAt = k => (k === 'G' ? head.C.clone() : k === 'L' ? Xv(lmL.x, GY + 1.85 * tallOf(lord), lmL.z - .1) : typeof k === 'string' ? DR.drumHead(drums[+k[1]]).C.clone() : Xv(ML[k].x, GY + 1.85 * tallOf(corps[k]), ML[k].z - .1));
  const shots = CUT.map((s, i) => ({ ...s, cam: LENS[i], subject: SUBJECT[i] === 'lord' ? lord : corps[SUBJECT[i]], few: FEW[i].map(headAt), soft: FEW[i].length > 1 && FEW[i].some(k => typeof k === 'string' && k !== 'L') ? 2.5 : .7 }));

  // ---------------------------------------------------------------- the sound's lists and the check
  const sound = [
    ...corps.map((fig, i) => ({ name: fig.name, strikes: i === 1 ? [...lists[i], ...beforeStrikes].sort((a, b) => a.t - b.t) : lists[i], p: -ROW[i] / 7, pitch: [1.22, 1.3, 1.16, 1.26][i], gain: .3 })),
    { name: lord.name, strikes: lordStrikes, p: 0, pitch: .72, gain: .62, great: true },
  ];
  /** What a viewer would name, read on this performance (cineDrum.js auditDrumming); the "before" is left out unless asked for. */
  const check = ({ before = false, posed = all } = {}) => DR.auditDrumming({ drummers: before ? [bad] : [...players, warden], pose: posed, spans: before ? null : { [corps[1].name]: [[0, AT.before - .2], [AT.after + .2, AT.end]] } });
  return { at, XW, Xv, toL, direct, all, shots, drums, great, cover, mallet, players, bad, warden, sound, lists, lordStrikes, beforeStrikes, marks: { corps: M, lord: lordMark, land }, times, pull, impacts, check, cuts: CUT.map(s => s.at) };
}
