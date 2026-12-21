// War drums for any film (film/guides/DRUMMING.md; the test: film/guides/tests/DRUMMING/). One list of strikes
// ({ t, hand, power }) is the source of the picture and of the sound, so a stick cannot land off its drum beat.
//
//   the rhythm     beatTimes(t0, t1, bpm)            the times of the strikes of a steady beat (two a beat)
//                  drumBeats([{ from, to, bpm, power, hands, accent }]) -> strikes   (a doubling is two sections)
//                  humanize(strikes, { seed, spread, tired })                         one drummer's own list: a few
//                                                    milliseconds off the others; tired: late, weak, strokes dropped
//                  timingSpread([strikes, ...])      how far apart the drummers' strikes of one beat are (seconds)
//   the things     makeDrum({ radius, head, tilt })  a barrel drum on a cradle; makeDrumCover(drum), coverPull(...)
//                  makeDrumStick(hand), makeMallet(hand)
//   a drummer      standAt(fig, drum)                the mark, found from the reach (not typed)
//                  drummer(fig, { drum, strikes })   -> { play(t, apply), mark, sticks, P, tired(t) }: the stance, the
//                                                    bob on the beat, both arms' strokes as cineGesture.js gestures
//                                                    (the hand's path solved by IK, the wrist cocking and snapping)
//                  pullCover(fig, { cover })         the gesture that rips a cover off a drum
//                  drumFace(who, strikes, { tired }) beats for cineFaceAct.js faceScript
//   the sound      playDrums(E, strikes, { gain })   epicSound.js war drums at the strikes' own times
//   the check      auditDrumming({ drummers })       what a viewer would name: a stick off its sound, out of the fist,
//                                                    through the skin, an arm swung from the shoulder, no whip, no
//                                                    rebound, a body that does not play, two drummers in step
//   a crowd        drumStroke, drumPose, drumPoseAt  arm angles for instanced copies (no wrist, no IK), far from the lens
import * as T from 'three';
import * as G from './cineGesture.js';
import * as A from './cineActing.js';
import { wristFists } from './ironFigure.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const easeIn = k => k * k * k;                         // the downstroke speeds up into the head
const easeOut = k => 1 - (1 - k) * (1 - k);            // the lift slows at the top
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const rnd = (a, b = 0, c = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const other = h => (h === 'R' ? 'L' : 'R');

// ------------------------------------------------------------------ the rhythm
/** The strikes of a steady beat between t0 and t1: two a beat (the right stick on the beat, the left half a beat later). */
export function beatTimes(t0, t1, bpm, offset = 0) {
  const out = [], dt = 30 / bpm;
  for (let t = Math.ceil((t0 - offset) / dt - 1e-9) * dt + offset; t < t1 - 1e-9; t += dt) out.push(t);
  return out;
}

/**
 * A list of strikes from sections of steady beat: drumBeats([{ from, to, bpm, power = 1 | [first, last], hands = 'RL'
 * | 'R' | 'L', first = 'R', accent = 0 (every n-th strike is louder), accentBy = .25 }]) -> [{ t, hand, power, bpm }].
 * 'RL': both sticks, two strikes a beat, the right on the beat (beatTimes); one hand: one strike a beat.
 * A tempo doubled on an order is two sections: { to: T, bpm: 90 }, { from: T, bpm: 180 }.
 */
export function drumBeats(sections) {
  const out = [];
  for (const s of [].concat(sections)) {
    const { from, to, bpm, power = 1, hands = 'RL', first = hands[0] ?? 'R', accent = 0, accentBy = .25 } = s;
    const dt = (hands.length > 1 ? 30 : 60) / bpm, n = Math.max(0, Math.ceil((to - from) / dt - 1e-6));
    for (let i = 0; i < n; i++) {
      const p = Array.isArray(power) ? mix(power[0], power[1], n > 1 ? i / (n - 1) : 0) : power;
      out.push({ t: from + i * dt, hand: hands.length > 1 ? (i % 2 ? other(first) : first) : hands, power: p + (accent && i % accent === 0 ? accentBy : 0), bpm });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * One drummer's own strikes: humanize(strikes, { seed, spread = .008 (s: how far he is from the beat), tired = 0 (0..1,
 * or t => 0..1), late, miss, weak (what tiredness does; by default from `tired`), minGap = .13 }) -> strikes with
 * `of` (the time of the beat each belongs to). Fresh drummers are a few milliseconds apart (never in step like
 * copies); tired ones come late and never early (up to 0.13 s), hit weaker (to 55%) and drop strokes (to 22%).
 */
export function humanize(strikes, { seed = 1, spread = .008, tired = 0, late = null, miss = null, weak = null, minGap = .13 } = {}) {
  const own = (rnd(seed, 1) - .5) * spread, out = [], last = {};
  strikes.forEach((s, i) => {
    const u = clamp(typeof tired === 'function' ? tired(s.t) : tired), L = late ?? .13 * u, M = miss ?? .22 * u * u, W = weak ?? .45 * u;
    if (i > 0 && M > 0 && rnd(seed, i, 7) < M) return;                    // a stroke he has not the arm for
    let t = s.t + own + (rnd(seed, i, 2) - .5) * spread + L * (.25 + .75 * rnd(seed, i, 3));
    if (last[s.hand] !== undefined && t < last[s.hand] + minGap) t = last[s.hand] + minGap;
    last[s.hand] = t;
    out.push({ ...s, t, power: s.power * (1 - W * (.5 + .5 * rnd(seed, i, 4))), of: s.of ?? s.t });
  });
  return out.sort((a, b) => a.t - b.t);
}

/** How far apart several drummers' strikes of the same beat are: timingSpread([strikes, ...]) -> { mean, max, beats } (seconds). */
export function timingSpread(lists) {
  const by = new Map();
  for (const list of lists) for (const s of list) { const k = Math.round((s.of ?? s.t) * 1e4); if (!by.has(k)) by.set(k, []); by.get(k).push(s.t); }
  let sum = 0, max = 0, n = 0;
  for (const ts of by.values()) { if (ts.length < 2) continue; const d = Math.max(...ts) - Math.min(...ts); sum += d; max = Math.max(max, d); n++; }
  return { mean: n ? sum / n : 0, max, beats: n };
}

// ------------------------------------------------------------------ a crowd's arms (instanced copies: no wrist, no IK)
/** Arm angles (forward pitch from hanging), the arm at contact and at the top of the lift; the stroke's shares of a cycle. */
export const STROKE = { hit: 1.05, top: 2.35, elbowHit: .25, elbowTop: 1.45, rebound: .12, lift: .7 };
function strokeCurve(k) {
  const S = STROKE;
  if (k < S.rebound) { const u = k / S.rebound; return { arm: mix(S.hit, S.hit + .45, easeOut(u)), elbow: mix(S.elbowHit, .9, easeOut(u)) }; }
  if (k < S.lift) { const u = (k - S.rebound) / (S.lift - S.rebound); return { arm: mix(S.hit + .45, S.top, easeOut(u)), elbow: mix(.9, S.elbowTop, easeOut(u)) }; }
  const u = (k - S.lift) / (1 - S.lift); return { arm: mix(S.top, S.hit, easeIn(u)), elbow: mix(S.elbowTop, S.elbowHit, easeIn(u)) };
}
/**
 * One arm's stroke at time t for a tempo: the phase k in [0,1) since its last contact and the arm's angles.
 * @returns {{arm:number, elbow:number, k:number, contact:boolean}}
 */
export function drumStroke(t, bpm, hand = 'R', offset = 0) {
  const period = 60 / bpm, start = offset + (hand === 'L' ? period / 2 : 0);
  const k = (((t - start) / period) % 1 + 1) % 1;
  return { ...strokeCurve(k), k, contact: k < .02 };
}
const crowdBody = hitNow => ({ lean: .14 + .05 * hitNow, lift: -.03 * hitNow, headPitch: .12 + .1 * hitNow, expr: 'fierce' });
/** A crowd drummer's pose at t: both arms, the body leaning into the hit. */
export function drumPose(t, bpm, offset = 0) {
  const R = drumStroke(t, bpm, 'R', offset), L = drumStroke(t, bpm, 'L', offset);
  const hitNow = Math.max(1 - Math.min(R.k, 1 - R.k) / .08, 1 - Math.min(L.k, 1 - L.k) / .08, 0);
  return { armR: R.arm, elbowR: R.elbow, armL: L.arm, elbowL: L.elbow, ...crowdBody(hitNow) };
}
/** The same from a list of strikes (a doubling, a ragged third drum): drumPoseAt(t, strikes) -> the keys drumPose gives. */
export function drumPoseAt(t, strikes) {
  const one = hand => {
    let a = null, b = null; for (const s of strikes) { if (s.hand !== hand) continue; if (s.t <= t) a = s.t; else { b = s.t; break; } }
    if (a === null && b === null) return { arm: STROKE.hit + .2, elbow: .5, near: 9 };
    if (a === null) a = b - .5; if (b === null) b = a + .5;
    const k = b - a > 1.2 ? (t - a < .3 ? (t - a) / .3 * STROKE.lift : b - t < .36 ? 1 - (b - t) / .36 * (1 - STROKE.lift) : STROKE.lift) : (t - a) / (b - a);
    return { ...strokeCurve(clamp(k, 0, .9999)), near: Math.min(t - a, b - t) };
  };
  const R = one('R'), L = one('L'), hitNow = Math.max(0, 1 - Math.min(R.near, L.near) / .04);
  return { armR: R.arm, elbowR: R.elbow, armL: L.arm, elbowL: L.elbow, ...crowdBody(hitNow) };
}

// ------------------------------------------------------------------ the things
function pixelTexture(cols, rows, paint) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = cols; c.height = rows; const g = c.getContext('2d');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { g.fillStyle = paint(x, y); g.fillRect(x, y, 1, 1); }
  const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t;
}
const shade = (hex, k) => '#' + new T.Color(hex).multiplyScalar(k).getHexString();
const matOf = (colour, map, o = {}) => new T.MeshStandardMaterial({ color: map ? '#ffffff' : colour, ...(map ? { map } : {}), roughness: .86, metalness: 0, flatShading: true, ...o });
const box = (parent, size, at, mat, name) => { const m = new T.Mesh(new T.BoxGeometry(...size), mat); m.position.set(...at); m.castShadow = m.receiveShadow = true; if (name) m.name = name; parent.add(m); return m; };

/**
 * A stick in a fist: gripped a quarter up from its butt, its tip at userData.tip (the stick's own +Y).
 * makeDrumStick(hand, { color, tip, length = .5, thick = .045, knob = [.075, .08], hold = .25, pitch = 2.66 })
 * pitch: how the stick lies on the grip. 2.66 (the default) points it forward and down from the forearm, for a crowd
 * copy, which has no wrist. A drummer of drummer() gets Math.PI: the stick on the forearm's line, and the wrist cocks it.
 */
export function makeDrumStick(hand, { color = '#d8c8a0', tip = '#ece2c8', length = .5, thick = .045, knob = [.075, .08], hold = .25, pitch = 2.66, name = 'drumstick' } = {}) {
  const g = new T.Group(); g.name = name;
  const y0 = -hold * length, y1 = (1 - hold) * length;
  box(g, [thick, length, thick], [0, (y0 + y1) / 2, 0], new T.MeshStandardMaterial({ color, roughness: .7 }), 'shaft');
  box(g, [knob[0], knob[1], knob[0]], [0, y1 + knob[1] / 2 - .035, 0], new T.MeshStandardMaterial({ color: tip, roughness: .6 }), 'knob');
  g.rotation.set(pitch, 0, 0); g.userData.keepIn = true;       // (keepIn: stays on the hand when the figure is copied for a crowd)
  g.userData.tip = V(0, y1 + knob[1] - .045, 0); g.userData.butt = V(0, y0, 0); g.userData.stick = true;
  hand?.add(g); return g;
}
/** A great drum's mallet: a long haft and a bound head. makeMallet(hand, { length = .72, head = [.15, .17] }). */
export function makeMallet(hand, { length = .72, thick = .055, head = [.15, .17], color = '#6e4a2a', tip = '#d9c9a2', pitch = Math.PI, hold = .2 } = {}) {
  return makeDrumStick(hand, { color, tip, length, thick, knob: head, hold, pitch, name: 'mallet' });
}
/** A stick that is not a child of the hand (one picked up in the film) put in a hand for this frame: carry(stick, hand, pitch). */
const _cm = new T.Matrix4(), _cq = new T.Quaternion();
export function carry(stick, hand, pitch = Math.PI) {
  hand.updateWorldMatrix(true, false);
  stick.matrixAutoUpdate = false; stick.matrix.copy(hand.matrixWorld).multiply(_cm.makeRotationX(pitch));
  stick.matrix.decompose(stick.position, stick.quaternion, stick.scale); stick.updateMatrixWorld(true);
}

/**
 * A war drum: a barrel of staves between two hoops, a skin on top, on a cradle of two posts and an axle. Its origin is
 * on the ground under its middle; the one who beats it stands on its +Z side with the drum's own yaw
 * (drum.rotation.y = the drummer's yaw). tilt: rad the skin leans toward him (a great drum: 0.4-0.6).
 * makeDrum({ radius = .5 (of the skin), height = .56 (of the barrel), head = .86 (the skin's middle above the ground: at
 * the drummer's hips, 0.6 of his shoulder's height, so his forearm comes DOWN onto it; a higher skin asks more of the
 * wrist than a wrist has, and the tip stops short: the check's off-sound),
 * tilt = 0, sides = 12, shell, hoop, skin, stand, stud, seed })
 * userData.drum: { radius, sides, head (an Object3D at the skin's middle: +Y out of the skin, -Z away from the
 * drummer), skin (the mesh: it dips on a strike, drumAnswer), body, height }
 */
export function makeDrum({ name = 'drum', radius = .5, height = .56, head = .86, tilt = 0, sides = 12, shell = '#8a2c20', hoop = '#2c1c14', skin = '#d2bf92', stand = '#5c3e24', stud = '#c9a544', seed = 1 } = {}) {
  const g = new T.Group(); g.name = name;
  const body = new T.Group(); body.name = 'drum body'; body.position.y = head; body.rotation.x = tilt; g.add(body);   // it turns about the skin's middle
  const R0 = radius + .02, Rm = R0 * 1.1, px = 4;
  const staves = pixelTexture(sides * px, 8, (x, y) => { const s = Math.floor(x / px); return shade(shell, (x % px === 0 ? .7 : .88 + .2 * rnd(seed, s, 1)) * (y === 0 || y === 7 ? .8 : 1)); });
  const shellM = matOf(shell, staves), hoopM = matOf(hoop, null, { roughness: .7 }), studM = matOf(stud, null, { roughness: .45, metalness: .5 });
  const ring = (rt, rb, h, y, mat, open = true) => { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, sides, 1, open), mat); m.position.y = y; m.castShadow = m.receiveShadow = true; body.add(m); return m; };
  ring(R0, Rm, height / 2, -height / 4, shellM); ring(Rm, R0, height / 2, -3 * height / 4, shellM);
  ring(R0 + .035, R0 + .035, .075, -.058, hoopM, false); ring(R0 + .035, R0 + .035, .075, -height + .04, hoopM, false);
  for (let i = 0; i < sides; i++) { const a = (i + .5) * 2 * Math.PI / sides, r = (R0 + .035) * Math.cos(Math.PI / sides) + .008; const m = box(body, [.055, .045, .03], [Math.sin(a) * r, -.058, Math.cos(a) * r], studM, 'stud'); m.rotation.y = a; }
  const hide = pixelTexture(16, 16, (x, y) => { const d = Math.hypot(x - 7.5, y - 7.5) / 8; return shade(skin, (d < .42 ? .9 : 1) * (.95 + .09 * rnd(seed, x, y + 40))); });
  const skinM = [matOf(shade(skin, .8)), matOf(skin, hide, { flatShading: false, roughness: .95 }), matOf(shade(skin, .8))];
  const skinMesh = new T.Mesh(new T.CylinderGeometry(radius, radius, .03, sides), skinM); skinMesh.position.y = -.015; skinMesh.name = 'drum skin'; skinMesh.receiveShadow = true; body.add(skinMesh);
  const headAt = new T.Object3D(); headAt.name = 'drum head'; body.add(headAt);
  // the cradle: an axle through the barrel's middle, a post and a foot on each side (it stays upright when the barrel leans)
  const standM = matOf(stand, pixelTexture(4, 8, (x, y) => shade(stand, .85 + .25 * rnd(seed, x + 9, y)))), mid = V(0, -height / 2, 0).applyEuler(body.rotation).add(body.position), px0 = Rm + .11;
  box(g, [2 * px0 + .16, .1, .1], [0, mid.y, mid.z], standM, 'axle');
  for (const sx of [-1, 1]) { box(g, [.13, mid.y + .12, .13], [sx * px0, (mid.y + .12) / 2, mid.z], standM, 'post'); box(g, [.15, .1, Math.max(.9, radius * 2)], [sx * px0, .05, mid.z], standM, 'foot'); }
  g.userData.kind = 'drum';
  g.userData.drum = { radius, sides, height, tilt, head: headAt, skin: skinMesh, body, skinY: -.015 };
  return g;
}
/** The skin's frame in the world: { C (its middle), n (out of it), u (in it, away from the drummer), x (in it, to the drummer's right), radius }. */
export function drumHead(drum) {
  const d = drum.userData.drum; drum.updateWorldMatrix(true, true);
  const q = d.head.getWorldQuaternion(new T.Quaternion()), s = d.head.getWorldScale(V()).x;
  return { C: d.head.getWorldPosition(V()), n: V(0, 1, 0).applyQuaternion(q), u: V(0, 0, -1).applyQuaternion(q), x: V(1, 0, 0).applyQuaternion(q), radius: d.radius * s };
}
/**
 * The skin gives under a blow and rings: drumAnswer(drum, strikes, t) (call it every frame). It gives 1.2 cm at a full
 * stroke and never more than 1.7: the hoop's top face is 2 cm under the skin's, and a skin that sank past it was hidden
 * by it, the whole drum head dark for the frame of the blow (the first build, at a great drum's blows of power 1.3).
 */
export function drumAnswer(drum, strikes, t) {
  const d = drum.userData.drum; let last = null;
  for (const s of strikes) { if (s.t > t) break; last = s; }
  const dt = last ? t - last.t : 9;
  d.skin.position.y = d.skinY - (dt < .5 ? .012 * clamp(last.power, .2, 1.4) * Math.exp(-dt / .07) * Math.cos(dt * 52) : 0);
}

/**
 * A thick cloth over a drum (a silenced drum): a top and a skirt of hanging panels, each on its own hinge.
 * makeDrumCover(drum, { colour, trim, drop = .3 }) -> a group to add to the SCENE (coverPull() places it every frame).
 * userData.cover: { flaps, grip (an Object3D on the rim at the drummer's side: where a hand takes it), R, drop }
 */
export function makeDrumCover(drum, { colour = '#55505c', trim = '#3a3640', drop = .3, seed = 3 } = {}) {
  const d = drum.userData.drum, sides = d.sides, R = d.radius + .075, g = new T.Group(); g.name = 'drum cover';
  const wool = pixelTexture(8, 8, (x, y) => shade(colour, .86 + .24 * rnd(seed, x, y))), M = matOf(colour, wool, { roughness: 1 }), Mt = matOf(trim, null, { roughness: 1 });
  const top = new T.Mesh(new T.CylinderGeometry(R, R, .04, sides), M); top.position.y = .025; top.castShadow = true; g.add(top);
  const flaps = [], w = 2 * R * Math.tan(Math.PI / sides) + .01, rin = R * Math.cos(Math.PI / sides);
  for (let i = 0; i < sides; i++) {
    const a = (i + .5) * 2 * Math.PI / sides, hinge = new T.Group(), flap = new T.Group(); hinge.position.set(Math.sin(a) * rin, .03, Math.cos(a) * rin); hinge.rotation.y = a; hinge.add(flap); g.add(hinge);
    box(flap, [w, drop, .03], [0, -drop / 2, 0], M); box(flap, [w, .05, .034], [0, -drop + .025, 0], Mt);
    flap.userData.a = a; flaps.push(flap);
  }
  const grip = new T.Object3D(); grip.position.set(0, -.04, R + .02); g.add(grip);
  g.userData.cover = { flaps, grip, R, drop, seed };
  return g;
}
const _ha = V(), _hb = V(), _hq = new T.Quaternion(), _hq2 = new T.Quaternion();
/**
 * A cover ripped off a drum by a hand: coverPull(cover, drum, { hand (the Object3D that takes it), grab, free (seconds:
 * the hand closes on it; it leaves the hand), land: where it comes down (a world point on the ground), spin = 1,
 * lift = .55: how high its arc is, m (higher when it must pass over a drum beside it) })
 * -> { pose(t), grip (the world point the hand goes to), marks: { grab, free, down } }. Before `grab` it lies on the
 * drum; from grab to free its rim is in the hand and the rest drags behind, the panels flying out; then it is thrown
 * on an arc and lies where it lands. Use pullCover() for the arm.
 */
export function coverPull(cover, drum, { hand, grab, free, land, spin = 1, lift = .55 }) {
  const c = cover.userData.cover, H = drumHead(drum), rest = { p: H.C.clone(), q: drum.userData.drum.head.getWorldQuaternion(new T.Quaternion()) };
  const grip0 = c.grip.position.clone().applyQuaternion(rest.q).add(rest.p), fall = { time: Math.max(.3, Math.hypot(land.x - rest.p.x, land.z - rest.p.z) / 5.5) };
  const trail = V(0, 0, -1).applyQuaternion(rest.q);      // from the rim that is taken to the cover's middle: it streams behind the hand
  let rel = null;                                         // where it was let go: read once, at the first frame at or after `free`
  const flare = (k, t) => { for (const f of c.flaps) f.rotation.x = -(k + .12 * k * Math.sin(t * 19 + f.userData.a * 3)); };
  const state = t => {
    if (t < grab) { cover.position.copy(rest.p); cover.quaternion.copy(rest.q); flare(0, t); return; }
    const hp = hand.getWorldPosition(_ha);
    const held = () => {                                  // the rim follows the hand; the cloth trails away from the way it is pulled
      const k = smooth((t - grab) / Math.max(.05, free - grab)), pullDir = _hb.copy(hp).sub(grip0); if (pullDir.lengthSq() < 1e-6) pullDir.set(1, 0, 0);
      pullDir.normalize(); const want = trail.clone().lerp(pullDir.negate(), .85 * k); if (want.lengthSq() < 1e-4) want.copy(trail);
      _hq.setFromUnitVectors(trail, want.normalize()); cover.quaternion.copy(_hq).multiply(rest.q);
      cover.position.copy(hp).sub(_hb.copy(c.grip.position).applyQuaternion(cover.quaternion)); flare(.25 + .9 * k, t);
    };
    if (t < free) { held(); return; }
    if (!rel) { const t0 = t; t = free - 1e-4; held(); rel = { p: cover.position.clone(), q: cover.quaternion.clone() }; t = t0; }
    const k = clamp((t - free) / fall.time), up = 4 * lift * k * (1 - k);
    cover.position.set(mix(rel.p.x, land.x, k), mix(rel.p.y, land.y + .05, k) + up, mix(rel.p.z, land.z, k));
    _hq2.setFromAxisAngle(V(.3, 1, .2).normalize(), spin * 2.6 * k); cover.quaternion.copy(rel.q).slerp(_hq.set(0, 0, 0, 1), smooth(k)).premultiply(_hq2);
    if (k >= 1) cover.quaternion.setFromEuler(new T.Euler(.06, spin * 2.6, -.05));
    flare(k < 1 ? 1.1 - .3 * k : 1.25, k < 1 ? t : 0);
    if (k >= 1) for (const f of c.flaps) f.rotation.x = -(1.0 + .45 * rnd(c.seed, Math.round(f.userData.a * 10)));
  };
  return { pose: state, grip: grip0, marks: { grab, free, down: free + fall.time }, prime: poseHand => { const t = free - 1e-4; poseHand(t); state(free); } };
}
/**
 * The arm that rips a cover off: the hand goes to its rim (9 frames), closes (2), tears it away up and out to its own
 * side in 6 frames, most of the way in the last, and follows through. pullCover(fig, { side, at: the rim (coverPull's
 * grip), to: [out, up, forward] (arm shares: where the hand ends), from, rest = true, tempo })
 * marks: on, grab (it is the hand's), free (it leaves the hand), end.
 */
export function pullCover(fig, { side = 'R', at, to = [.86, .34, -.12], from = null, rest = true, tempo = 1 } = {}) {
  const sx = side === 'L' ? -1 : 1, ON = 9, GRAB = 11, FREE = 17;
  const keys = [from ? { f: 0, ...from } : { f: 0, rest: true }, { f: ON, world: at, ease: 'inout', bow: .1, hand: { palm: 'down' } }, { f: GRAB, world: at, hand: { palm: 'down' }, drag: 0 },
    { f: FREE, arm: to, ease: 'snap', path: 'arc', elbow: 'out', drag: .6 }, { f: FREE + 4, arm: [to[0] * .96, to[1] + .06, to[2] - .1], ease: 'out', elbow: 'out' }];
  if (rest) keys.push({ f: FREE + 20, rest: true, ease: 'inout', bow: .08, poleLead: 2 });
  const lean = { lean: .12, spine: .08, twist: .12 * sx, look: at, lookAmt: .7 }, torn = { lean: -.04, spine: -.05, twist: -.3 * sx, tilt: -.05 * sx, ['shrug' + side]: .05, headYaw: -.2 * sx };
  const body = [{ f: -3, v: {} }, { f: ON, v: lean, ease: 'inout' }, { f: GRAB, v: lean }, { f: FREE, v: torn, ease: 'snap' }, { f: FREE + 5, v: torn }, { f: FREE + 20, v: {}, ease: 'inout' }];
  const k = 1 / tempo, sc = o => ({ ...o, f: o.f * k });
  return { [side]: keys.map(sc), body: body.map(sc), marks: { on: ON * k, grab: GRAB * k, free: FREE * k, end: (FREE + (rest ? 20 : 4)) * k }, frames: (FREE + (rest ? 20 : 4)) * k };
}

// ------------------------------------------------------------------ a drummer
/** How a drummer stands at a drum (cineActing.js stances: shares of the body's height): feet apart, knees soft, the trunk over the skin. */
export const DRUM_STANCE = { footL: [-.12, .045, 0], footR: [.13, -.04, 0], hips: [0, .012, .03], lean: .08, spine: .03, headPitch: -.1, armR: [.5, .1], elbowR: .95, armL: [.5, -.1], elbowL: .95 };
/** What tiredness does to it: the trunk sunk over the drum, the head down, the weight on one leg. */
export const DRUM_TIRED = { footL: [-.13, .03, 0], footR: [.12, -.03, 0], hips: [.035, .01, .055], lean: .21, spine: .14, tilt: .05, headPitch: -.3, headRoll: .05, armR: [.36, .1], elbowR: .7, armL: [.36, -.1], elbowL: .7 };
/** The stroke's own numbers (film/guides/DRUMMING.md has where each comes from). */
export const DRUM_STYLE = {
  alpha: .34,        // rad between the stick and the skin at the contact (the fist stays over the rim, clear of the skin)
  toe: .2,           // how far the sticks point in toward each other
  dwell: .8,         // frames the tip stays on the skin (a film frame shows the contact; the sound is at its first instant)
  rise: .3,          // m the fist rises for a full stroke at a march (scaled by power, by the time there is and by the figure)
  down: [3, 7],      // frames of the downstroke: STROKE's last 0.3 of a cycle, never under 0.1 s nor over 0.23
  ready: 34,         // frames: a gap longer than this is not one cycle; the sticks wait low over the skin and lift late
  phrase: 60,        // frames: a gap longer than this and the arms go back to the body's own pose
};
const stickReach = stick => stick.userData.tip.length() * stick.getWorldScale(V()).y;
/** Where a stick's tip lands and where the fist is then: strikeOf(drum, hand, reach, { i, seed, spread, near, scatter }) -> { S, H, way }. */
export function strikeOf(drum, hand, reach, { i = 0, seed = 1, spread = null, near = null, scatter = .018, alpha = DRUM_STYLE.alpha, toe = DRUM_STYLE.toe, head = null } = {}) {
  const Hd = head ?? drumHead(drum), sx = hand === 'L' ? -1 : 1, sp = spread ?? Math.min(.15, Hd.radius * .3), nr = near ?? Hd.radius * .12;
  const S = Hd.C.clone().addScaledVector(Hd.x, sx * sp + (rnd(seed, i, 11) - .5) * 2 * scatter).addScaledVector(Hd.u, -nr + (rnd(seed, i, 12) - .5) * 2 * scatter);
  // the stick comes forward and down onto the skin, `alpha` to it on a level skin; on a skin that leans to the drummer
  // it stays near level (7 degrees down at least), so the angle to the skin is the lean and more
  const fwd = Hd.u.clone().setY(0); if (fwd.lengthSq() < .04) fwd.copy(Hd.n).negate().setY(0); fwd.normalize();
  const beta = Math.max(.12, alpha - Math.asin(clamp(-Hd.n.dot(fwd), -1, 1)));
  const way = fwd.multiplyScalar(Math.cos(beta)).addScaledVector(Hd.x, -sx * toe).add(V(0, -Math.sin(beta), 0)).normalize();
  return { S, H: S.clone().addScaledVector(way, -reach), way };
}
const applyPose = (fig, r, t, q) => fig.poseFn(fig, { ...q, x: r.x, z: r.z, yaw: r.yaw });
/**
 * The mark at a drum, found from the reach: standAt(fig, drum, { reach = .8 (the share of the arm's length from the
 * shoulder to the fist at the contact), stance, stickReach = .4, y }) -> { x, z, yaw, y }. The figure faces the drum
 * from its +Z side.
 */
export function standAt(fig, drum, { reach = .8, stance = DRUM_STANCE, stickReach: sr = .4, y = null, hands = 'RL' } = {}) {
  drum.updateWorldMatrix(true, true);
  const p = drum.getWorldPosition(V()), q = drum.getWorldQuaternion(new T.Quaternion()), dir = V(0, 0, 1).applyQuaternion(q), yaw = Math.atan2(dir.x, dir.z);
  const D = G.armDims(fig), R = D.R * D.s, hits = [...hands].map(h => [h, strikeOf(drum, h, sr, { scatter: 0 }).H]);
  const at = d => {
    const mark = { x: p.x + dir.x * d, z: p.z + dir.z * d, yaw, y: y ?? p.y }, r = A.resolve(fig, mark, stance);
    applyPose(fig, r, 0, r.q); fig.updateMatrixWorld(true);
    return { mark, far: Math.max(...hits.map(([h, H]) => fig['arm' + h].getWorldPosition(_ha).distanceTo(H))) / R };
  };
  // from where the shoulders are over the fists, back until the arm is `reach` long (and never inside the barrel)
  let lo = Math.max(.25, drumHead(drum).radius * .5, ...hits.map(([, H]) => (H.x - p.x) * dir.x + (H.z - p.z) * dir.z)), hi = lo + 1.6;
  if (at(lo).far >= reach) return at(lo).mark;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (at(m).far < reach) lo = m; else hi = m; }
  return at((lo + hi) / 2).mark;
}

/**
 * Both arms' strokes for a list of strikes, as cineGesture.js gestures (frames from 0 s: add each with P.add(0, g)).
 * drumGestures(fig, { drum, strikes, sticks: { R, L }, lift = 1, tired = t => 0, seed, fps = 30, start: { R: key } (the
 * key an arm is at when it does not start from the body's pose), keep = false (the arms stay over the drum at the end),
 * fault }) -> { gestures: [...], contacts: [{ t, hand, S, H, top }] }
 * One stroke: the fist drops on a line with the wrist cocked and the stick trailing, and the wrist snaps in the last
 * frames (the contact: the fist a stick's reach from the strike point, the stick laid on the line between them); the
 * tip stays a frame, bounces off (the rebound: the wrist, then the fist), and is lifted slowly to the top, where the
 * wrist cocks. The trunk winds and drives a little with each arm, and the shoulder of a raised arm comes up.
 */
export function drumGestures(fig, { drum, strikes, sticks, lift = 1, tired = () => 0, seed = 1, fps = 30, start = {}, keep = false, fault = {} } = {}) {
  fig.updateMatrixWorld(true);
  const S = DRUM_STYLE, head = drumHead(drum), s = fig.baseScale ?? 1, up = V(0, 1, 0), back = head.u.clone().negate().setY(0).normalize();
  const whip = k => k ** 2.2, gestures = [], contacts = [];
  for (const hand of ['R', 'L']) {
    const stick = sticks[hand], mine = strikes.filter(x => x.hand === hand); if (!stick || !mine.length) continue;
    const sx = hand === 'L' ? -1 : 1, reach = stickReach(stick);
    const C = mine.map((x, i) => {
      const f = (x.t + (fault.late ?? 0)) * fps, gap = i ? f - (mine[i - 1].t + (fault.late ?? 0)) * fps : 20, u = clamp(tired(x.t));
      const h = clamp(lift * Math.pow(clamp(x.power, .15, 1.6), .7) * clamp(gap / 20, .4, 1.15) * (1 - .5 * u), .2, 2.2);
      const { S: P0, H } = strikeOf(drum, hand, reach, { i, seed, head });
      if (fault.deep) { P0.addScaledVector(head.n, -.1); H.addScaledVector(head.n, -.1); }
      const D = fault.even ? clamp(.5 * gap, 3, 14) : clamp((1 - STROKE.lift) * gap, S.down[0], S.down[1]) * (1 + .2 * u);
      const top = H.clone().addScaledVector(up, S.rise * h * s).addScaledVector(back, S.rise * h * s * .32).addScaledVector(head.x, sx * .03 * h * s);
      const cockUp = clamp(.2 + 1.05 * h, .55, 1.75);         // rad the stick points above level at the top
      const c = { t: x.t, f, hand, S: P0, H, top, h, D, gap, power: x.power, u,
        key: { world: H, hand: { fingers: { to: P0 } }, drag: 0, wristLag: 0, live: 0, bow: 0, max: .995 },
        topKey: { world: top, hand: { fingers: [-.1 * S.toe, Math.sin(cockUp), Math.cos(cockUp)] }, live: .002 + .004 * u, max: .96, wristLag: 0, drag: .5 },
        reboundKey: { world: H.clone().addScaledVector(up, .035 * h * s), hand: { fingers: { to: P0.clone().addScaledVector(head.n, (.09 + .07 * h) * s) } }, wristLag: 0, drag: .3, bow: 0, live: 0 },
        readyKey: { world: H.clone().addScaledVector(up, .07 * s).addScaledVector(back, .02 * s), hand: { fingers: { to: P0.clone().addScaledVector(head.n, .1 * s) } }, drag: .3, live: .002 + .005 * u } };
      contacts.push({ t: x.t, hand, S: P0, H, top });
      return c;
    });
    const keys = [], body = [{ f: C[0].f - C[0].D - 20, v: {} }];
    const push = k => { if (!keys.length || k.f > keys[keys.length - 1].f + .2) keys.push(k); };
    const pushB = k => { if (k.f > body[body.length - 1].f + .2) body.push(k); };
    C.forEach((c, i) => {
      const prev = C[i - 1], next = C[i + 1], fresh = !prev || c.gap > S.phrase;
      if (fresh) {                                           // out of the body's pose (or the key it is at): ready over the skin, then the lift
        const st = !prev && start[hand];
        push(st ? { f: c.f - c.D - 10, ...st } : { f: c.f - c.D - 19, rest: true });
        if (!st) push({ f: c.f - c.D - 9, ...c.readyKey, ease: 'inout', bow: .05 });
        pushB({ f: c.f - c.D - 8, v: {} });
      }
      push({ f: c.f - c.D, ...c.topKey, ease: fresh ? 'inout' : 'out', bow: [0, 0, -.1] });
      push({ f: c.f, ...c.key, ease: fault.even ? 'soft' : whip, bow: fault.even ? 0 : [0, 0, .05] });
      const dw = fault.dead ? 6 : S.dwell; push({ f: c.f + dw, ...c.key });
      const reb = clamp(STROKE.rebound * (next ? next.f - c.f : 14), 1.3, 3), last = !next || next.f - c.f > S.phrase;
      if (!next || next.f - next.D - (c.f + dw + reb) > 1) push({ f: c.f + dw + reb, ...c.reboundKey, ease: 'out' });
      if (last || next.f - c.f > S.ready) {                 // a long wait: the sticks low over the skin
        push({ f: c.f + dw + reb + 7, ...c.readyKey, ease: 'inout', bow: 0 });
        if (!last) push({ f: next.f - next.D - 9, ...(next.readyKey) });
        else if (!(keep && !next)) { push({ f: c.f + dw + reb + 22, ...c.readyKey }); push({ f: c.f + dw + reb + 36, rest: true, ease: 'inout', bow: .06, poleLead: 2 }); }
      }
      // the body's share: the trunk winds back with the lift and drives with the blow; the raised arm's shoulder comes up
      const before = Math.min(c.gap, ...strikes.filter(x => x.t < c.t - 1e-6).slice(-1).map(x => (c.t - x.t) * fps)), a = clamp(c.power, .2, 1.5) * clamp(before / 9, .4, 1) * (1 - .35 * c.u);
      pushB({ f: c.f - c.D, v: { twist: -.045 * sx * a, lean: -.012 * a, headPitch: .025 * a, ['shrug' + hand]: .03 * a * c.h, ['lift' + hand]: .016 * a * c.h }, ease: 'inout' });
      pushB({ f: c.f, v: { twist: .055 * sx * a, lean: .045 * a, spine: .035 * a, headPitch: -.06 * a, tilt: .018 * sx * a }, ease: whip });
      pushB({ f: c.f + 3, v: { twist: .025 * sx * a, lean: .02 * a, spine: .012 * a, headPitch: -.02 * a }, ease: 'out' });
      if (last) pushB({ f: c.f + 14, v: {}, ease: 'inout' });
    });
    gestures.push({ [hand]: keys, body, marks: { first: C[0].f, last: C[C.length - 1].f }, frames: keys[keys.length - 1].f });
  }
  return { gestures, contacts };
}

/**
 * A drummer at a drum, in one call: drummer(fig, { drum, strikes, ... }) -> d.
 *   drum      makeDrum(...) placed in the scene;  strikes: this drummer's own list (drumBeats, humanize): the sound's too
 *   mark      where he stands (default standAt(fig, drum));  seed: his own stance, lift and strike points
 *   hands     'RL' (two sticks, made here unless `sticks: { R, L }` is given) | 'R' | 'L' (one: a mallet, `mallet: true`)
 *   lift      1: the stroke's height (a great drum's mallet: 1.5);  tired: 0..1 or t => 0..1 (lower lifts, a sunk
 *             trunk, heaving shoulders: give the same to humanize)
 *   perf      an existing cineGesture.perform(fig) (his other gestures are on it already), start, keep: see drumGestures
 *   y         the height his feet stand at (default: the drum's own ground). A step under him, for a drum whose skin is above his hips:
 *             the mark is found from the reach at that height (standAt's `y`)
 *   fault     { late: s, float: true, shoulder: true, even: true, dead: true, deep: true }: the faults the guide
 *             names, for a "before" and for testing the check
 * d.play(t, apply = (fig, r, t, q) => fig.poseFn(...)) poses him for film time t (give the director's act as `apply`)
 * and moves the drum's skin; d.pose(t) -> { r, q } without applying; d.mark, d.sticks, d.P, d.strikes, d.contacts,
 * d.tired(t), d.hit(t) (0..1: how near a strike is).
 */
export function drummer(fig, { drum, strikes, mark = null, name = fig.name, seed = 1, hands = 'RL', mallet = false, sticks = null, stick = {}, lift = 1, tired = 0, perf = null, start = {}, keep = false, fault = {}, reach = .8, fps = 30, stance = null, y = null } = {}) {
  wristFists?.(fig);
  const tiredAt = typeof tired === 'function' ? t => clamp(tired(t)) : () => clamp(tired);
  sticks ??= Object.fromEntries([...hands].map(h => [h, (mallet ? makeMallet : makeDrumStick)(fig['hand' + h], { pitch: Math.PI, ...stick })]));
  fig.props ??= {}; for (const h of Object.keys(sticks)) fig.props['stick' + h] ??= sticks[h];
  for (const st of Object.values(sticks)) st.userData.home ??= st.position.clone();
  // his own way of standing: which foot is forward, how wide, how far over the drum
  const flip = rnd(seed, 21) < .5 ? -1 : 1, w = (rnd(seed, 22) - .5) * .03, own0 = typeof stance === 'function' ? stance(0) : stance ?? {
    ...DRUM_STANCE, footL: [-.12 - w, .045 * flip, 0], footR: [.13 + w, -.04 * flip, 0], hips: [(rnd(seed, 23) - .5) * .03, .012, .026 + .012 * rnd(seed, 24)],
    lean: .06 + .05 * rnd(seed, 25), tilt: (rnd(seed, 26) - .5) * .04, headRoll: (rnd(seed, 27) - .5) * .06, twist: (rnd(seed, 28) - .5) * .08 };
  const dip = own => ({ ...own, hips: [own.hips[0], own.hips[1] + .004, own.hips[2] + .034], lean: (own.lean ?? 0) + .035, spine: (own.spine ?? 0) + .02 });
  const spent = { ...DRUM_TIRED, footL: own0.footL, footR: own0.footR, hips: [DRUM_TIRED.hips[0] * flip, DRUM_TIRED.hips[1], DRUM_TIRED.hips[2]], tilt: DRUM_TIRED.tilt * flip, headRoll: DRUM_TIRED.headRoll * flip };
  fig.updateMatrixWorld(true);
  mark ??= standAt(fig, drum, { reach, stance: stance && typeof stance !== 'function' ? stance : { ...DRUM_STANCE, ...(typeof stance === 'function' ? {} : own0) }, stickReach: stickReach(Object.values(sticks)[0]) || .4, hands, y });
  const P = perf ?? G.perform(fig), own_lift = lift * (.9 + .2 * rnd(seed, 29));
  let contacts = [];
  if (!fault.shoulder) { const g = drumGestures(fig, { drum, strikes, sticks, lift: own_lift, tired: tiredAt, seed, fps, start, keep, fault }); for (const x of g.gestures) P.add(0, x); contacts = g.contacts; }
  const late = fault.late ?? 0;
  /** 0..1: how near a strike is (it rises through the downstroke and dies in a tenth of a second). */
  const hit = t => {
    let e = 0;
    for (const s of strikes) { const dt = t - late - s.t; if (dt < -.25) break; if (dt > .5) continue; const a = clamp(s.power, .2, 1.3); e = Math.max(e, a * (dt < 0 ? smooth(1 + dt / .2) : Math.exp(-dt / .1))); }
    return clamp(e);
  };
  const stiff = (t, hand) => {                              // the fault the guide names: a straight arm swung from the shoulder
    let a = null, b = null; for (const s of strikes) { if (s.hand !== hand) continue; if (s.t + late <= t) a = s.t + late; else { b = s.t + late; break; } }
    const k = a !== null && b !== null && b - a < 2 ? (t - a) / (b - a) : .5; return 1.05 + .55 * (.5 - .5 * Math.cos(2 * Math.PI * k));
  };
  const pose = t => {
    const u = tiredAt(t), e = hit(t), own = typeof stance === 'function' ? stance(t) : own0;
    let base = e > .001 ? A.blendPose(own, dip(own), e, fig) : own;
    if (u > .001) base = A.blendPose(base, spent, u, fig);
    const r = A.resolve(fig, mark, base), q = fault.shoulder ? { ...r.q } : P.pose(t, r, r.q);
    if (fault.shoulder) { for (const h of Object.keys(sticks)) { q['arm' + h] = [stiff(t, h), h === 'L' ? -.08 : .08]; q['elbow' + h] = .22; } }
    if (u > .001) {                                         // out of breath: the trunk and the shoulders heave, the head hangs and comes up for air
      const b = Math.sin(2 * Math.PI * 1.25 * t + seed), g = .5 + .5 * b;
      q.spine = (q.spine ?? 0) + .035 * u * b; q.lean = (q.lean ?? 0) + .015 * u * b; q.headPitch = (q.headPitch ?? 0) + .05 * u * b;
      q.shrugL = (q.shrugL ?? 0) + .03 * u * g; q.shrugR = (q.shrugR ?? 0) + .03 * u * g;
    }
    return { r, q };
  };
  const play = (t, apply = applyPose) => {
    for (const [h, st] of Object.entries(sticks)) { if (st.parent !== fig['hand' + h]) continue; st.position.copy(st.userData.home); if (fault.float) { st.position.x += h === 'L' ? -.17 : .17; st.position.y += .1; } }
    const { r, q } = pose(t); apply(fig, r, t, q); fig.updateMatrixWorld(true); drumAnswer(drum, strikes, t - late); return q; };
  return { fig, name, drum, strikes, mark, sticks, P, contacts, tired: tiredAt, hit, pose, play, fault, seed };
}

/**
 * A drummer's face on the beat, as beats for cineFaceAct.js faceScript: set and hard while he plays, a shout on an
 * accent (power over `accent`), strain and then pain as he tires, a gasp after a phrase.
 * drumFace(who, strikes, { tired: t => 0..1, accent = 1.2, base = 'resolve' }) -> [{ t, who, emotion }]
 */
export function drumFace(who, strikes, { tired = () => 0, accent = 1.2, base = 'resolve', look = undefined } = {}) {
  const out = []; let last = -9, cur = null;
  const say = (t, emotion, o = {}) => { if (emotion === cur && !o.force) return; cur = emotion; out.push({ t: Math.max(0, t), who, emotion, ...(look !== undefined ? { look } : {}), ...o }); };
  strikes.forEach((s, i) => {
    const u = clamp(typeof tired === 'function' ? tired(s.t) : tired), next = strikes[i + 1];
    if (s.t - last > 1.2) say(s.t - .35, u > .6 ? 'pain' : u > .3 ? 'doubt' : base);
    if (s.power >= accent && u < .5) { say(s.t - .1, 'shout', { snap: true, force: true }); cur = null; }
    else if (u > .6) say(s.t - .05, 'pain'); else if (u > .3) say(s.t - .05, 'fury'); else say(s.t + .2, base);
    if ((!next || next.t - s.t > 1.2) && u > .3) say(s.t + .3, u > .6 ? 'groggy' : 'pain', { force: true });
    last = s.t;
  });
  return out;
}

// ------------------------------------------------------------------ the sound
/**
 * The drums' sound at the strikes' own times: playDrums(E, strikes, { gain = .5, pitch = 1, p = 0 (pan), kind = 'war' |
 * 'field' }) with E = epicSound.js createEpicSound(ctx). A stroke's loudness goes with its power (power^1.6) and a
 * weak one is a little flat, as a tired arm's is. Returns the times it placed.
 */
export function playDrums(E, strikes, { gain = .5, pitch = 1, p = 0, kind = 'war' } = {}) {
  const out = [];
  for (const s of strikes) {
    const w = clamp(s.power, .1, 1.5), g = gain * Math.pow(w, 1.6);
    if (kind === 'field') E.fieldDrum(s.t, { gain: g, p }); else E.warDrum(s.t, { gain: g, pitch: pitch * (.94 + .06 * Math.min(1, w)), p });
    out.push(s.t);
  }
  return out;
}

// ------------------------------------------------------------------ the check
/** What auditDrumming allows (metres, seconds, radians). */
export const DRUM_LIMITS = {
  onSkin: .03,       // the tip's distance from the skin on the frame of its sound
  through: .045,     // how far a tip may be under the skin
  grip: .085,        // the fist's middle from the stick's shaft (times the figure's scale)
  rebound: .03,      // the tip is at least this far off the skin 4 frames after the strike
  early: .035,       // and at least this far off it 2 frames before
  downShare: .46,    // the downstroke's share of a cycle (from the top of the lift to the skin)
  elbow: .3, wrist: .25,   // an arm whose elbow and wrist both move less than this over a cycle swings from the shoulder
  body: .012,        // m the head moves while he plays
  together: .0015,   // s: two drummers with every strike nearer than this are copies
};
const _t1 = V(), _t2 = V(), _t4 = V();
const tipOf = (stick, out) => stick.localToWorld(out.copy(stick.userData.tip));
/**
 * auditDrumming({ drummers: [d (of drummer()) | { name, fig, drum, strikes, sticks }], pose: t => {} (poses everyone
 * for film time t; default: each drummer's own play), spans: { name: [[from, to], ...] } (when each is in the film;
 * default: always), fps = 30, limits }) -> [{ kind, who, hand, t, value, text }]
 * kinds: off-sound, early-stick, no-rebound, through-skin, floating-stick, no-whip, shoulder-swing, stiff-body, in-step.
 */
export function auditDrumming({ drummers, pose = null, spans = null, fps = 30, limits = {} } = {}) {
  const L = { ...DRUM_LIMITS, ...limits }, found = [], F = 1 / fps;
  const note = (kind, d, hand, t, value, text) => found.push({ kind, who: d.name ?? d.fig.name, hand, t: +t.toFixed(3), value: +value.toFixed(3), text });
  const put = t => { if (pose) pose(t); else for (const d of drummers) d.play(t); for (const d of drummers) { d.fig.updateMatrixWorld(true); d.drum.updateMatrixWorld(true); for (const s of Object.values(d.sticks)) s.updateMatrixWorld(true); } };
  const inSpan = (d, t) => { const sp = spans?.[d.name ?? d.fig.name]; return !sp || sp.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6); };
  const read = (d, hand) => {
    const H = drumHead(d.drum), tip = tipOf(d.sticks[hand], _t1), rel = _t2.copy(tip).sub(H.C), h = rel.dot(H.n), rad = rel.addScaledVector(H.n, -h).length();
    const sh = d.fig['arm' + hand].getWorldPosition(V()), el = d.fig['fore' + hand].getWorldPosition(V()), ha = d.fig['hand' + hand].getWorldPosition(V());
    // the elbow's angle; the wrist's as the stick's slope less the forearm's (signed: cocked up, then down past the arm's line)
    const fore = ha.clone().sub(el), stickV = tip.clone().sub(ha), elbow = sh.sub(el).angleTo(fore), wrist = Math.asin(clamp(stickV.y / stickV.length(), -1, 1)) - Math.asin(clamp(fore.y / fore.length(), -1, 1));
    // the fist's middle from the shaft (the segment from the butt to the tip)
    const st = d.sticks[hand], a = st.localToWorld((st.userData.butt ?? V()).clone()), ab = tip.clone().sub(a), k = clamp(ha.clone().sub(a).dot(ab) / ab.lengthSq());
    return { h, rad, radius: H.radius, elbow, wrist, grip: a.addScaledVector(ab, k).distanceTo(ha), headY: d.fig.head.getWorldPosition(_t4).y };
  };
  for (const d of drummers) {
    const s = d.fig.baseScale ?? 1, mine = d.strikes.filter(x => inSpan(d, x.t)); let gripNoted = -9;
    const heads = [];
    for (const hand of Object.keys(d.sticks)) {
      const hs = mine.filter(x => x.hand === hand);
      hs.forEach((x, i) => {
        put(x.t); let r = read(d, hand); heads.push(r.headY);
        if (r.h < -L.through && r.rad < r.radius) note('through-skin', d, hand, x.t, r.h, `${d.name}'s ${hand} stick is ${(-r.h * 100).toFixed(0)} cm through the skin on its sound`);
        else if (Math.abs(r.h) > L.onSkin || r.rad > r.radius) note('off-sound', d, hand, x.t, r.h, `${d.name}'s ${hand} stick is ${r.rad > r.radius ? 'off the drum' : (Math.abs(r.h) * 100).toFixed(0) + ' cm ' + (r.h > 0 ? 'above' : 'under') + ' the skin'} on its sound`);
        if (r.grip > L.grip * s && x.t - gripNoted > .5) { gripNoted = x.t; note('floating-stick', d, hand, x.t, r.grip, `${d.name}'s ${hand} stick is ${(r.grip * 100).toFixed(0)} cm from the fist`); }
        const prev = hs[i - 1], next = hs[i + 1];
        if (inSpan(d, x.t - 2 * F) && (!prev || x.t - prev.t > 5 * F)) { put(x.t - 2 * F); r = read(d, hand); if (r.h < L.early) note('early-stick', d, hand, x.t, r.h, `${d.name}'s ${hand} stick lies on the skin 2 frames before its sound`); }
        if (inSpan(d, x.t + 4 * F) && (!next || next.t - x.t > 7 * F)) { put(x.t + 4 * F); r = read(d, hand); if (r.h < L.rebound) note('no-rebound', d, hand, x.t, r.h, `${d.name}'s ${hand} stick is still on the skin 4 frames after the strike`); }
        if (next && next.t - x.t < 1.2 && inSpan(d, next.t)) {      // one cycle: where its top is, what the elbow and the wrist do, whether the tip goes under the skin
          let top = -9, at = 0, e0 = 9, e1 = -9, w0 = 9, w1 = -9, deep = 0;
          for (let j = 1; j < 12; j++) { const t = mix(x.t, next.t, j / 12); put(t); r = read(d, hand); if (r.h > top) { top = r.h; at = j / 12; } e0 = Math.min(e0, r.elbow); e1 = Math.max(e1, r.elbow); w0 = Math.min(w0, r.wrist); w1 = Math.max(w1, r.wrist); if (r.rad < r.radius) deep = Math.min(deep, r.h); heads.push(r.headY); }
          if (1 - at > L.downShare) note('no-whip', d, hand, x.t, 1 - at, `${d.name}'s ${hand} stick takes ${((1 - at) * 100).toFixed(0)}% of the cycle to come down: no whip`);
          if (e1 - e0 < L.elbow && w1 - w0 < L.wrist) note('shoulder-swing', d, hand, x.t, e1 - e0, `${d.name}'s ${hand} arm swings from the shoulder (the elbow moves ${((e1 - e0) * 57.3).toFixed(0)} degrees, the wrist ${((w1 - w0) * 57.3).toFixed(0)})`);
          if (deep < -L.through) note('through-skin', d, hand, x.t, deep, `${d.name}'s ${hand} stick goes ${(-deep * 100).toFixed(0)} cm through the skin`);
        }
      });
    }
    if (heads.length > 6 && Math.max(...heads) - Math.min(...heads) < L.body * s) note('stiff-body', d, null, mine[0].t, Math.max(...heads) - Math.min(...heads), `${d.name}'s body does not play the beat (the head moves ${((Math.max(...heads) - Math.min(...heads)) * 100).toFixed(1)} cm)`);
  }
  for (let i = 0; i < drummers.length; i++) for (let j = i + 1; j < drummers.length; j++) {
    const a = drummers[i], b = drummers[j], A_ = a.strikes.filter(x => inSpan(a, x.t)), B_ = b.strikes.filter(x => inSpan(b, x.t));
    let n = 0, same = 0; for (const x of A_) { const y = B_.find(o => Math.abs(o.t - x.t) < .06 && o.hand === x.hand); if (!y) continue; n++; if (Math.abs(y.t - x.t) < L.together) same++; }
    if (n >= 4 && same === n) note('in-step', a, null, A_[0].t, 0, `${a.name} and ${b.name} strike in step like copies (${n} strikes, none ${L.together * 1000} ms apart)`);
  }
  return found.sort((x, y) => x.t - y.t);
}
