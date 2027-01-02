// Unarmed fighting for two figures of the ironFigure.js rig (film/guides/tests/BODY_FIGHT/opus/PLAN.md), at a fight
// film's pace: a strike travels in 2-3 frames of the film's 24, the next one starts before the last has come back.
//
// What it is: a full-body pose engine that is keyed, not posed. A fight is a list of TAKES (one per shot, or several
// shots over one take). In a take each fighter has
//   - scalar channels, keyed one by one: where the pelvis is and which way the fighter heads (x, z, yaw), how low
//     (drop) or how far off the floor (lift), the pelvis' own turn and tilt (hy, hp, hr), the shoulders' turn and the
//     trunk's lean and tilt (cy, cl, ct), the head's own turn over what it looks at (ay, ap, ar, aim), the stance (lead,
//     len, wid) and the whole body turned over in the air (wp, wr, wy);
//   - two hands and two feet, keyed as POINTS: in the chest's frame, the fighter's own, the world's, or ON a part of the
//     other body. A point on the other body is where that part is on this frame, so a fist lands on a face that moves.
// A curve through the keys is smooth (monotone, no overshoot) except where a key is a blow (`hit`): there the limb is at
// its fastest as it arrives and stops dead. The feet nobody keyed stand where they are planted and step by themselves
// when the body leaves them; a planted foot turns on its ball with the hips and lifts its heel before it lets the leg
// be pulled out of the floor. A blow that lands jolts the head and the trunk it lands on, in the blow's own direction.
//
// The whole take is solved once, frame by frame, when it is made (bake), and played back as a table: a frame is the same
// whichever frame was drawn before it. Nothing here needs a browser: tests and the study sheets run it in Node.
//
// Rig: what this module adds to a figure it adds to that figure only (fighterRig): an ankle, so a sole can be flat on the
// floor or on a face, and a hand that opens (a palm, fingers, a thumb), so a knee can be pressed down and a fist caught.
// No shared file knows about either; a figure never given to fighterRig is drawn exactly as before.
import * as T from 'three';
import { solveTwoBone } from './cineRig.js';

/** A take written on its own line (S on the left facing +x, the lens at +z) set down in the hall: { x, z, rot (degrees, + left) }. */
export function placed(P, x, z, out = {}) { if (!P) { out.x = x; out.z = z; return out; } const q = (P.rot ?? 0) * Math.PI / 180, cs = Math.cos(q), sn = Math.sin(q); out.x = P.x + x * cs + z * sn; out.z = P.z - x * sn + z * cs; return out; }
export const RATE = 24000 / 1001;      // the reference's frames a second: keys are written in its frame numbers
export const BAKE_FPS = 60;
const D = Math.PI / 180, UP = new T.Vector3(0, 1, 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = u => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const SIDES = ['l', 'r'], SGN = { l: -1, r: 1 }, KEYS = { l: 'L', r: 'R' };

// ------------------------------------------------------------------ the body's measures
/** The lengths this engine needs, read off a figure (metres at the figure's own scale). */
export function measure(fig) {
  const s = fig.baseScale, [tw, th, td] = fig.spec.torso.size, [aw] = fig.spec.arm.size, H = fig.spec.head.size;
  return {
    s, legLen: fig.legLen * s, thigh: fig.legLen * fig.legJoint * s, shin: fig.legLen * (1 - fig.legJoint) * s, ankle: ANKLE * s,
    gap: Math.abs(fig.legR.position.x) * s, hipLift: (fig.spec.hipLift ?? 0) * s,
    torsoUp: fig.torso.position.y * s, torsoFwd: -fig.torso.position.z * s, waist: fig.chest.position.y * s, td: td * s, tw: tw * s, th: th * s,
    shX: Math.abs(fig.armR.position.x) * s, shY: fig.shoulderY * s, armW: aw * s,
    upper: fig.armLen * fig.armJoint * s, fore: (fig.armLen * (1 - fig.armJoint) + .04) * s,
    neck: fig.head.position.y * s, headFwd: -fig.head.position.z * s, headH: H[1] * s, headW: H[0] * s, headD: H[2] * s,
  };
}
const ANKLE = .07; // the ankle joint above the sole (rig units)

// ------------------------------------------------------------------ points a limb is keyed to
/** In the chest's frame, from the middle between the shoulders: x to the fighter's right, y up, z ahead (metres). */
export const c = (x, y, z, o = {}) => ({ fr: 'c', p: [x, y, z], ...o });
/** In the fighter's own frame (his heading), from the floor under the pelvis. */
export const r = (x, y, z, o = {}) => ({ fr: 'r', p: [x, y, z], ...o });
/** In the pelvis' frame, from that leg's own hip joint (a leg in the air). */
export const h = (x, y, z, o = {}) => ({ fr: 'h', p: [x, y, z], ...o });
/** In the world, y from the floor. */
export const w = (x, y, z, o = {}) => ({ fr: 'w', p: [x, y, z], ...o });
/** On a part of the OTHER body; the offset in the striker's own frame (right, up, ahead). */
export const on = (part, x = 0, y = 0, z = 0, o = {}) => ({ fr: 'o', part, p: [x, y, z], ...o });
/**
 * STOPPED by the other's forearm (part 'l' | 'r'): on its far side from what it covers, never behind it and never through it.
 * u: where on that forearm (0 the elbow, 1 the hand). past: how far this limb's own end goes on beyond the crossing (a forearm
 * laid across a forearm: 0.15; 0: the fist or the sole itself is what is stopped). gap: between the two bones (default: half of
 * each limb, so the sleeves touch). over: what is covered, 'head' (default, when the forearm is up there) or 'chest' | 'belly'.
 * lean: [right, up, ahead] in the striker's frame, added to the way out (which side of the forearm is struck).
 */
export const stop = (part, u = .6, past = .14, o = {}) => ({ fr: 'b', part, u, past, p: [0, 0, 0], ...o });
/** On a part of one's own body, the offset in one's own frame. */
export const me = (part, x = 0, y = 0, z = 0, o = {}) => ({ fr: 'm', part, p: [x, y, z], ...o });

/** Every scalar channel and what it is when nobody has keyed it. Angles in degrees, lengths in metres. */
export const CHANNELS = Object.freeze({
  x: 0, z: 0, yaw: 0, lift: 0, drop: .1,          // the pelvis over the floor, the heading (0 looks along -z, + turns left)
  hy: 0, hp: 0, hr: 0,                             // the pelvis: turn (+ right hip forward), tilt forward, tilt left
  cy: 0, cl: 6, ct: 0,                             // the shoulders' turn (+ right shoulder forward), the lean ahead, the lean left
  ay: 0, ap: 0, ar: 0, aim: 1,                     // the head over what it looks at (+ left, + up, + tipped left)
  wp: 0, wr: 0, wy: 0,                             // the whole body turned over: a forward somersault, a roll to the left, a spin
  lead: 1, len: .5, wid: .34,                      // the stance: 1 left foot ahead ... -1 right foot ahead; its length and width
});
const NAMES = Object.keys(CHANNELS);

/** Slopes for one component of keys (f ascending): monotone (Fritsch-Carlson), so no key is overshot; a `hit` arrives fast and stops. */
function hermite(fs, vs, i, f, kIn, kOut) {
  const n = fs.length, d = j => (vs[j + 1] - vs[j]) / Math.max(1e-6, fs[j + 1] - fs[j]);
  const slope = j => {
    if (j <= 0 || j >= n - 1) return 0;
    const a = d(j - 1), b = d(j); if (a * b <= 0) return 0;
    const ha = fs[j] - fs[j - 1], hb = fs[j + 1] - fs[j], w1 = 2 * hb + ha, w2 = hb + 2 * ha;
    return (w1 + w2) / (w1 / a + w2 / b);
  };
  const H = fs[i + 1] - fs[i], u = clamp((f - fs[i]) / Math.max(1e-6, H), 0, 1), s = d(i);
  const m0 = (kOut !== undefined ? kOut * s : slope(i)) * H, m1 = (kIn !== undefined ? kIn * s : slope(i + 1)) * H;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * m1;
}

// ------------------------------------------------------------------ a fighter's keys in one take
/**
 * The keys of one fighter in one take. Frames are the reference's own numbers. Every call returns the fighter, so a beat
 * reads as a sentence. Channels: k(frame, { cy: 40, hy: 30 }, { hit }). Hands: hand('r', frame, point). Feet: kick(...).
 */
export class Fighter {
  constructor(name) { this.name = name; this.ch = {}; this.hands = { l: [], r: [] }; this.kicks = []; this.hits = []; this.pins = []; this.locks = []; }
  k(f, vals, o = {}) {
    for (const n in vals) {
      if (!(n in CHANNELS)) throw new Error(`no channel ${n}`);
      const list = (this.ch[n] ??= []), key = { f, v: vals[n], ...o }, at = list.findIndex(a => Math.abs(a.f - f) < 1e-6);
      if (at >= 0) list[at] = key; else { list.push(key); list.sort((a, b) => a.f - b.f); }
    }
    return this;
  }
  /** Keep a channel as it is over a stretch: a key at each end with the first one's value. */
  hold(f0, f1, names) { for (const n of [].concat(names)) this.k(f1, { [n]: this.at(n, f0) }); return this; }
  at(n, f) {
    const a = this.ch[n]; if (!a?.length) return CHANNELS[n];
    if (f <= a[0].f) return a[0].v; if (f >= a[a.length - 1].f) return a[a.length - 1].v;
    let i = 0; while (a[i + 1].f <= f) i++;
    return hermite(a.map(q => q.f), a.map(q => q.v), i, f, a[i + 1].in, a[i].out);
  }
  hand(side, f, spec, o = {}) {
    const list = this.hands[side], key = { f, ...spec, ...o }, at = list.findIndex(a => Math.abs(a.f - f) < 1e-6);
    if (at >= 0) list[at] = key; else { list.push(key); list.sort((a, b) => a.f - b.f); }
    return this;
  }
  /**
   * One foot off the floor from `from` to `land`: keys [[frame, point, options]] between, from wherever it stood to
   * where the stance then wants it (or `at`: a point). options: knee (the way the knee points, in the fighter's own
   * frame), point (degrees the toes are pointed: 0 a sole flat on what it kicks, 60 an instep), hit.
   */
  kick(side, { from, keys, land, at = null, lift = .12 }) {
    this.kicks.push({ side, from, land, at, lift, keys: keys.map(([f, spec, o]) => ({ f, ...spec, ...o })) });
    this.kicks.sort((a, b) => a.from - b.from); return this;
  }
  /**
   * The whole body's own way in the air or on the floor, from f0 on: keys [[frame, up, front]] with the directions the
   * crown and the chest point (on the take's own line), turned from one to the next at an even rate. `until`: the frame
   * by which he is back on the turns of his channels (null: he stays as the last key has him).
   */
  fly(keys, until = null) { this.air = { keys, until }; return this; }
  /** A foot put down at a point (a step the stance would not choose): from, land, the point (world or own frame), toe degrees from the heading. */
  step(side, from, land, at, lift = .1) { return this.kick(side, { from, land, at, lift, keys: [] }); }
}

/**
 * A take: { id, from, to (the reference's frames), N: Fighter, S: Fighter, cont (the feet go on from the take before) }.
 * `hits` on a fighter: the blows he LANDS: { f, limb: 'rh'|'lh'|'rf'|'lf'|'head', to: part, pow (0-1.5), dir?, fold?, kind }.
 */
export class Take {
  constructor(id, from, to, o = {}) { this.id = id; this.from = from; this.to = to; this.N = new Fighter('N'); this.S = new Fighter('S'); Object.assign(this, o); }
}

// ------------------------------------------------------------------ the solver
const qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), va = V(), vb = V(), vc = V(), vd = V(), ve = V(), IK = {}, eu = new T.Euler();
const headingQ = (yaw, out) => out.setFromAxisAngle(UP, yaw * D);
/** The turn that leans an upright axis `fwd` degrees ahead (-z) and `left` degrees to the left (-x). */
function leanQ(fwd, left, out) { const a = Math.hypot(fwd, left); if (a < 1e-6) return out.identity(); return out.setFromAxisAngle(vd.set(-fwd / a, 0, left / a), a * D); }
/** The orientation whose -z is `dir` and whose +y is as near `up` as it can be. */
const mm = new T.Matrix4(), bx = V(), by = V(), bz = V();
function faceQ(dir, up, out) { bz.copy(dir).normalize().negate(); bx.crossVectors(up, bz); if (bx.lengthSq() < 1e-8) bx.set(1, 0, 0); bx.normalize(); by.crossVectors(bz, bx); return out.setFromRotationMatrix(mm.makeBasis(bx, by, bz)); }

function bodyState() {
  const side = () => ({ l: V(), r: V() }), sq = () => ({ l: new T.Quaternion(), r: new T.Quaternion() });
  return {
    root: V(), head0: new T.Quaternion(), own: new T.Quaternion(), hipsP: V(), hipsQ: new T.Quaternion(), torsoL: new T.Quaternion(), chestL: new T.Quaternion(), headL: new T.Quaternion(),
    chestP: V(), chestQ: new T.Quaternion(), headP: V(), headQ: new T.Quaternion(), sh: side(), shOff: side(), hipJ: side(), hand: side(), elbow: side(), knee: side(), foot: side(), ankle: side(),
    armQ: sq(), armL: sq(), elbowA: { l: 0, r: 0 }, foreQ: sq(), handL: sq(), open: { l: 0, r: 0 }, legL: sq(), kneeA: { l: 0, r: 0 }, shinQ: sq(), footQ: sq(), footL: sq(), short: { l: 0, r: 0 }, stretch: { l: 1, r: 1 }, legStretch: { l: 1, r: 1 }, yaw: 0,
  };
}

/** Where a named part of a solved body is (world). The surface of the box that is meant, not its bone. */
export function partOf(B, M, part, out = V()) {
  const q = (Q, x, y, z, P) => out.set(x, y, z).applyQuaternion(Q).add(P), hh = M.headH, hd = M.headD / 2, hw = M.headW / 2, td = M.td / 2;
  switch (part) {
    case 'face': return q(B.headQ, 0, hh * .46, -hd, B.headP);
    case 'brow': return q(B.headQ, 0, hh * .75, -hd, B.headP);
    case 'chin': return q(B.headQ, 0, hh * .12, -hd * .9, B.headP);
    case 'jawL': return q(B.headQ, -hw * .85, hh * .3, -hd * .8, B.headP);
    case 'jawR': return q(B.headQ, hw * .85, hh * .3, -hd * .8, B.headP);
    case 'cheekL': return q(B.headQ, -hw, hh * .42, -hd * .3, B.headP);
    case 'cheekR': return q(B.headQ, hw, hh * .42, -hd * .3, B.headP);
    case 'head': return q(B.headQ, 0, hh * .5, 0, B.headP);
    case 'nape': return q(B.headQ, 0, hh * .3, hd, B.headP);
    case 'crown': return q(B.headQ, 0, hh, 0, B.headP);
    case 'chest': return q(B.chestQ, 0, M.shY * .62, -td, B.chestP);
    case 'chestL': return q(B.chestQ, -M.tw * .28, M.shY * .7, -td, B.chestP);
    case 'chestR': return q(B.chestQ, M.tw * .28, M.shY * .7, -td, B.chestP);
    case 'belly': return q(B.chestQ, 0, -.02, -td, B.chestP);
    case 'ribsL': return q(B.chestQ, -M.tw / 2, M.shY * .3, -td * .3, B.chestP);
    case 'ribsR': return q(B.chestQ, M.tw / 2, M.shY * .3, -td * .3, B.chestP);
    case 'back': return q(B.chestQ, 0, M.shY * .6, td, B.chestP);
    case 'hips': return out.copy(B.hipsP);
    case 'shoulderL': return out.copy(B.sh.l); case 'shoulderR': return out.copy(B.sh.r);
    case 'elbowL': return out.copy(B.elbow.l); case 'elbowR': return out.copy(B.elbow.r);
    case 'fistL': return out.copy(B.hand.l); case 'fistR': return out.copy(B.hand.r);
    case 'wristL': return out.lerpVectors(B.elbow.l, B.hand.l, .72); case 'wristR': return out.lerpVectors(B.elbow.r, B.hand.r, .72);
    case 'foreL': return out.lerpVectors(B.elbow.l, B.hand.l, .45); case 'foreR': return out.lerpVectors(B.elbow.r, B.hand.r, .45);
    case 'upperL': return out.lerpVectors(B.sh.l, B.elbow.l, .55); case 'upperR': return out.lerpVectors(B.sh.r, B.elbow.r, .55);
    case 'kneeL': return out.copy(B.knee.l); case 'kneeR': return out.copy(B.knee.r);
    case 'thighL': return out.lerpVectors(B.hipJ.l, B.knee.l, .7); case 'thighR': return out.lerpVectors(B.hipJ.r, B.knee.r, .7);
    case 'shinL': return out.lerpVectors(B.knee.l, B.foot.l, .5); case 'shinR': return out.lerpVectors(B.knee.r, B.foot.r, .5);
    case 'footL': return out.copy(B.foot.l); case 'footR': return out.copy(B.foot.r);
    default: throw new Error(`no part ${part}`);
  }
}

const _bC = V(), _bN = V(), _bAx = V();
/** A key's point in the world, on this frame. */
function resolve(key, side, A, MA, O, MO, floor, out) {
  const [x, y, z] = key.p ?? [0, 0, 0];
  switch (key.fr) {
    case 'c': out.set(x, y + MA.shY, -z).applyQuaternion(A.chestQ).add(A.chestP); break;
    case 'r': out.set(x, y, -z).applyQuaternion(A.own); out.x += A.root.x; out.y += floor; out.z += A.root.z; break;
    case 'h': out.set(x, y, -z).applyQuaternion(A.hipsQ).add(A.hipJ[side]); break;
    case 'w': placed(A.place, x, z, out); out.y = floor + y; break;
    case 'o': partOf(O, MO, key.part, out); out.add(ve.set(x, y, -z).applyQuaternion(A.own)); break;
    case 'm': partOf(A, MA, key.part, out); out.add(ve.set(x, y, -z).applyQuaternion(A.own)); break;
    case 'b': { // laid on the far side of the other's forearm
      const e = O.elbow[key.part], q = O.hand[key.part], foot = key.foot, from = foot ? A.knee[side] : A.elbow[side];
      _bAx.subVectors(q, e); if (_bAx.lengthSq() < 1e-6) _bAx.set(0, 1, 0); _bAx.normalize(); _bC.lerpVectors(e, q, key.u);
      const over = key.over ?? (_bC.y > O.chestP.y + MO.shY * .9 ? 'head' : 'chest'); partOf(O, MO, over, _bN); if (over === 'chest' || over === 'belly') _bN.addScaledVector(ve.set(0, 0, 1).applyQuaternion(O.chestQ), MO.td / 2);
      _bN.subVectors(_bC, _bN).normalize(); if (key.lean) _bN.add(ve.set(key.lean[0], key.lean[1], -key.lean[2]).applyQuaternion(A.own));
      _bN.addScaledVector(_bAx, -_bN.dot(_bAx)); if (_bN.lengthSq() < 1e-6) _bN.set(0, 1, 0); _bN.normalize();
      _bC.addScaledVector(_bN, key.gap ?? (MA.armW + MO.armW) * .47); out.copy(_bC);
      if (key.past) { ve.subVectors(_bC, from); if (ve.lengthSq() < 1e-6) ve.copy(_bN).negate(); ve.normalize(); const into = ve.dot(_bN); ve.addScaledVector(_bN, -into * (into < 0 ? 1 : .4)); if (ve.lengthSq() > 1e-6) out.addScaledVector(ve.normalize(), key.past); }
      break;
    }
    case 'fix': out.copy(key.at); break;
    default: throw new Error(`no frame ${key.fr}`);
  }
  return out;
}

const _pts = [V(), V(), V(), V()], _fs = [0, 0, 0, 0], _vs = [0, 0, 0, 0];
/** The point of a list of keys at frame f: the four keys round it, each resolved on this frame, and a smooth curve through them. */
function limbPoint(keys, side, f, ctx, out, info) {
  const n = keys.length; let i = 0;
  if (f <= keys[0].f || n === 1) { resolve(keys[0], side, ...ctx, out); info.i = 0; info.u = 0; info.a = info.b = keys[0]; return out; }
  if (f >= keys[n - 1].f) { resolve(keys[n - 1], side, ...ctx, out); info.i = n - 1; info.u = 0; info.a = info.b = keys[n - 1]; return out; }
  while (keys[i + 1].f <= f) i++;
  const lo = Math.max(0, i - 1), hi = Math.min(n - 1, i + 2), cnt = hi - lo + 1;
  for (let j = 0; j < cnt; j++) { resolve(keys[lo + j], side, ...ctx, _pts[j]); _fs[j] = keys[lo + j].f; }
  const fs = _fs.slice(0, cnt), a = keys[i], b = keys[i + 1], kIn = b.in ?? (b.hit ? 1.7 : undefined), kOut = a.out ?? (a.hit ? .15 : undefined);
  for (const ax of ['x', 'y', 'z']) { for (let j = 0; j < cnt; j++) _vs[j] = _pts[j][ax]; out[ax] = hermite(fs, _vs, i - lo, f, kIn, kOut); }
  info.i = i; info.u = clamp((f - a.f) / Math.max(1e-6, b.f - a.f), 0, 1); info.a = a; info.b = b;
  return out;
}

const GUARD = { l: c(-.1, -.1, .5), r: c(.16, -.14, .34) };
const POLE = { l: [-.45, -.8, -.25], r: [.45, -.8, -.25] };
/** How the hand itself is turned: fingers and palm as directions in the key's own frame (null: straight on the forearm). */
function handTurn(key, side, A, O, foreQ, out) {
  if (!key.fing) return out.copy(foreQ);
  const Q = key.fr === 'c' || key.hf === 'c' ? A.chestQ : A.own;
  // the hand's rest: fingers along -y, the palm toward -z (the forearm hanging, the palm ahead)
  va.set(key.fing[0], key.fing[1], -key.fing[2]).applyQuaternion(Q).normalize(); vb.set(key.palm[0], key.palm[1], -key.palm[2]).applyQuaternion(Q);
  vb.addScaledVector(va, -va.dot(vb)); if (vb.lengthSq() < 1e-6) vb.set(0, 0, -1).addScaledVector(va, va.z); vb.normalize();
  by.copy(va).negate(); bz.copy(vb).negate(); bx.crossVectors(by, bz);
  return out.setFromRotationMatrix(mm.makeBasis(bx, by, bz));
}

// ------------------------------------------------------------------ how hard a blow is, and what follows from it
/**
 * Every contact has a grade, and everything that shows its force goes by it (the shudder and the knock-back here; the shock
 * wave, the hit-stop, the lens and the sound in the film): 0 nothing lands, 1 a tap of a flurry, 2 a blow, 3 a heavy one, 4 one
 * that throws a man or ends something. A hit may name its own (`grade`); else its `pow` says.
 */
export const gradeOf = q => q.grade ?? ((q.pow ?? 0) >= 1.05 ? 4 : q.pow >= .78 ? 3 : q.pow >= .5 ? 2 : q.pow > 0 ? 1 : 0);
export const FORCE = Object.freeze({
  shake: [0, .14, .5, 1, 1.4],     // the shudder of the struck body, a third of it in the striker's own
  knock: [0, 0, .05, .13, .2],     // how far the blow drives him, metres (his planted feet slide with a heavy one)
});
/** The shudder: 8.5 swings a second, gone in 0.4 s. s: seconds after the contact. */
export const shudder = (s, phase = 0) => (s <= 0 ? 0 : Math.min(1, s * 40) * Math.exp(-s / .15) * Math.sin(s * 53.4 + phase));
/** How much of a knock-back there is, df reference frames after the blow: driven off in 3, back in his place in 14 more. */
export const driven = df => (df <= 0 ? 0 : df < 3.2 ? 1 - (1 - df / 3.2) ** 2.4 : 1 - smooth((df - 6) / 14));
/** The jolt a blow gives: up in 1.2 frames, gone in about 9, with a small swing past. */
export function jolt(df, tail = 1) { if (df <= 0) return 0; const up = smooth(df / 1.3); return df < 1.3 ? up : Math.exp(-(df - 1.3) / (3.6 * tail)) * (1 - .12 * Math.sin((df - 1.3) * .9)); }

/**
 * The way a joint bends, kept from frame to frame: the pole's part across the limb, led by the last frame's where the pole
 * lies nearly along the limb, and never round by more than 30 degrees in a frame (an elbow does not jump to the other side).
 */
const _dn = V(), _pv = V(), _cr = V();
function bend(pole, from, to, mem, most = 30 * D) {
  _dn.subVectors(to, from); if (_dn.lengthSq() < 1e-6) return pole; _dn.normalize(); const full = pole.length() || 1;
  pole.addScaledVector(_dn, -pole.dot(_dn)); const got = pole.length() / full; if (got > 1e-4) pole.normalize();
  if (mem.was) {
    _pv.copy(mem.was).addScaledVector(_dn, -mem.was.dot(_dn));
    if (_pv.lengthSq() > .01) {
      _pv.normalize(); const sure = clamp(got / .4, 0, 1); if (sure < 1) { pole.multiplyScalar(sure).addScaledVector(_pv, 1 - sure); if (pole.lengthSq() < 1e-4) pole.copy(_pv); pole.normalize(); }
      const ang = Math.acos(clamp(_pv.dot(pole), -1, 1)); if (ang > most) { _cr.crossVectors(_pv, pole); const sg = _cr.dot(_dn) < 0 ? -1 : 1; pole.copy(_pv).applyAxisAngle(_dn, sg * most); }
    }
  }
  (mem.now ??= V()).copy(pole); return pole;
}
/** An elbow or a knee that would be in the floor goes round the limb toward the ceiling, by as little as it takes. */
function offFloor(pole, from, to, l1, l2, arm, least, mem) {
  solveTwoBone(from, to, l1, l2, pole, arm, IK); if (IK.joint.y >= least) return;
  _dn.subVectors(to, from).normalize(); _pv.copy(UP).addScaledVector(_dn, -_dn.y); if (_pv.lengthSq() < 1e-4) return; _pv.normalize();
  const all = Math.acos(clamp(_pv.dot(pole), -1, 1)), sg = _cr.crossVectors(pole, _pv).dot(_dn) < 0 ? -1 : 1, step = 5 * D;
  for (let a = 0; a < all && IK.joint.y < least; a += step) { pole.applyAxisAngle(_dn, sg * Math.min(step, all - a)); solveTwoBone(from, to, l1, l2, pole, arm, IK); }
  mem.now.copy(pole);
}
/** No joint folds flat: a hand (a foot) that would be at its own shoulder (hip) is kept a third of the limb off it, on the side `ahead` points to. */
function keepOff(from, to, least, ahead) {
  _dn.subVectors(to, from); const d = _dn.length(); if (d >= least) return;
  const u = 1 - d / least; _dn.divideScalar(Math.max(d, 1e-6)).multiplyScalar(1 - u * .9).addScaledVector(ahead, u * 1.6).normalize(); to.copy(from).addScaledVector(_dn, least - (least - d) * .15);
}
const HAND_KIND = new Set(['rh', 'lh']);
/**
 * Solve a take for two measured bodies. floor: the floor's height. Returns { from, to, n, N: table, S: table, hits, report }.
 * `prev`: the baked take before, for a take that goes on from it (cont).
 */
export function bakeTake(take, M, { floor = 0, prev = null, solve = 3, push = null } = {}) {
  const n = Math.max(2, Math.round((take.to - take.from) / RATE * BAKE_FPS) + 1), names = ['N', 'S'], other = { N: 'S', S: 'N' };
  const nudge = { N: [], S: [] }; let res = null;
  for (let round = 0; round < solve; round++) {
    res = run(take, M, floor, prev, n, nudge, push);
    // a blow that does not reach (or is choked) moves the striker's whole body toward (or off) its mark, over the five frames round it
    let worst = 0;
    for (const a of names) for (const hit of res.reach[a]) {
      worst = Math.max(worst, Math.abs(hit.over)); if (Math.abs(hit.over) < .008) continue;
      const g = nudge[a].find(q => q.f === hit.f) ?? (nudge[a].push({ f: hit.f, x: 0, z: 0, w: hit.w }), nudge[a][nudge[a].length - 1]);
      g.x += hit.dx * hit.over; g.z += hit.dz * hit.over;
    }
    if (worst < .008) break;
  }
  if (take.apart === false) return res;
  // two heads or two trunks are never in one place: both bodies give way, a little before and a little after, and their hands still go to their marks
  const shift = { N: new Float64Array(n * 2), S: new Float64Array(n * 2) };
  for (let round = 0; round < 6; round++) {
    const raw = res.clash; let worst = 0; for (let i = 0; i < n; i++) worst = Math.max(worst, Math.hypot(raw[i * 2], raw[i * 2 + 1])); if (worst < .006) break;
    const wide = 5, grown = new Float64Array(n * 2);
    for (let i = 0; i < n; i++) { let best = 0, at = -1; for (let j = Math.max(0, i - wide); j <= Math.min(n - 1, i + wide); j++) { const d = Math.hypot(raw[j * 2], raw[j * 2 + 1]); if (d > best) { best = d; at = j; } } if (at >= 0) { grown[i * 2] = raw[at * 2]; grown[i * 2 + 1] = raw[at * 2 + 1]; } }
    for (let i = 0; i < n; i++) {
      let x = 0, z = 0, w = 0; for (let j = Math.max(0, i - 2 * wide); j <= Math.min(n - 1, i + 2 * wide); j++) { const g = Math.exp(-(((j - i) / 3.2) ** 2)); x += grown[j * 2] * g; z += grown[j * 2 + 1] * g; w += g; }
      shift.S[i * 2] += x / w / 2 * 1.08; shift.S[i * 2 + 1] += z / w / 2 * 1.08; shift.N[i * 2] -= x / w / 2 * 1.08; shift.N[i * 2 + 1] -= z / w / 2 * 1.08;
    }
    res = run(take, M, floor, prev, n, nudge, push, shift);
  }
  // an arm does not go through a head or a trunk either: its hand is led round, over the same few frames
  const give = {}; for (const a of names) give[a] = { l: new Float64Array(n * 3), r: new Float64Array(n * 3) };
  for (let round = 0; round < 5; round++) {
    let worst = 0;
    for (const a of names) for (const k of SIDES) {
      const raw = res.through[a][k], G = give[a][k], grown = new Float64Array(n * 3), wide = 3; let any = 0;
      for (let i = 0; i < n; i++) { let best = 0, at = -1; for (let j = Math.max(0, i - wide); j <= Math.min(n - 1, i + wide); j++) { const d = Math.hypot(raw[j * 3], raw[j * 3 + 1], raw[j * 3 + 2]); if (d > best) { best = d; at = j; } } if (at >= 0) { any = Math.max(any, best); for (let c1 = 0; c1 < 3; c1++) grown[i * 3 + c1] = raw[at * 3 + c1]; } }
      if (any < .008) continue; worst = Math.max(worst, any);
      for (let i = 0; i < n; i++) { let w = 0; const p = [0, 0, 0]; for (let j = Math.max(0, i - 6); j <= Math.min(n - 1, i + 6); j++) { const g = Math.exp(-(((j - i) / 2.2) ** 2)); w += g; for (let c1 = 0; c1 < 3; c1++) p[c1] += grown[j * 3 + c1] * g; } for (let c1 = 0; c1 < 3; c1++) G[i * 3 + c1] += p[c1] / w; }
    }
    if (!worst) break;
    res = run(take, M, floor, prev, n, nudge, push, shift, give);
  }
  return res;
}
/** How far a point is inside a box, and the way out through the nearest side (world). */
const _pp = V(), _qi = new T.Quaternion();
function wayOut(box, p, out) {
  _pp.subVectors(p, box.c).applyQuaternion(_qi.copy(box.q).invert()); const d = [box.h[0] - Math.abs(_pp.x), box.h[1] - Math.abs(_pp.y), box.h[2] - Math.abs(_pp.z)];
  if (d[0] <= 0 || d[1] <= 0 || d[2] <= 0) return 0; const i = d[0] <= d[2] && d[0] <= d[1] ? 0 : d[2] <= d[1] ? 2 : 1;
  out.set(i === 0 ? Math.sign(_pp.x) || 1 : 0, i === 1 ? Math.sign(_pp.y) || 1 : 0, i === 2 ? Math.sign(_pp.z) || 1 : 0).applyQuaternion(box.q); return d[i];
}
/** The limbs of this frame against the heads and trunks: hands led out (through[a][k]), a knee or a shin in a trunk parts the bodies (clash). */
const _s = V(), _w = V(), SKIN = .03;
function limbsClear(B, M, i, through, clash) {
  for (const a of ['N', 'S']) {
    const s = B[a], b = a === 'N' ? 'S' : 'N';
    for (const k of SIDES) {
      let best = SKIN; const o = i * 3, T0 = through[a][k];
      for (let u = .3; u <= 1.001; u += .14) {
        _s.lerpVectors(s.elbow[k], s.hand[k], Math.min(1, u));
        for (const box of [_bx[b].head, _bx[b].trunk, _bx[a].head]) { const d = wayOut(box, _s, _w); if (d > best) { best = d; const g = (d - SKIN * .7) / Math.max(.55, u); T0[o] = _w.x * g; T0[o + 1] = _w.y * g; T0[o + 2] = _w.z * g; } }
      }
      let deep = SKIN; const has = Math.hypot(clash[i * 2], clash[i * 2 + 1]);
      for (const [p, q, u0] of [[s.hipJ[k], s.knee[k], .5], [s.knee[k], s.foot[k], 0]]) for (let u = u0; u <= .95; u += .15) { _s.lerpVectors(p, q, u); for (const box of [_bx[b].trunk, _bx[b].head]) { const d = wayOut(box, _s, _w); if (d > deep) deep = d; } }
      if (deep > SKIN && deep - SKIN > has) { clash[i * 2] = _ln.x * (deep - SKIN * .7); clash[i * 2 + 1] = _ln.z * (deep - SKIN * .7); }
    }
  }
}

/** How far (x, z) the second of two boxes has to go so that they only touch: 0 when they do not meet. Boxes: { c, q, h: half sizes }. */
const _ax = Array.from({ length: 15 }, V), _da = V();
export function boxesApart(a, b, line, out, skin = .006) {
  for (let i = 0; i < 3; i++) { _ax[i].set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(a.q); _ax[3 + i].set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(b.q); }
  let m = 6; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { _ax[m].crossVectors(_ax[i], _ax[3 + j]); if (_ax[m].lengthSq() > 1e-4) { _ax[m].normalize(); m++; } }
  _da.subVectors(b.c, a.c); let best = 1e9; out.x = out.z = 0;
  for (let k = 0; k < m; k++) {
    const v = _ax[k]; let r = skin; for (let i = 0; i < 3; i++) r += Math.abs(_ax[i].dot(v)) * a.h[i] + Math.abs(_ax[3 + i].dot(v)) * b.h[i];
    const d = _da.dot(v), over = r - Math.abs(d); if (over <= 0) { out.x = out.z = 0; return 0; }
    const flat = Math.hypot(v.x, v.z); if (flat < .25) continue;
    const need = over / flat, sg = d < 0 ? -1 : 1, x = v.x / flat * sg, z = v.z / flat * sg, cost = need * (1 + .6 * (1 - (x * line.x + z * line.z)));
    if (cost < best) { best = cost; out.x = x * need; out.z = z * need; }
  }
  return Math.hypot(out.x, out.z);
}
const _bx = { N: { head: { c: V(), q: null, h: [0, 0, 0] }, trunk: { c: V(), q: null, h: [0, 0, 0] } }, S: { head: { c: V(), q: null, h: [0, 0, 0] }, trunk: { c: V(), q: null, h: [0, 0, 0] } } };
/** The way S has to go from N this frame so that no head and no trunk is in another. */
function clashOf(B, M, out) {
  const line = _ln; line.x = B.S.chestP.x - B.N.chestP.x; line.z = B.S.chestP.z - B.N.chestP.z; const L = Math.hypot(line.x, line.z) || 1; line.x /= L; line.z /= L;
  for (const a of ['N', 'S']) {
    const s = B[a], m = M[a], h = _bx[a].head, t = _bx[a].trunk; h.q = s.headQ; t.q = s.chestQ;
    h.c.set(0, m.headH / 2, 0).applyQuaternion(s.headQ).add(s.headP); h.h[0] = m.headW / 2; h.h[1] = m.headH / 2; h.h[2] = m.headD / 2;
    t.c.set(0, m.shY / 2, 0).applyQuaternion(s.chestQ).add(s.chestP); t.h[0] = m.tw / 2; t.h[1] = m.shY / 2; t.h[2] = m.td / 2;
  }
  let best = 0; out.x = out.z = 0;
  for (const [p, q] of [['head', 'head'], ['trunk', 'trunk'], ['head', 'trunk'], ['trunk', 'head']]) { const d = boxesApart(_bx.N[p], _bx.S[q], line, _way); if (d > best) { best = d; out.x = _way.x; out.z = _way.z; } }
  return best;
}
const _ln = { x: 1, z: 0 }, _way = { x: 0, z: 0 };

function run(take, M, floor, prev, n, nudge, push, shift = null, give = null) {
  const names = ['N', 'S'], B = { N: bodyState(), S: bodyState() }, feet = {}, tab = {}, reach = { N: [], S: [] }, other = { N: 'S', S: 'N' };
  const cached = {}; for (const a of names) { tab[a] = new Float32Array(n * STRIDE); cached[a] = {}; }
  const chan = (a, f, still = false) => {
    const F = take[a], o = {}; for (const k of NAMES) o[k] = F.at(k, f);
    if (!still) for (const b of blows[a]) if (b.go && f > b.f && o.lift <= .02 && !(F.air && f >= F.air.keys[0][0])) { const e = driven(f - b.f); o.kx = (o.kx ?? 0) + b.go.x * e; o.kz = (o.kz ?? 0) + b.go.z * e; }
    if (take.place) { placed(take.place, o.x, o.z, o); o.yaw += take.place.rot ?? 0; }
    for (const g of nudge[a]) { const e = 1 - smooth(Math.abs(f - g.f) / g.w); if (e > 0) { o.x += g.x * e; o.z += g.z * e; } }
    if (shift) { const p = clamp((f - take.from) / RATE * BAKE_FPS, 0, n - 1), i = Math.min(n - 1, Math.floor(p)), j = Math.min(n - 1, i + 1), u = p - i, w = shift[a]; o.x += w[i * 2] + (w[j * 2] - w[i * 2]) * u; o.z += w[i * 2 + 1] + (w[j * 2 + 1] - w[i * 2 + 1]) * u; }
    if (o.kx) { o.x += o.kx; o.z += o.kz; } // (driven back by a blow)
    return o;
  };
  // the blows each one takes, in his own body's frame at the frame of the blow; and the ones he gives (they jar him too)
  const blows = { N: [], S: [] }, given = { N: [], S: [] }; for (const a of names) for (const q of take[a].hits) { blows[other[a]].push({ ...q, by: a, grade: q.pow > 0 ? gradeOf(q) : 0 }); if (gradeOf(q) > 1) given[a].push({ f: q.f, grade: gradeOf(q), own: q.own ?? (q.limb === 'head' ? .7 : .34) }); }
  const info = {}, ik = {}, mem = {}; for (const a of names) B[a].place = take.place ?? null;
  const speed = (a, f) => { const p = chan(a, Math.max(take.from, f - 1), true), q = chan(a, Math.min(take.to, f + 1), true), d = Math.min(take.to, f + 1) - Math.max(take.from, f - 1); return { vx: (q.x - p.x) / d * RATE, vz: (q.z - p.z) / d * RATE }; };
  const stanceAt = (a, C, side, v = null, lands = 0) => { // where the stance wants a foot (x, z, yaw); walking, the stance closes and a foot lands ahead of the body
    const sp = v ? Math.hypot(v.vx, v.vz) : 0, go = smooth((sp - .7) / 1.3);
    const sg = SGN[side], ahead = (side === 'l' ? 1 : -1) * C.lead * C.len / 2 * (1 - .8 * go), wide = sg * C.wid / 2 * (1 + .35 * (1 - Math.abs(C.lead))) * (1 - .3 * go);
    const q = (C.yaw + C.hy * .25) * D, rx = Math.cos(q), rz = -Math.sin(q), fx = -Math.sin(q), fz = -Math.cos(q); // right and ahead
    const back = (side === 'l' ? -1 : 1) * C.lead > .1; // (this foot is the rear one)
    return { x: C.x + rx * wide + fx * ahead + (v ? v.vx * lands * go : 0), z: C.z + rz * wide + fz * ahead + (v ? v.vz * lands * go : 0), yaw: C.yaw + C.hy * (back ? .85 : .45) - sg * (back ? 32 : 8) };
  };
  const clash = new Float64Array(n * 2), _out = { x: 0, z: 0 }, through = {}; for (const a of names) through[a] = { l: new Float64Array(n * 3), r: new Float64Array(n * 3) };
  for (let i = 0; i < n; i++) {
    const f = Math.min(take.to, take.from + i / BAKE_FPS * RATE), C = { N: chan('N', f), S: chan('S', f) }, dt = 1 / BAKE_FPS;
    // ------------------------------------------------ trunks and heads
    for (const a of names) {
      const s = B[a], m = M[a], q = C[a]; let jl = 0, jt = 0, jy = 0, hp = 0, hy = 0, hr = 0, kx = 0, kz = 0;
      for (const b of blows[a]) {
        const e = jolt(f - b.f, b.tail ?? 1); if (e === 0) continue;
        const dir = b.local; if (!dir) continue; const p = b.pow ?? .6;
        if (b.kind === 'body') { jl += p * (b.fold ?? 26) * e; hp += -p * 16 * e; jy += dir.x * p * 10 * e; }
        else if (b.kind === 'guard') { jl += dir.z * p * 5 * e; jt += -dir.x * p * 5 * e; }
        else { // the head: thrown the way the blow goes, the trunk after it
          const late = jolt(f - b.f - .8, 1.2);
          hp += clamp(-dir.z * 58 + dir.y * 30, -40, 62) * p * e; hy += -dir.x * 62 * p * e; hr += -dir.x * 24 * p * e;
          jl += dir.z * 15 * p * late; jt += -dir.x * 13 * p * late; jy += -dir.x * 14 * p * late;
        }
      }
      // and it shudders: trunk, head, hips and hands, each in its own beat, gone in 0.4 s (the one who struck a third as much)
      const quake = s.quake ??= V(); quake.set(0, 0, 0);
      for (const [list, mine] of [[blows[a], false], [given[a], true]]) for (const b of list) {
        const t1 = (f - b.f - .2) / RATE; if (t1 <= 0 || t1 > .8) continue; const A1 = FORCE.shake[b.grade] * (mine ? b.own : b.kind === 'guard' ? .6 : 1) * (b.shake ?? 1); if (!A1) continue;
        jl += 4.6 * A1 * shudder(t1); jt += 3.6 * A1 * shudder(t1, 1.9); jy += 5.2 * A1 * shudder(t1, .9);
        hp += 9 * A1 * shudder(t1, 2.4); hy += 6 * A1 * shudder(t1, .5); hr += 6.5 * A1 * shudder(t1, 3.6);
        quake.x += .024 * A1 * shudder(t1, .4); quake.y += .013 * A1 * shudder(t1, 2); quake.z += .018 * A1 * shudder(t1, 3.1);
      }
      s.yaw = q.yaw; headingQ(q.yaw, s.own); s.root.set(q.x, floor, q.z);
      qa.copy(s.own); if (q.wp || q.wr || q.wy) { eu.set(-q.wp * D, 0, q.wr * D, 'XZY'); qa.multiply(qb.setFromEuler(eu)).multiply(qb.setFromAxisAngle(UP, q.wy * D)); }
      s.base ??= new T.Quaternion(); s.base.copy(qa); const A = take[a].air;
      if (A && f >= A.keys[0][0]) { // in the air: the keys say which way the crown and the chest are
        const K = A.keys, rot = (take.place?.rot ?? 0) * D, way = (k, out) => { va.set(...k[2]).applyAxisAngle(UP, rot); vb.set(...k[1]).applyAxisAngle(UP, rot); return faceQ(va, vb, out); };
        let j = 0; while (j < K.length - 1 && K[j + 1][0] <= f) j++;
        if (j >= K.length - 1) { way(K[K.length - 1], qa); if (A.until) qa.slerp(s.base, smooth((f - K[K.length - 1][0]) / (A.until - K[K.length - 1][0]))); }
        else { way(K[j], qa); way(K[j + 1], qb); const u = (f - K[j][0]) / (K[j + 1][0] - K[j][0]); qa.slerp(qb, K[j + 1][3] ? smooth(u) : u); }
        s.base.copy(qa);
      }
      s.hipsQ.copy(qa).multiply(leanQ(q.hp, q.hr, qb)).multiply(qc.setFromAxisAngle(UP, q.hy * D));
      s.chestQ.copy(qa).multiply(leanQ(q.cl + jl, q.ct + jt, qb)).multiply(qc.setFromAxisAngle(UP, (q.cy + jy) * D));
      s.want = m.legLen + m.hipLift - q.drop + q.lift; s.jolt = [hp, hy, hr]; s.q = q;
    }
    // ------------------------------------------------ feet on the floor
    for (const a of names) {
      const s = B[a], m = M[a], q = C[a];
      if (i === 0) {
        feet[a] = {}; const last = take.cont && prev ? prev.end[a] : null;
        for (const k of SIDES) { const p = stanceAt(a, q, k); feet[a][k] = last ? { ...last[k], air: null } : { x: p.x, z: p.z, yaw: p.yaw, y: 0, pitch: 0, air: null }; }
      }
      // kicks and set steps
      for (const k of SIDES) {
        const F = feet[a][k], K = take[a].kicks.find(g => g.side === k && f >= g.from && f < g.land);
        if (K && F.kick !== K) {
          F.kick = K; F.air = null;
          const q1 = chan(a, K.land), st = K.at ? null : stanceAt(a, q1, k); let L = st;
          if (K.at) { const yy = q1.yaw + (K.at.toe ?? 0); if (K.at.fr === 'w') L = { ...placed(take.place, K.at.p[0], K.at.p[2]), yaw: yy }; else { const g = q1.yaw * D; L = { x: q1.x + Math.cos(g) * K.at.p[0] - Math.sin(g) * K.at.p[2], z: q1.z - Math.sin(g) * K.at.p[0] - Math.cos(g) * K.at.p[2], yaw: yy }; } }
          F.land = L; F.yaw0 = F.yaw;
          const a0 = { f: K.from, fr: 'fix', at: V(F.x, floor + F.y, F.z), flat: 1 }, a1 = { f: K.land, fr: 'fix', at: V(L.x, floor, L.z), flat: 1 };
          F.keys = K.keys.length ? [a0, ...K.keys, a1] : [a0, { f: (K.from + K.land) / 2, fr: 'fix', at: V((F.x + L.x) / 2, floor + K.lift, (F.z + L.z) / 2), flat: 1 }, a1];
        } else if (!K && F.kick) { F.x = F.land.x; F.z = F.land.z; F.yaw = F.land.yaw; F.y = 0; F.pitch = 0; F.kick = null; }
      }
      const up = k => feet[a][k].kick || feet[a][k].air;
      for (const k of SIDES) {
        const F = feet[a][k], o = feet[a][k === 'l' ? 'r' : 'l'];
        if (F.kick) continue;
        if (!F.air && q.lift <= .02) for (const b of blows[a]) if (b.go && b.grade > 2 && f > b.f && f - b.f < 3.6) { const e = driven(f - b.f) - driven(f - b.f - dt * RATE); F.x += b.go.x * e; F.z += b.go.z * e; } // (his feet scrape along with a heavy one)
        if (F.air) {
          const A = F.air; A.t += dt; const u = clamp(A.t / A.dur, 0, 1), e = smooth(u);
          if (u < .7) { const fl = Math.min(take.to, f + (A.dur - A.t) * RATE), g = stanceAt(a, chan(a, fl), k, speed(a, fl), A.dur * .55); A.x1 = g.x; A.z1 = g.z; A.yaw1 = g.yaw; }
          F.x = A.x0 + (A.x1 - A.x0) * e; F.z = A.z0 + (A.z1 - A.z0) * e; F.yaw = A.yaw0 + (A.yaw1 - A.yaw0) * e; F.y = Math.sin(Math.PI * u) * A.h; F.pitch = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 34 * (1 - u) * A.h / .1;
          if (u >= 1) { F.air = null; F.y = 0; F.pitch = 0; }
          continue;
        }
        const v0 = speed(a, f), v1 = speed(a, Math.min(take.to, f + 3)), sp = Math.hypot(v0.vx, v0.vz), want = stanceAt(a, q, k, v0), soon = stanceAt(a, chan(a, Math.min(take.to, f + 3)), k, v1), behind = (w1, F1) => { const dx = w1.x - F1.x, dz = w1.z - F1.z, d = Math.hypot(dx, dz); return sp > 1.2 ? Math.max(0, (dx * v0.vx + dz * v0.vz) / sp) + .3 * d : d; }, off = behind(want, F), offSoon = behind(soon, F), otherOff = o.kick || o.air ? 0 : behind(stanceAt(a, q, k === 'l' ? 'r' : 'l', v0), o);
        const free = q.lift > .02 || q.drop > m.legLen * .62; // (off the floor or down on it: nobody steps)
        const thr = .15; // (how far the stance may leave a foot before it steps)
        if (!free && !(o.kick) && off > thr && offSoon >= off * .8 && (!o.air || o.air.t / o.air.dur > .8 || off > .6) && (o.air || off >= otherOff - .02 || off > .6)) {
          const dur = clamp(.21 - sp * .015, .125, .21), fl = Math.min(take.to, f + dur * RATE), g = stanceAt(a, chan(a, fl), k, speed(a, fl), dur * .55);
          F.air = { t: 0, dur, x0: F.x, z0: F.z, yaw0: F.yaw, x1: g.x, z1: g.z, yaw1: g.yaw, h: .05 + Math.min(.12, off * .12 + sp * .012) };
        } else { // planted: it turns on its ball after the hips
          let d = want.yaw - F.yaw; d = ((d + 540) % 360) - 180; if (Math.abs(d) > 14 || F.turning) { const st = Math.sign(d) * Math.min(Math.abs(d), 620 * dt); F.yaw += st * .8; F.turning = Math.abs(d) > 4; }
        }
      }
      // the pelvis: as high as the pose asks, as low as the planted legs need
      let y = floor + s.want; s.hipsP.set(q.x, y, q.z);
      for (let pass = 0; pass < 2; pass++) for (const k of SIDES) {
        const F = feet[a][k]; if (F.kick || q.lift > .02) continue;
        va.set(SGN[k] * m.gap, 0, 0).applyQuaternion(s.hipsQ).add(s.hipsP); const dx = F.x - va.x, dz = F.z - va.z, L = (m.thigh + m.shin - m.ankle) * .998, hgt = va.y - (floor + F.y + m.ankle);
        const plan = Math.hypot(dx, dz) - .1 * m.s, most = L * L - Math.max(0, plan) ** 2, limit = most > .04 ? Math.sqrt(most) + .1 : .2; // (.1: what the heel can give)
        if (hgt > limit) { const dn = hgt - limit; s.hipsP.y -= dn; }
      }
      // (a leg left behind for a moment is let off the floor before it pulls the body down: at most 0.24 m, and it comes up slowly)
      { const dn = Math.min(.24 * m.s, y - s.hipsP.y); feet[a].down ??= dn; feet[a].down += (dn - feet[a].down) * (dn > feet[a].down ? .5 : .22); if (i === 0) feet[a].down = dn; s.hipsP.y = y - feet[a].down; }
      s.hipsP.add(s.quake);
      // the trunk hangs on the pelvis: split the turn between the hip joint and the waist
      qa.copy(s.hipsQ).invert().multiply(s.chestQ); s.torsoL.identity().slerp(qa, .52); s.chestL.copy(s.torsoL).invert().multiply(qa);
      qb.copy(s.hipsQ).multiply(s.torsoL);
      vb.set(0, m.torsoUp, -m.torsoFwd).applyQuaternion(s.hipsQ).add(s.hipsP); s.chestP.set(0, m.waist, 0).applyQuaternion(qb).add(vb);
      s.headP.set(0, m.neck, -m.headFwd).applyQuaternion(s.chestQ).add(s.chestP);
      for (const k of SIDES) { s.sh[k].set(SGN[k] * m.shX, m.shY, 0).applyQuaternion(s.chestQ).add(s.chestP); s.hipJ[k].set(SGN[k] * m.gap, 0, 0).applyQuaternion(s.hipsQ).add(s.hipsP); }
    }
    for (const a of names) { // the heads look at each other (aim), over the chest's own way
      const s = B[a], o = B[other[a]], q = C[a], mo = M[other[a]];
      va.set(0, mo.headH * .5, 0).applyQuaternion(o.chestQ).add(o.headP); vb.set(0, M[a].headH * .5, 0).applyQuaternion(s.chestQ).add(s.headP); va.sub(vb);
      s.look ??= V(); s.look.copy(va);
      va.y *= .6; faceQ(va, UP, qa); qb.copy(s.chestQ).slerp(qa, clamp(q.aim, 0, 1));
      const [jp, jy2, jr] = s.jolt, cheat = (take.toLens?.[a] ?? 0) * clamp(q.aim, 0, 1); // (toLens: a head kept a little toward the lens of a side view, so a face is seen, not a cheek)
      eu.set((q.ap + jp) * D, (q.ay + cheat + jy2) * D, (q.ar + jr) * D, 'YXZ'); qb.multiply(qc.setFromEuler(eu));
      qa.copy(s.chestQ).invert().multiply(qb); // what the neck has to do, and at most what a neck can
      if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w);
      const ang = 2 * Math.acos(clamp(qa.w, -1, 1)), most = 88 * D; if (ang > most) { qc.identity().slerp(qa, most / ang); qa.copy(qc); }
      s.headL.copy(qa); s.headQ.copy(s.chestQ).multiply(qa);
      if (take[a].air && f >= take[a].air.keys[0][0]) { // a body thrown down lies on the floor, not in it: its lowest corner is on the tiles
        const m = M[a]; let low = 1e9; const corner = (o, qt, x, y0, y1, z) => { for (const i1 of [-1, 1]) for (const j1 of [y0, y1]) for (const k1 of [-1, 1]) low = Math.min(low, va.set(i1 * x, j1, k1 * z).applyQuaternion(qt).y + o.y); };
        corner(s.headP, s.headQ, m.headW / 2, 0, m.headH, m.headD / 2); corner(s.chestP, s.chestQ, m.tw / 2, 0, m.shY, m.td / 2); corner(s.hipsP, s.hipsQ, m.tw / 2 * .9, 0, m.torsoUp, m.td / 2);
        const up = floor + .005 - low; if (up > 0) for (const p of [s.hipsP, s.chestP, s.headP, s.sh.l, s.sh.r, s.hipJ.l, s.hipJ.r]) p.y += up;
      }
    }
    clashOf(B, M, _out); clash[i * 2] = _out.x; clash[i * 2 + 1] = _out.z;
    // ------------------------------------------------ limbs: three passes, so a hand on a limb that is itself on a limb settles
    for (let pass = 0; pass < 3; pass++) for (const a of names) {
      const s = B[a], m = M[a], o = B[other[a]], mo = M[other[a]], q = C[a], F = take[a], ctx = [s, m, o, mo, floor];
      for (const k of SIDES) { // legs
        const G = feet[a][k], K = G.kick; let flat = 1, point = 0; vc.set(0, 0, 0);
        const fwd = va.set(0, 0, -1).applyQuaternion(s.hipsQ);
        let pole = ik['p' + a + k] ??= V(); const Lm = m.thigh + m.shin - m.ankle;
        if (K) {
          limbPoint(G.keys, k, f, ctx, s.foot[k], info); const e = smooth(info.u), A = info.a, Z = info.b;
          flat = (A.flat ?? 0) + ((Z.flat ?? 0) - (A.flat ?? 0)) * e; point = (A.point ?? 0) + ((Z.point ?? 0) - (A.point ?? 0)) * e;
          const kd = key => key.knee ? vb.set(key.knee[0], key.knee[1], -key.knee[2]).applyQuaternion(key.kf === 'h' ? s.hipsQ : s.base) : vb.copy(fwd).setY(.25); pole.copy(kd(A)).multiplyScalar(1 - e); pole.addScaledVector(kd(Z), e);
          if (pole.lengthSq() < 1e-4) pole.copy(fwd);
          // the sole is the end of the leg: the ankle is a boot's height short of it, along the shin
          vb.subVectors(s.foot[k], s.hipJ[k]); const dist = vb.length(); vb.normalize(); s.ankle[k].copy(s.foot[k]).addScaledVector(vb, -m.ankle * (1 - flat)); s.ankle[k].y += m.ankle * flat;
          s.short[k] = dist - (m.thigh + m.shin);
        } else {
          s.foot[k].set(G.x, floor + G.y, G.z); s.ankle[k].copy(s.foot[k]); s.ankle[k].y += m.ankle;
          pole.set(-Math.sin(G.yaw * D), .0, -Math.cos(G.yaw * D)).multiplyScalar(.7).add(vb.copy(fwd).setY(0).multiplyScalar(.6)); pole.y = .15;
          // a leg that is too short lifts its heel: the ankle goes up and over the ball of the foot
          let pitch = G.pitch * D; const ball = .11 * m.s, fx = -Math.sin(G.yaw * D), fz = -Math.cos(G.yaw * D);
          const place = p => { const c1 = Math.cos(p), s1 = Math.sin(p); return vb.set(s.foot[k].x + fx * (ball - ball * c1 + m.ankle * s1), s.foot[k].y + ball * s1 + m.ankle * c1, s.foot[k].z + fz * (ball - ball * c1 + m.ankle * s1)); };
          if (q.lift <= .02) for (let g = 0; g < 14 && place(pitch).distanceTo(s.hipJ[k]) > Lm * .997 && pitch < 1.1; g++) pitch += .085;
          s.ankle[k].copy(place(pitch)); s.heel ??= { l: 0, r: 0 }; s.heel[k] = pitch; s.short[k] = 0;
        }
        if (K || F.air) s.ankle[k].y = Math.max(s.ankle[k].y, floor + .085 * m.s);
        if (K) keepOff(s.hipJ[k], s.ankle[k], .36 * Lm, vb.set(0, -.8, -.6).applyQuaternion(s.hipsQ).normalize()), s.ankle[k].y = Math.max(s.ankle[k].y, floor + .085 * m.s);
        bend(pole, s.hipJ[k], s.ankle[k], mem['l' + a + k] ??= {});
        offFloor(pole, s.hipJ[k], s.ankle[k], m.thigh, m.shin - m.ankle, false, floor + .1 * m.s, mem['l' + a + k]); // (a knee stays over the floor)
        s.legL[k].copy(s.hipsQ).invert().multiply(IK.quaternion); s.kneeA[k] = IK.flex; s.knee[k].copy(IK.joint); s.shinQ[k].copy(IK.quaternion).multiply(qc.setFromAxisAngle(vb.set(1, 0, 0), IK.flex));
        const d0 = s.ankle[k].distanceTo(s.hipJ[k]); s.legStretch[k] = d0 > Lm ? Math.min(1.07, d0 / Lm) : 1;
        if (K) {
          const u = clamp((f - K.from) / (K.land - K.from), 0, 1), yy = G.yaw0 + (((G.land.yaw - G.yaw0 + 540) % 360) - 180) * smooth(u);
          headingQ(yy, qa); qb.copy(s.shinQ[k]).multiply(qc.setFromAxisAngle(vb.set(1, 0, 0), -point * D)); s.footQ[k].copy(qb).slerp(qa, flat);
        } else { headingQ(G.yaw, qa); s.footQ[k].copy(qa).multiply(qc.setFromAxisAngle(vb.set(1, 0, 0), -s.heel[k])); }
        s.footL[k].copy(s.shinQ[k]).invert().multiply(s.footQ[k]);
        if (!K) { vb.set(0, -m.ankle, 0).applyQuaternion(s.footQ[k]); } // (the sole is where it was put)
        else s.foot[k].copy(s.ankle[k]).add(vb.set(0, -m.ankle, 0).applyQuaternion(s.footQ[k]));
      }
      for (const k of SIDES) { // arms
        const keys = F.hands[k].length ? F.hands[k] : [{ f: take.from, ...GUARD[k] }];
        limbPoint(keys, k, f, ctx, s.hand[k], info); const A = info.a, Z = info.b, e = smooth(info.u);
        const P0 = A.pole ?? POLE[k], P1 = Z.pole ?? POLE[k]; const pole = (ik['a' + a + k] ??= V()).set(P0[0] + (P1[0] - P0[0]) * e, P0[1] + (P1[1] - P0[1]) * e, -(P0[2] + (P1[2] - P0[2]) * e)).applyQuaternion(s.chestQ);
        const full = m.upper + m.fore; vb.set(SGN[k] * m.shX, m.shY, 0).applyQuaternion(s.chestQ).add(s.chestP); s.sh[k].copy(vb);
        if (A.fr === 'c' && Z.fr === 'c') { s.hand[k].x += s.quake.z * 1.5; s.hand[k].y += s.quake.x * 1.7 * SGN[k]; s.hand[k].z += s.quake.x * 1.2; } // (a free hand shakes with him)
        if (give) { const G = give[a][k]; s.hand[k].x += G[i * 3]; s.hand[k].y += G[i * 3 + 1]; s.hand[k].z += G[i * 3 + 2]; }
        s.hand[k].y = Math.max(s.hand[k].y, floor + .07 * m.s); // (a hand goes down to the floor and no further)
        keepOff(s.sh[k], s.hand[k], .34 * full, vc.set(SGN[k] * .12, -.45, -.88).applyQuaternion(s.chestQ).normalize());
        s.hand[k].y = Math.max(s.hand[k].y, floor + .07 * m.s);
        va.subVectors(s.hand[k], s.sh[k]); let dist = va.length(); va.divideScalar(Math.max(1e-6, dist));
        // the shoulder goes with a long arm (it slides up to 7 cm on the ribs), and up with a high one
        const slide = clamp((dist - full * .86) / (full * .2), 0, 1) * .07 * m.s, rise = Math.max(0, va.y) * .05 * m.s * smooth(dist / full);
        s.shOff[k].copy(va).multiplyScalar(slide); s.shOff[k].y += rise; s.sh[k].add(s.shOff[k]); s.shOff[k].applyQuaternion(qa.copy(s.chestQ).invert());
        dist = s.hand[k].distanceTo(s.sh[k]); s.stretch[k] = dist > full ? Math.min(1.06, dist / full) : 1; s.reachNow ??= { l: 0, r: 0 }; s.reachNow[k] = dist / full;
        bend(pole, s.sh[k], s.hand[k], mem['a' + a + k] ??= {});
        offFloor(pole, s.sh[k], s.hand[k], m.upper, m.fore, true, floor + .07 * m.s, mem['a' + a + k]);
        s.armL[k].copy(s.chestQ).invert().multiply(IK.quaternion); s.armQ[k].copy(IK.quaternion); s.elbowA[k] = IK.flex; s.elbow[k].copy(IK.joint);
        s.foreQ[k].copy(IK.quaternion).multiply(qc.setFromAxisAngle(vb.set(1, 0, 0), IK.flex));
        if (dist > full * s.stretch[k]) s.hand[k].copy(s.elbow[k]).add(vb.set(0, -m.fore, 0).applyQuaternion(s.foreQ[k]));
        handTurn(A, k, s, o, s.foreQ[k], qa); handTurn(Z, k, s, o, s.foreQ[k], qb); qa.slerp(qb, e); s.handL[k].copy(s.foreQ[k]).invert().multiply(qa);
        s.open[k] = (A.open ?? 0) + ((Z.open ?? 0) - (A.open ?? 0)) * smooth(info.u * 1.3);
      }
    }
    for (const q in mem) if (mem[q].now) (mem[q].was ??= V()).copy(mem[q].now);
    limbsClear(B, M, i, through, clash);
    // ------------------------------------------------ the blows of this frame
    const f1 = f + RATE / BAKE_FPS;
    for (const a of names) for (const hit of take[a].hits) {
      if (hit.f < f - 1e-6 || hit.f >= f1 - 1e-6) continue;
      const s = B[a], o = B[other[a]], m = M[a], foot = hit.limb.endsWith('f'), k = hit.limb[0], head = hit.limb === 'head', knee = hit.limb.endsWith('k');
      const from = head ? s.headP : foot ? s.hipJ[k] : knee ? s.hipJ[k] : s.sh[k], tip = head ? partOf(s, m, 'brow') : knee ? s.knee[k].clone() : foot ? s.foot[k].clone() : hit.elbow ? s.elbow[k].clone() : s.hand[k].clone();
      const at = hit.to ? partOf(o, M[other[a]], hit.to) : tip.clone();
      hit.gap = tip.distanceTo(at); hit.at = tip.clone(); hit.on = at;
      // the way it goes, in the other body's own frame (x right, y up, z ahead): given, or from the striker's shoulder
      const dir = hit.dir ? V(hit.dir[0], hit.dir[1], -hit.dir[2]).applyQuaternion(s.own) : at.clone().sub(from).normalize();
      hit.way = dir.clone(); const loc = dir.clone().applyQuaternion(qa.copy(o.own).invert()); for (const b of blows[other[a]]) if (b.f === hit.f && b.limb === hit.limb) { b.local = V(loc.x, loc.y, -loc.z); const L1 = Math.hypot(dir.x, dir.z), far = hit.knock ?? FORCE.knock[b.grade] * (hit.kind === 'guard' ? .45 : 1); b.go = L1 > .2 && far ? { x: dir.x / L1 * far, z: dir.z / L1 * far } : null; }
      if (!head && !knee && hit.solve !== false) {
        const full = foot ? m.thigh + m.shin : m.upper + m.fore + .07 * m.s, tgt = foot ? s.foot[k].clone().addScaledVector(dir, Math.max(0, s.short[k])) : null;
        let d0; if (foot) d0 = s.short[k]; else { const want = V(); limbPoint(take[a].hands[k], k, hit.f, [s, m, o, M[other[a]], floor], want, info); va.set(SGN[k] * m.shX, m.shY, 0).applyQuaternion(s.chestQ).add(s.chestP); d0 = va.distanceTo(want) - full * (hit.long ?? .97); }
        dir.copy(at).sub(from).normalize(); // (the way to its mark, whatever way the blow then throws it)
        const flat = Math.hypot(dir.x, dir.z) || 1, over = d0 > 0 ? d0 : hit.keep ? clamp(d0 + .12 * full, -.3, 0) : 0;
        if (over) reach[a].push({ f: hit.f, over: clamp(over / Math.max(.45, flat), -.3, .5), dx: dir.x / flat, dz: dir.z / flat, w: hit.w ?? 6 });
      }
    }
    for (const a of names) write(tab[a], i, B[a], M[a], floor);
  }
  const end = {}; for (const a of names) { end[a] = {}; for (const k of SIDES) { const G = feet[a][k]; end[a][k] = { x: G.x, z: G.z, yaw: G.yaw, y: 0, pitch: 0 }; } }
  return { id: take.id, from: take.from, to: take.to, n, N: tab.N, S: tab.S, end, reach, nudge, take, clash, through };
}

// ------------------------------------------------------------------ the table and its playing
// one row: where the figure stands (3) and heads (1), hips position (3) and turn (4), torso (4), chest (4), head (4), then
// for each side: shoulder offset (3), arm (4), elbow (1), hand turn (4), open (1), arm stretch (1), leg (4), knee (1), foot (4), leg stretch (1)
const SIDE = 24; export const STRIDE = 23 + SIDE * 2;
const putQ = (t, o, q) => { t[o] = q.x; t[o + 1] = q.y; t[o + 2] = q.z; t[o + 3] = q.w; };
function write(t, i, s, m, floor) {
  let o = i * STRIDE; t[o] = s.root.x; t[o + 1] = floor; t[o + 2] = s.root.z; t[o + 3] = s.yaw * D;
  t[o + 4] = 0; t[o + 5] = (s.hipsP.y - floor) / m.s; t[o + 6] = 0; qa.copy(s.own).invert();
  putQ(t, o + 7, qb.copy(qa).multiply(s.hipsQ)); putQ(t, o + 11, s.torsoL); putQ(t, o + 15, s.chestL); putQ(t, o + 19, s.headL); o += 23;
  for (const k of SIDES) {
    t[o] = s.shOff[k].x / m.s; t[o + 1] = s.shOff[k].y / m.s; t[o + 2] = s.shOff[k].z / m.s; putQ(t, o + 3, s.armL[k]); t[o + 7] = s.elbowA[k]; putQ(t, o + 8, s.handL[k]); t[o + 12] = s.open[k]; t[o + 13] = s.stretch[k];
    putQ(t, o + 14, s.legL[k]); t[o + 18] = s.kneeA[k]; putQ(t, o + 19, s.footL[k]); t[o + 23] = s.legStretch[k]; o += SIDE;
  }
}
const mixQ = (q, t, a, b, u) => { q.set(t[a], t[a + 1], t[a + 2], t[a + 3]); qb.set(t[b], t[b + 1], t[b + 2], t[b + 3]); q.slerp(qb, u); };
/** Put a figure (through fighterRig) in the pose of a baked take at a frame of the reference's numbering. */
export function playTake(fig, table, baked, f) {
  const p = clamp((f - baked.from) / RATE * BAKE_FPS, 0, baked.n - 1), i = Math.min(baked.n - 1, Math.floor(p + 1e-4)), j = Math.min(baked.n - 1, i + 1), u = clamp(p - i, 0, 1), t = table;
  let a = i * STRIDE, b = j * STRIDE; const L = k => t[a + k] + (t[b + k] - t[a + k]) * u;
  fig.scale.setScalar(fig.baseScale); fig.position.set(L(0), L(1), L(2)); let dy = t[b + 3] - t[a + 3]; dy = ((dy + Math.PI * 3) % (Math.PI * 2)) - Math.PI; fig.rotation.set(0, t[a + 3] + dy * u, 0, 'YXZ');
  fig.hips.position.set(L(4), L(5), L(6)); mixQ(fig.hips.quaternion, t, a + 7, b + 7, u); mixQ(fig.torso.quaternion, t, a + 11, b + 11, u); mixQ(fig.chest.quaternion, t, a + 15, b + 15, u); mixQ(fig.head.quaternion, t, a + 19, b + 19, u);
  fig.pelvis.rotation.set(0, 0, 0); fig.chest.scale.set(1, 1, 1);
  const R = fig.userData.fighter; a += 23; b += 23;
  for (const k of ['L', 'R']) {
    const arm = fig['arm' + k], sg = k === 'L' ? -1 : 1; arm.position.set(sg * R.shX + L(0), fig.shoulderY + L(1), R.shZ + L(2)); mixQ(arm.quaternion, t, a + 3, b + 3, u); fig['fore' + k].rotation.set(L(7), 0, 0); mixQ(fig['hand' + k].quaternion, t, a + 8, b + 8, u);
    arm.scale.set(1, L(13), 1); R.open(k, L(12));
    mixQ(fig['leg' + k].quaternion, t, a + 14, b + 14, u); fig['shin' + k].rotation.set(L(18), 0, 0); mixQ(R.ankle[k].quaternion, t, a + 19, b + 19, u); fig['leg' + k].scale.set(1, L(23), 1);
    a += SIDE; b += SIDE;
  }
  fig.userData.gait = undefined;
}

// ------------------------------------------------------------------ what this module adds to a figure's rig
/**
 * An ankle under each shin (the boot hangs on it) and a hand that opens: the fist block stays as it is while the hand is
 * closed, and past a third open it is a palm, two rows of fingers and a thumb. Only for the figure given.
 */
export function fighterRig(fig, { skin = null } = {}) {
  if (fig.userData.fighter) return fig;
  const len = fig.legLen * (1 - fig.legJoint), R = { shX: Math.abs(fig.armR.position.x), shZ: fig.armR.position.z, ankle: {}, palm: {} };
  for (const k of ['L', 'R']) {
    const shin = fig['shin' + k], boots = shin.children.filter(m => m.isMesh), a = new T.Group(); a.name = 'ankle' + k; a.position.set(0, -len + ANKLE, 0); shin.add(a);
    for (const b of boots) { b.position.sub(a.position); a.add(b); }
    R.ankle[k] = a;
    // the open hand, on the grip's own turn
    const fist = fig['fist' + k], grip = fig['hand' + k], mat = fist ? (Array.isArray(fist.material) ? fist.material[5] : fist.material) : null, pal = new T.Group(); pal.name = 'palm' + k;
    const m = skin ? new T.MeshStandardMaterial({ color: skin, roughness: .85 }) : mat, box = (g, x, y, z, px, py, pz) => { const q = new T.Mesh(new T.BoxGeometry(x, y, z), m); q.position.set(px, py, pz); q.castShadow = q.receiveShadow = true; q.userData.compact = false; g.add(q); return q; };
    const sg = k === 'L' ? 1 : -1; // (palm ahead, fingers down: the thumb is on the body's inner side)
    box(pal, .21, .13, .085, 0, -.045, 0);
    const row = new T.Group(); row.position.set(0, -.11, 0); pal.add(row); for (let j = 0; j < 4; j++) box(row, .046, .11 - (j === 0 || j === 3 ? .015 : 0), .055, (j - 1.5) * .054, -.05, 0);
    const tip = new T.Group(); tip.position.set(0, -.1, 0); row.add(tip); for (let j = 0; j < 4; j++) box(tip, .043, .075 - (j === 0 || j === 3 ? .012 : 0), .05, (j - 1.5) * .054, -.035, 0);
    const th = new T.Group(); th.position.set(sg * .1, -.03, -.02); pal.add(th); box(th, .055, .12, .055, sg * .02, -.05, 0);
    pal.position.set(0, .03, 0); pal.visible = false; grip.add(pal); R.palm[k] = { g: pal, row, tip, th, sg };
    if (fist && fist.parent !== grip) { fist.position.sub(grip.position); grip.add(fist); } // (the fist turns with the wrist)
  }
  R.open = (k, u) => {
    const p = R.palm[k], fist = fig['fist' + k], o = clamp(u, 0, 1), show = o > .3; p.g.visible = show; if (fist) fist.visible = !show;
    if (show) { const c1 = 1 - o; p.row.rotation.x = c1 * 1.9; p.tip.rotation.x = c1 * 1.9; p.th.rotation.z = p.sg * (.15 + .75 * o); p.th.rotation.x = c1 * .9; }
  };
  fig.userData.fighter = R; return fig;
}

/**
 * Shoulders and hips that stay whole in any pose: each limb's own box carried on past its pivot by half its width (the
 * game's own arm is pivoted inside its top the same way), so an arm thrown out or a leg kicked up leaves no gap at the
 * trunk. The cap is a child of the limb and wears the top strip of its painting. Only for the figure given.
 */
export function jointCaps(fig, { arms = true, legs = true } = {}) {
  if (fig.userData.jointCaps) return fig; fig.userData.jointCaps = [];
  for (const [on, spec, keys] of [[arms, fig.spec.arm, ['armL', 'armR']], [legs, fig.spec.leg, ['legL', 'legR']]]) if (on) for (const k of keys) {
    const limb = fig[k].children.find(m => m.isSkinnedMesh); if (!limb) continue; const [w, len, d] = spec.size, hgt = w / 2, src = limb.material;
    const mats = (Array.isArray(src) ? src : [src]).map((m, i) => { if (i === 2 || i === 3 || !m.map) return m; const q = m.clone(); q.map = m.map.clone(); q.map.needsUpdate = true; q.map.repeat.y = -hgt / len; q.map.offset.y = 1 - .02; return q; });
    const g = new T.BoxGeometry(w * .998, hgt, d * .998); g.translate(0, hgt / 2, 0); const cap = new T.Mesh(g, mats.length > 1 ? mats : mats[0]); cap.name = 'cap ' + k; cap.castShadow = cap.receiveShadow = true; cap.userData.compact = false;
    fig[k].add(cap); fig.userData.jointCaps.push(cap);
  }
  return fig;
}

// ------------------------------------------------------------------ the fight's words: blows and blocks as sentences
const mir = (side, [x, y, z]) => [x * SGN[side], y, z];
/** Fists up, ahead of the jaw: where a hand goes when it has nothing else to do. */
export const guard = (side, x = .15, y = -.1, z = .42) => c(SGN[side] * x, y, z);

/**
 * A punch that is thrown by the whole body (REFERENCE_STUDY.md 5.1). side, f (the contact), to (a point), and
 *   kind 'straight' | 'hook' | 'over' | 'back' | 'low' | 'upper';
 *   n (frames it travels, 2.6), wind (degrees the shoulders wind up the other way), turn (degrees they go past square),
 *   hip (the same for the pelvis), hold (frames the arm stays), r (frames it takes to come back), back (where it comes
 *   back to), other (where the other hand pulls to: a point, or null to leave it), lean, tilt, hit (false: it is thrown,
 *   nobody is touched), pow, on (the part it lands on, for the jolt) ...
 */
export function punch(F, side, f, to, o = {}) {
  const s = SGN[side], kind = o.kind ?? 'straight', n = o.n ?? 2.6, preset = {
    straight: { wind: 34, turn: 46, hip: [12, 30], lean: 10, tilt: 0, from: [.3, -.2, .04], pole: [.5, -.75, -.3] },
    low: { wind: 32, turn: 48, hip: [12, 30], lean: 24, tilt: 0, from: [.3, -.36, 0], pole: [.5, -.7, -.4] },
    hook: { wind: 40, turn: 56, hip: [18, 38], lean: 8, tilt: -6, from: [.42, -.12, .02], mid: [.66, .02, .34], pole: [.85, .1, -.3] },
    over: { wind: 50, turn: 62, hip: [20, 40], lean: 20, tilt: -10, from: [.42, .1, -.16], mid: [.4, .5, .24], pole: [.8, .35, -.1] },
    back: { wind: -70, turn: -58, hip: [-34, -30], lean: 4, tilt: 6, from: [-.26, .02, .3], mid: [.2, .28, .42], pole: [.7, -.1, -.4] },
    upper: { wind: 30, turn: 40, hip: [14, 32], lean: 2, tilt: 4, from: [.26, -.46, .1], mid: [.24, -.42, .34], pole: [.4, -.8, -.4] },
  }[kind], wind = o.wind ?? preset.wind, turn = o.turn ?? preset.turn, hip = o.hip ?? preset.hip, pole = mir(side, o.pole ?? preset.pole), sk = kind === 'back' ? -1 : 1;
  const f0 = f - n - (o.slow ?? 0), hold = o.hold ?? .7, back = f + hold + (o.r ?? 3);
  if (wind !== null) F.k(f0, { cy: -s * wind }).k(f + .5, { cy: s * turn });
  if (hip) F.k(f0 - .4, { hy: -s * hip[0] }).k(f - .2, { hy: s * hip[1] });
  if (o.lean !== null) F.k(f, { cl: o.lean ?? preset.lean }); if (o.tilt !== null) F.k(f, { ct: -s * (o.tilt ?? preset.tilt) });
  F.hand(side, f0, c(...mir(side, o.from ?? preset.from), { pole }));
  const mid = o.mid ?? preset.mid; if (mid) F.hand(side, f - n * .42, c(...mir(side, mid), { pole }));
  F.hand(side, f, { ...to, pole, hit: o.hit !== false });
  if (hold > .2) F.hand(side, f + hold, { ...to, p: [to.p[0], to.p[1], to.p[2] + (o.push ?? .03)], pole });
  if (o.back !== null) F.hand(side, back, o.back ?? guard(side));
  // the other arm pulls as the first one goes
  const q = side === 'r' ? 'l' : 'r';
  if (o.other !== null) { F.hand(q, f0, o.reach ?? c(-s * .1, -.12, .52)); F.hand(q, f + .2, o.other ?? c(-s * .3, -.34, .0, { pole: mir(q, [.5, -.5, -.7]) })); }
  if (o.hit !== false) F.hits.push({ f, limb: side + 'h', to: o.on ?? to.part, pow: o.pow ?? .6, kind: o.lands ?? (/face|chin|jaw|cheek|brow|head/.test(o.on ?? to.part ?? '') ? 'head' : /chest|belly|ribs|hips/.test(o.on ?? to.part ?? '') ? 'body' : 'guard'), fold: o.fold, tail: o.tail, dir: o.dir, long: o.long, keep: o.keep ?? (kind === 'straight'), solve: o.solve, w: o.w, sound: o.sound });
  return F;
}

/**
 * An arm put in a blow's way: the forearm crosses the blow's own wrist. against: the other's 'wristL' | 'wristR' ... ; up, out, ahead:
 * how far the hand is past that wrist (a high block 0.2 up). f: the frame they meet. n: how many frames before it starts, hold.
 */
export function block(F, side, f, against, o = {}) {
  const s = SGN[side], kind = o.kind ?? 'high', P = { high: [.02, .2, .02, [.75, -.55, .1]], out: [.1, .14, .04, [.5, -.85, 0]], down: [0, -.06, .02, [.6, .5, -.4]], press: [0, .06, .02, [.7, .4, -.4]] }[kind];
  const pt = on(against, s * (o.out ?? P[0]), o.up ?? P[1], o.ahead ?? P[2], { pole: mir(side, o.pole ?? P[3]), open: o.open ?? 0, ...(o.fing ? { fing: o.fing, palm: o.palm } : {}) });
  if (o.start) F.hand(side, f - (o.n ?? 2.5), o.start);
  F.hand(side, f, { ...pt, in: 1.4 }); F.hand(side, f + (o.hold ?? 1.5), pt); if (o.back !== null) F.hand(side, f + (o.hold ?? 1.5) + (o.r ?? 2.5), o.back ?? guard(side));
  return F;
}

/**
 * A forearm put up as a shield, in the blocker's own frame (it stands between the blow and himself whatever the blow does; the
 * blow is then keyed to land on it: stop()). kind: 'high' a bar before and over the brow, 'side' upright beside the head,
 * 'body' upright before the chest, 'low' a bar before the belly. It gives a little under the blow (`give`, metres).
 */
export const SHIELDS = Object.freeze({ // (written for the right arm: x out to the side, y from the shoulder line, z ahead)
  high: { at: [.0, .56, .5], pole: [.9, .3, .35] }, side: { at: [.42, .58, .3], pole: [.5, -.25, .8] },
  body: { at: [.1, .06, .5], pole: [.7, -.7, .2] }, low: { at: [-.04, -.42, .5], pole: [.8, -.4, -.1] },
});
export function shield(G, side, f, kind = 'high', o = {}) {
  const K = SHIELDS[kind], at = o.at ?? K.at, pole = mir(side, o.pole ?? K.pole), hold = o.hold ?? 1.8, give = o.give ?? .05, x = { pole, open: o.open ?? 0, ...(o.fing ? { fing: o.fing, palm: o.palm } : {}) };
  if (o.start) G.hand(side, f - (o.n ?? 2.8), o.start);
  G.hand(side, f - .5, c(...mir(side, at), x), { in: 1.3 }); G.hand(side, f + 1, c(...mir(side, [at[0], at[1] - give * .7, at[2] - give]), x)); G.hand(side, f + hold, c(...mir(side, [at[0], at[1] - give * .5, at[2] - give * .7]), x));
  if (o.back !== null) G.hand(side, f + hold + (o.r ?? 2.6), o.back ?? guard(side));
  return G;
}

// ------------------------------------------------------------------ audits
/** The contacts of a baked take: how far each blow's end was from the part it is meant for (metres; a fist's or a sole's own half thickness is 0.05-0.08). */
export const contacts = baked => ['N', 'S'].flatMap(a => baked.take[a].hits.map(q => ({ by: a, f: q.f, limb: q.limb, to: q.to, gap: q.gap, pow: q.pow, kind: q.kind, at: q.at, way: q.way, sound: q.sound }))).sort((x, y) => x.f - y.f);
