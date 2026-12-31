// The spear-fight kit, build "opus" (film/guides/tests/SPEAR_FIGHT/opus/BUILD.md): a duel on foot between a spear and a
// straight sword, posed in the world instead of by joint angles, because here the weapon drives the body.
//
// What it gives:
//   curve, track      sparse pose keys on a film's clock -> smooth channels that never overshoot; a key marked `hit`
//                     arrives fast and stops dead
//   takeOf            two fighters' keys, compiled: planted feet and steps, the shaft carried by two hands (it slides
//                     through the front one), and every block solved so the middle of the blade is on the shaft at a
//                     long arm's reach on the contact frame
//   frames, poseBody  the body of a state: hips, a trunk that folds and wrings, legs that reach their planted soles,
//                     arms that reach what they hold; all in metres, in the world, for any makeFigure figure
//   measures          what a paused frame shows: how far the trunk is turned, how far a block is from the body, how deep a
//                     fold is, where the point is, what goes through what
//
// Everything is a pure function of the film's time. Nothing here touches the rig's own code: poseBody poses the figure
// from scratch each frame, after poseFigure has put the resting pose on it.
//
// Axes: a figure looks along -Z; yaw is positive to its left; +X is its right. Angles in keys are degrees.
import * as T from 'three';
import { solveTwoBone } from './cineRig.js';
import { poseFigure } from './ironFigure.js';

const PI = Math.PI, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

// ------------------------------------------------------------------ curves
/**
 * A curve through sparse keys [{ t, v, hit }]: cubic Hermite with monotone (Fritsch-Carlson) tangents, so a pose that is
 * an extreme is an extreme and nothing sails past it. A key marked `hit` (a blow that lands) is reached at `hit` times the
 * segment's mean speed (1.7 by default) and left from rest: the acceleration is all before the contact.
 */
export function curve(keys) {
  const k = keys, n = k.length;
  if (!n) return () => 0;
  if (n === 1) return () => k[0].v;
  const inT = new Float64Array(n), outT = new Float64Array(n), sl = i => (k[i + 1].v - k[i].v) / Math.max(1e-6, k[i + 1].t - k[i].t);
  for (let i = 0; i < n; i++) {
    let m = 0;
    if (i > 0 && i < n - 1) {
      const a = sl(i - 1), b = sl(i), h0 = k[i].t - k[i - 1].t, h1 = k[i + 1].t - k[i].t;
      if (a * b > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m = (w1 + w2) / (w1 / a + w2 / b); }
    }
    inT[i] = outT[i] = m;
    if (k[i].hit && i > 0) { inT[i] = sl(i - 1) * (k[i].hit === true ? 1.7 : k[i].hit); outT[i] = 0; }
  }
  return t => {
    if (t <= k[0].t) return k[0].v; if (t >= k[n - 1].t) return k[n - 1].v;
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[m].t <= t) lo = m; else hi = m; }
    const h = k[hi].t - k[lo].t; if (h < 1e-6) return k[hi].v;
    const u = (t - k[lo].t) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * k[lo].v + (u3 - 2 * u2 + u) * h * outT[lo] + (3 * u2 - 2 * u3) * k[hi].v + (u3 - u2) * h * inT[hi];
  };
}

/** The scalar channels of a state, with what a fighter does who has not been told otherwise. */
const CH = {
  a: 0, c: 0, y: 0, h: .93, yaw: 0, pp: 0, pr: 0, spin: 0, fold: 6, tw: 0, side: 0, curl: 4, hy: 0, hp: 0, hr: 0, lk: 1,
  // the shaft: the middle of the hands from the middle of the shoulders (right, up, forward), its way (az to the holder's
  // left of the line, el up), the distance between the hands, the butt behind the rear hand, how much each hand is on it
  mr: .1, mu: -.3, mf: .3, az: 0, el: 0, gap: .7, back: .5, wF: 1, wB: 1,
  // an arm: its way from its own shoulder (az to the left of the line, el up) and how much of its length is out: the free
  // hand's (a second one, when both are off the shaft: the rear hand's), and the sword hand's; the blade's way
  faz: 60, fel: -50, fx: .6, raz: -40, rel: -60, rx: .6, saz: 0, sel: -20, sx: .6, baz: 0, bel: 50,
  // his empty hand on her shaft (0-1); and once the shaft is cut: the way of the half in her front hand, the one in her
  // rear hand, and the head in his
  wG: 0, s1a: 0, s1e: 60, s2a: 0, s2e: 60, ha: 180, he: 20,
};
/** How a key names them. */
const NAMES = { at: ['a', 'c'], m: ['mr', 'mu', 'mf'], sp: ['az', 'el'], free: ['faz', 'fel', 'fx'], rear: ['raz', 'rel', 'rx'], arm: ['saz', 'sel', 'sx'], bl: ['baz', 'bel'], sL: ['s1a', 's1e'], sR: ['s2a', 's2e'], hd: ['ha', 'he'], head: ['hy', 'hp', 'hr'] };
/** The hips lead a swing, the trunk follows them, the hands follow the trunk (s before the key's own time). */
const LEAD = { yaw: .035, tw: .018, a: .012, c: .012, pp: .02 };

/**
 * One fighter's keys -> { at(t), feet }. keys: [[t, { ... }], ...] in the film's time.
 *   at [along, across]: where the hips are on the line (along: from the sword's end to the spear's; across: to the right
 *     of someone looking along it); y: off the ground; h: the hips' height as a share of the leg; yaw: the hips' heading
 *     from "facing the other one", + to the left; pp, pr: the hips pitched forward, rolled right
 *   fold, tw, side, curl: the trunk folded forward at the hips, wrung to the left, bent to the right, its top half curled
 *   head [yaw, pitch up, roll right] on top of the look at the other one, lk: how much of that look (0-1)
 *   L, R [toward the other one, to the right, toe, up]: a foot put down there at this key (from the hips' place at this
 *     key, toe in degrees from the line, + left); up > 0: in the air there. A foot that is not named stays where it is
 *   spin: the whole body turned about its own long axis, + to its left (a roll on the ground, off a table)
 *   m, sp, gap, back, wF, wB / arm, bl / free: the weapon and the arms (CH, above)
 *   hit: this key is a blow landing; keep: every channel not named stands at its last value here
 */
function track(keys, defaults = {}) {
  const base = { ...CH, ...defaults }, lists = {}, last = {}, marks = [];
  for (const n in base) lists[n] = [];
  const feet = { L: [], R: [] };
  const sorted = [...keys].sort((p, q) => p[0] - q[0]);
  sorted.forEach(([t, k], i) => {
    const put = (n, v, hit) => { lists[n].push({ t: t - (LEAD[n] ?? 0), v, hit }); last[n] = v; };
    const vals = {};
    for (const key in k) { if (k[key] === undefined) continue; if (NAMES[key]) NAMES[key].forEach((n, j) => { if (k[key][j] !== undefined && k[key][j] !== null) vals[n] = k[key][j]; }); else if (key in base) vals[key] = k[key]; }
    if (i === 0) for (const n in base) vals[n] ??= base[n];
    if (k.keep) for (const n in base) if (!(n in vals) && n in last) vals[n] = last[n];
    for (const n in vals) put(n, vals[n], k.hit);
    marks.push({ t, k });
  });
  const at = {}; for (const n in lists) at[n] = curve(lists[n]);
  // the feet: where each sole is put down, in the line's own frame
  sorted.forEach(([t, k], i) => {
    for (const s of ['L', 'R']) {
      const f = k[s] ?? (i === 0 ? [s === 'L' ? .25 : -.25, s === 'L' ? -.16 : .16, s === 'L' ? 8 : -30] : null); if (!f) continue;
      feet[s].push({ t, off: f, a: at.a(t), c: at.c(t), win: k['st' + s] ?? k.st ?? null });
    }
  });
  return { at, lists, feet, marks };
}

/** Where a foot is at t: { f, r, toe, up, flat } in the line's frame of its fighter (f: toward the other one). */
function footAt(list, dir, t, out) {
  // dir: +1 for the fighter who looks along the line, -1 for the one who looks back down it
  const P = k => [dir * k.a + k.off[0], dir * k.c + k.off[1], k.off[2] ?? 0, k.off[3] ?? 0];
  let i = 0; while (i < list.length - 1 && list[i + 1].t <= t) i++;
  const A = P(list[i]);
  const set = (p, flat, moving) => { out.f = p[0]; out.r = p[1]; out.toe = p[2]; out.up = p[3]; out.flat = flat; out.moving = moving; return out; };
  if (i === list.length - 1 || t <= list[0].t) return set(A, A[3] > .02 ? 0 : 1, 0);
  const B = P(list[i + 1]), from = list[i].t, to = list[i + 1].t;
  const airA = A[3] > .02, airB = B[3] > .02, dist = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (airA || airB) { const u = smooth((t - from) / (to - from)); return set([lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)], clamp(1 - lerp(A[3], B[3], u) / .12), 1); }
  // a step: the foot waits, goes and is down a little before the key; a long wait is not a long step
  const dur = Math.min(to - from, .16 + .22 * dist), win = list[i + 1].win, t0 = win ? lerp(from, to, win[0]) : to - dur, t1 = win ? lerp(from, to, win[1]) : to - .004;
  const k = clamp((t - t0) / Math.max(.02, t1 - t0)), u = smooth(k), lift = dist < .06 ? 0 : Math.min(.17, .05 + .1 * dist) * Math.sin(PI * k);
  return set([lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u), lift], 1 - clamp(lift / .3), k > 0 && k < 1 ? 1 : 0);
}

// ------------------------------------------------------------------ the body
/** A figure's own sizes, in metres (the cast kit's: brokenCastGemini4.js person()). */
export function dimsOf(fig) {
  const s = fig.baseScale, A = fig.spec.arm.size, To = fig.spec.torso.size;
  return { s, leg: fig.legLen * s, hipX: fig.legR.position.x * s, up: fig.legLen * fig.legJoint * s, lo: fig.legLen * (1 - fig.legJoint) * s, chestY: fig.chest.position.y * s, shY: fig.shoulderY * s, shX: fig.armR.position.x * s,
    a1: fig.armLen * fig.armJoint * s, a2: fig.armGripDist * s, neck: fig.head.position.y * s, head: fig.spec.head.size.map(v => v * s), torso: To.map(v => v * s), arm: A.map(v => v * s), legBox: fig.spec.leg.size.map(v => v * s) };
}
/** The same, without a figure: a person of the cast kit, `tall` and `wide`. */
export function dimsFor({ tall = 1, wide = .5 } = {}) {
  const s = tall, up = .375 * s;
  return { s, leg: .75 * s, hipX: (wide / 2 - .125) * s, up, lo: up, chestY: .225 * s, shY: .41 * s, shX: (wide / 2 + .115) * s, a1: .375 * s, a2: .429 * s, neck: .535 * s, head: [.5 * s, .625 * s, .5 * s], torso: [wide * s, .75 * s, .3 * s], arm: [.23 * s, .75 * s, .23 * s], legBox: [.24 * s, .75 * s, .24 * s] };
}
export const reachOf = d => d.a1 + d.a2;

const _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
/** Where the line is: its origin [x, z], its heading (deg, 0: along +X), its floor. */
export const lineOf = (o = {}) => ({ x: o.x ?? 0, z: o.z ?? 0, turn: (o.turn ?? 0) * D2R, floor: o.floor ?? 0 });
/** A point `f` toward the other one and `r` to the right of a fighter's own way along the line -> world x, z. */
function onLine(line, dir, f, r, out) {
  const a = dir * f, c = dir * r, cs = Math.cos(line.turn), sn = Math.sin(line.turn);
  out.x = line.x + a * cs + c * sn; out.z = line.z - a * sn + c * cs; return out;
}
/** The yaw (rad) of someone at that end of the line who looks at the other one. */
const headingOf = (line, dir) => line.turn - dir * PI / 2;

/**
 * The frames of a state: { pelvis, qPelvis, chest, qTorso, qChest (local), Q (the chest in the world), mid (between the
 * shoulders), shL, shR, neck, yawQ (the heading the hands are given in) }. st: numbers from a compiled take.
 */
export function frames(d, st, out = {}) {
  const o = out; for (const k of ['pelvis', 'waist', 'mid', 'shL', 'shR', 'neck', 'right', 'fwd', 'headMid']) o[k] ??= V();
  for (const k of ['qPelvis', 'qTorso', 'qChest', 'Q', 'yawQ']) o[k] ??= new T.Quaternion();
  o.pelvis.set(st.x, st.py, st.z);
  o.qPelvis.setFromAxisAngle(Y, st.yawW).multiply(_q1.setFromAxisAngle(X, -st.pp * D2R)).multiply(_q1.setFromAxisAngle(Z, -st.pr * D2R)); if (st.spin) o.qPelvis.multiply(_q1.setFromAxisAngle(Y, st.spin * D2R));
  o.qTorso.setFromAxisAngle(X, -st.fold * D2R).multiply(_q1.setFromAxisAngle(Z, -st.side * D2R)).multiply(_q1.setFromAxisAngle(Y, st.tw * .42 * D2R));
  o.qChest.setFromAxisAngle(X, -st.curl * D2R).multiply(_q1.setFromAxisAngle(Y, st.tw * .58 * D2R));
  _q2.copy(o.qPelvis).multiply(o.qTorso);
  o.waist.set(0, d.chestY, 0).applyQuaternion(_q2).add(o.pelvis);
  o.Q.copy(_q2).multiply(o.qChest);
  o.mid.set(0, d.shY, 0).applyQuaternion(o.Q).add(o.waist);
  o.neck.set(0, d.neck, 0).applyQuaternion(o.Q).add(o.waist);
  o.right.set(1, 0, 0).applyQuaternion(o.Q); const flat = Math.hypot(o.right.x, o.right.z);
  // the hands' frame: upright, turned as the shoulders are turned. (With the shoulders near upright on end, a man rolling
  // over: the hips' heading instead)
  const yaw = flat > .25 ? Math.atan2(-o.right.z, o.right.x) : st.yawW;
  o.yawQ.setFromAxisAngle(Y, yaw); o.yaw = yaw; o.fwd.set(0, 0, -1).applyQuaternion(o.yawQ);
  for (const s of [-1, 1]) o[s < 0 ? 'shL' : 'shR'].set(s * d.shX, d.shY, 0).applyQuaternion(o.Q).add(o.waist);
  return o;
}
/** A point given from the middle of the shoulders (right, up, forward) -> the world. */
const fromShoulders = (F, r, u, f, out) => out.set(r, u, -f).applyQuaternion(F.yawQ).add(F.mid);
/** The world way of an az, el (deg) given from a fighter's own way along the line. */
export function wayOf(line, dir, az, el, out = V()) { const y = headingOf(line, dir) + az * D2R, e = el * D2R; return out.set(-Math.sin(y) * Math.cos(e), Math.sin(e), -Math.cos(y) * Math.cos(e)); }

// ------------------------------------------------------------------ room: a weapon kept out of bodies
/** Where a head is turned: at a world point as far as a neck goes, and what the key adds (local to the chest, Euler YXZ). */
function headTurn(d, st, look) {
  const F = st.F; let hy = st.hy * D2R, hp = st.hp * D2R;
  if (look && st.lk > 0) {
    _hv.copy(look).sub(F.neck).applyQuaternion(_q1.copy(F.Q).invert());
    const yw = Math.atan2(-_hv.x, -_hv.z), pt = Math.atan2(_hv.y - .3 * d.s, Math.hypot(_hv.x, _hv.z));
    const back = Math.abs(yw) > 2.1 ? clamp((PI - Math.abs(yw)) / (PI - 2.1)) : 1; // (behind: the head gives up rather than snap from one side to the other)
    hy += clamp(yw, -1.25, 1.25) * st.lk * back; hp += clamp(pt, -.75, .8) * st.lk * back;
  }
  return [clamp(hp, -1, 1), clamp(hy, -1.4, 1.4), -st.hr * D2R];
}
const _hv = V(), _e = new T.Euler(), _n = V(), _pc = V(), _qc = V(), _dd = V();
/** The trunk's and the head's boxes of a state: [{ c, ax: [x, y, z], h }]. */
function roomBoxes(d, st, look) {
  const F = st.F, To = d.torso, box = (q, at, c, size) => ({ c: V(...c).applyQuaternion(q).add(at), ax: [V(1, 0, 0).applyQuaternion(q), V(0, 1, 0).applyQuaternion(q), V(0, 0, 1).applyQuaternion(q)], h: size.map(v => v / 2) });
  const qh = F.Q.clone().multiply(_q2.setFromEuler(_e.set(...headTurn(d, st, look), 'YXZ'))), qw = F.qPelvis.clone().multiply(F.qTorso);
  return [box(F.Q, F.waist, [0, (To[1] - d.chestY) / 2, 0], [To[0], To[1] - d.chestY, To[2]]), box(qw, F.pelvis, [0, d.chestY / 2, 0], [To[0], d.chestY, To[2]]), box(qh, F.neck, [0, d.head[1] / 2, 0], d.head)];
}
/** The shortest push (into out, added) that takes the segment p-q out of a box grown by `grow`; its length, 0 if it is out already. fwd: a push against it costs double. */
function pushOut(p, q, b, grow, fwd, out) {
  _dd.copy(q).sub(p); _pc.copy(p).sub(b.c); _qc.copy(q).sub(b.c); let best = Infinity, cost = Infinity, bx = 0, by = 0, bz = 0;
  const take = (over, sx, sy, sz) => { const c = over * (1 + Math.max(0, -(sx * fwd.x + sy * fwd.y + sz * fwd.z)) * 1.5); if (c < cost) { cost = c; best = over; bx = sx; by = sy; bz = sz; } };
  for (let i = 0; i < 3; i++) {
    const e = b.ax[i], u = _pc.dot(e), v = _qc.dot(e), h = b.h[i] + grow, a = h - Math.min(u, v), z = Math.max(u, v) + h; if (a <= 0 || z <= 0) return 0;
    take(a, e.x, e.y, e.z); take(z, -e.x, -e.y, -e.z);
  }
  for (let i = 0; i < 3; i++) {
    _n.copy(_dd).cross(b.ax[i]); const l = _n.length(); if (l < 1e-5) continue; _n.multiplyScalar(1 / l);
    let R = grow; for (let j = 0; j < 3; j++) R += b.h[j] * Math.abs(b.ax[j].dot(_n)); const x = _pc.dot(_n); if (R - Math.abs(x) <= 0) return 0;
    take(R - x, _n.x, _n.y, _n.z); take(R + x, -_n.x, -_n.y, -_n.z);
  }
  out.x += bx * best; out.y += by * best; out.z += bz * best; return best;
}
/** Offsets over a stretch, sampled: solved so that hurt(i, at) has nothing left to push, and smooth. */
function relax(n, hurt, { rounds = 26, hold = null } = {}) {
  const O = new Float64Array(n * 3), N = new Float64Array(n * 3), v = V(), at = V(); let any = false;
  for (let it = 0; it < rounds; it++) {
    let left = 0; for (let i = 0; i < n; i++) { at.set(O[i * 3], O[i * 3 + 1], O[i * 3 + 2]); v.set(0, 0, 0); left = Math.max(left, hurt(i, at, v)); O[i * 3] += v.x * .8; O[i * 3 + 1] += v.y * .8; O[i * 3 + 2] += v.z * .8; if (hold?.(i)) O[i * 3] = O[i * 3 + 1] = O[i * 3 + 2] = 0; }
    if (left > 0) any = true; if (left < .004 || it === rounds - 1) break;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 3 + k] = .25 * O[Math.max(0, i - 1) * 3 + k] + .5 * O[i * 3 + k] + .25 * O[Math.min(n - 1, i + 1) * 3 + k]; O.set(N);
  }
  return any ? O : null;
}

// ------------------------------------------------------------------ a take: both fighters over one stretch
/** The weapons' own numbers (m): the game's spear in a hand (cineSpear.js SPEAR: 2.40 m along its picture), the sword's grip to the middle of its blade. */
export const SPEAR_LEN = 2.4, SPEAR_R = .027, BLADE_MID = .56, BLADE_LEN = 1.02;

/** Where the shaft is cut (m from its butt): the half in her rear hand ends, the half in her front hand ends; and how far behind the point he holds it. */
export const PARTS = [.76, 1.42], HELD_AT = .72;

/**
 * Two fighters' keys compiled for one stretch of film: takeOf({ from, to, line, P: { dims, keys, defaults }, W: {...} })
 * -> { from, to, line, state(t) } with state(t) = { P, W } numbers and world points for poseBody. P holds the spear, W the
 * sword (in `hand`: 'R' or 'L'); front: the hand of P that is nearer the head.
 *
 * A key of W with `block: { u, reach, slide }` is a blade put on the shaft: u: how far behind the point the contact is
 * (m), reach: how much of the arm is out (0.93 by default). The hand goes where the blade's middle lies on the shaft, and
 * W's hips move along the line until the arm is that long (take.shifts says by how much). `block.free`: the arm's reach is
 * left as the pose gives it (a pin on a table, a block over the head).
 */
export function takeOf({ from, to, line: ln, P, W, turns = [], grab = null, cuts = null, floorAt = null }) {
  const line = lineOf(ln), sides = { P: { dir: -1, d: P.dims, front: P.front ?? 'L' }, W: { dir: 1, d: W.dims, hand: W.hand ?? 'R' } };
  const keysP = P.keys.map(([t, k]) => [t, { ...k }]), keysW = W.keys.map(([t, k]) => [t, { ...k, at: k.at && [...k.at], arm: k.arm && [...k.arm] }]);
  for (const tn of turns) tn.axis = tn.axis?.isVector3 ? tn.axis : wayOf(line, -1, ...tn.axis);
  let tP = track(keysP, P.defaults), tW = track(keysW, W.defaults);
  const wP = { F: {} }, wW = { F: {} }, shifts = [];

  const body = (tr, side, t, out) => {
    const d = side.d; for (const n in tr.at) out[n] = tr.at[n](t);
    out.dir = side.dir; out.d = d;
    onLine(line, side.dir, side.dir * out.a, side.dir * out.c, out); out.yawW = headingOf(line, side.dir) + out.yaw * D2R;
    out.fL = footAt(tr.feet.L, side.dir, t, out.fL ?? {}); out.fR = footAt(tr.feet.R, side.dir, t, out.fR ?? {});
    // the soles in the world, and the hips as low as the planted legs need them
    let top = out.h * d.leg + out.y; const cs = Math.cos(out.yawW), sn = Math.sin(out.yawW);
    for (const [s, f] of [[-1, out.fL], [1, out.fR]]) {
      f.p ??= V(); onLine(line, side.dir, f.f, f.r, f.p); f.p.y = line.floor + f.up; f.yaw = headingOf(line, side.dir) + f.toe * D2R;
      if (f.moving && f.up > .001) continue;
      if (f.up > .02) continue; // (in the air: the leg is brought to it, not the hips)
      const jx = out.x + s * d.hipX * cs, jz = out.z - s * d.hipX * sn, L = d.leg * .996; let flat = Math.hypot(f.p.x - jx, f.p.z - jz);
      // a body that has gone further than its step: the foot drags after it, the hips do not drop to the floor
      { const low = Math.max(.36 * d.leg, .74 * out.h * d.leg) - f.up, most = Math.sqrt(Math.max(.01, L * L - low * low)); if (out.y < .02 && flat > most) { f.p.x = jx + (f.p.x - jx) * most / flat; f.p.z = jz + (f.p.z - jz) * most / flat; flat = most; } }
      const max = Math.sqrt(Math.max(.05 * .05, L * L - flat * flat)) + f.up; if (out.y < .02) top = Math.min(top, max);
    }
    out.py = line.floor + top;
    out.F = frames(d, out, out.F);
    return out;
  };

  const _c = V(), _m = V(), _h = V(), _nd = V(); let held = null, roomP = null, leanP = null, roomW = null;
  // what keeps a weapon out of bodies: offsets of the hands (and of the point, AHEAD m on), sampled over the take
  const HZ = 90, AHEAD = 1.4, count = Math.ceil((to - from) * HZ) + 3, timeAt = i => from + (i - 1) / HZ;
  const sample = (O, t, out) => { const x = clamp((t - from) * HZ + 1, 0, count - 1.001), i = Math.floor(x), k = x - i, a = i * 3; return out.set(lerp(O[a], O[a + 3], k), lerp(O[a + 1], O[a + 4], k), lerp(O[a + 2], O[a + 5], k)); };
  const handAt = (s, sh, az, el, x, out) => out.copy(sh).addScaledVector(wayOf(line, s.dir, az, el, _h), clamp(x, .12, .992) * reachOf(s.d));
  for (const tn of turns) { tn.d0 = wayOf(line, -1, tP.at.az(tn.from), tP.at.el(tn.from)); tn.d1 = wayOf(line, -1, tP.at.az(tn.to), tP.at.el(tn.to)); }
  /** The spear and the hands on it, for P's body at t. */
  const spearOf = (s, t) => {
    const d = s.d, reach = reachOf(d) * .985, dirV = s.way ??= V(), M = s.M ??= V();
    wayOf(line, -1, s.az, s.el, dirV);
    for (const tn of turns) if (t > tn.from && t < tn.to) turnedWay(tn, t, dirV);
    fromShoulders(s.F, s.mr, s.mu, s.mf, M);
    if (s.nudge) M.add(s.nudge); else if (roomP) M.add(sample(roomP, t, _nd));
    if (s.lean) dirV.multiplyScalar(AHEAD).add(s.lean).normalize(); else if (leanP) dirV.multiplyScalar(AHEAD).add(sample(leanP, t, _nd)).normalize();
    const frontIsL = sides.P.front === 'L', shF = frontIsL ? s.F.shL : s.F.shR, shB = frontIsL ? s.F.shR : s.F.shL;
    s.hF ??= V(); s.hB ??= V();
    let gap = s.gap;
    for (let i = 0; i < 14; i++) { // both hands must reach it: the shaft comes to the shoulders, and if that is not enough the hands close up
      let worst = 0;
      for (const [sh, sign, w] of [[shF, .5, s.wF], [shB, -.5, s.wB]]) {
        if (w < .5) continue;
        _c.copy(M).addScaledVector(dirV, sign * gap); const over = _c.distanceTo(sh) - reach; if (over <= 0) continue;
        worst = Math.max(worst, over); M.addScaledVector(_m.copy(sh).sub(_c).normalize(), over * .75);
      }
      if (worst < .002) break;
      if (i > 6) gap *= .93;
    }
    s.gapNow = gap;
    s.hF.copy(M).addScaledVector(dirV, gap / 2); s.hB.copy(M).addScaledVector(dirV, -gap / 2);
    if (held && t < grab) { s.way.copy(held.way); s.hF.copy(held.hF); s.hB.copy(held.hB); s.back = held.back; } // it still stands in its rack
    s.butt = (s.butt ??= V()).copy(s.hB).addScaledVector(dirV, -s.back); s.tip = (s.tip ??= V()).copy(s.butt).addScaledVector(dirV, SPEAR_LEN);
    // a hand off the shaft
    s.tF = (s.tF ??= V()).copy(s.hF); s.tB = (s.tB ??= V()).copy(s.hB);
    if (s.wF < 1) s.tF.lerp(handAt(s, shF, s.faz, s.fel, s.fx, _c), 1 - smooth(s.wF)); if (s.wB < 1) s.tB.lerp(handAt(s, shB, s.raz, s.rel, s.rx, _c), 1 - smooth(s.wB));
    // cut: each hand has its own half, on its own way
    s.wayL = wayOf(line, -1, s.s1a, s.s1e, s.wayL ?? V()); s.wayR = wayOf(line, -1, s.s2a, s.s2e, s.wayR ?? V());
    s.halved = !!cuts && t >= cuts[1]; s.handWay = s.halved ? { L: s.wayL, R: s.wayR } : { L: dirV, R: dirV };
    if (s.halved) { s.hands = { L: s.tF, R: s.tB, onL: true, onR: true }; return s; }
    s.hands = frontIsL ? { L: s.tF, R: s.tB, onL: s.wF > .9, onR: s.wB > .9 } : { L: s.tB, R: s.tF, onL: s.wB > .9, onR: s.wF > .9 };
    return s;
  };
  const swordOf = (s, t) => {
    s.blade = wayOf(line, 1, s.baz, s.bel, s.blade ?? V());
    const R = sides.W.hand === 'R'; s.hS = handAt(s, R ? s.F.shR : s.F.shL, s.saz, s.sel, s.sx, s.hS ?? V());
    if (s.nudge || roomW) { const sh = R ? s.F.shR : s.F.shL; s.hS.add(s.nudge ?? sample(roomW, t, _nd)).sub(sh); const max = reachOf(s.d) * .992; if (s.hS.length() > max) s.hS.setLength(max); s.hS.add(sh); } s.hFree = handAt(s, R ? s.F.shL : s.F.shR, s.faz, s.fel, s.fx, s.hFree ?? V());
    s.mid = (s.mid ??= V()).copy(s.hS).addScaledVector(s.blade, BLADE_MID); s.point = (s.point ??= V()).copy(s.hS).addScaledVector(s.blade, BLADE_LEN);
    s.hands = R ? { R: s.hS, L: s.hFree, onR: true, onL: false } : { L: s.hS, R: s.hFree, onL: true, onR: false };
    s.handWay = { R: s.blade, L: s.blade };
    return s;
  };

  // the shaft out of her own trunk and head, and off the floor
  const SP = [], endsOf = (s, a, b) => [a.copy(s.butt), b.copy(s.tip)], _a = V(), _b = V();
  const holdsBoth = s => !(grab !== null && s.t < grab) && !(cuts && s.t >= cuts[1] - .02) && !(s.wF < .5 && s.wB < .5);
  for (let i = 0; i < count; i++) { const s = body(tP, sides.P, timeAt(i), { F: {} }); s.t = timeAt(i); s.boxes = roomBoxes(s.d, s, _tv.set(line.x + Math.cos(line.turn) * -9 + s.x, s.F.neck.y + .2, line.z + Math.sin(line.turn) * 9 + s.z)); s.nudge = V(); s.lean = V(); SP.push(s); }
  roomP = relax(count, (i, at, v) => {
    const s = SP[i]; if (!holdsBoth(s)) return 0; s.nudge.copy(at); spearOf(s, s.t); endsOf(s, _a, _b); let most = 0;
    for (const b of s.boxes) most = Math.max(most, pushOut(_a, _b, b, SPEAR_R + .022, s.mf < -.05 ? _h.copy(s.F.fwd).negate() : s.F.fwd, v));
    const low = line.floor + .045 - Math.min(_a.y, _b.y); if (low > 0) { v.y += low; most = Math.max(most, low); } return most;
  });

  // the blocks: the blade's middle put on the shaft at the contact, by the hand and by where W stands
  const blocks = keysW.filter(([, k]) => k.block);
  for (let pass = 0; pass < (blocks.length ? 5 : 0); pass++) {
    for (const [t, k] of blocks) {
      const p = spearOf(body(tP, sides.P, t, wP), t), w = swordOf(body(tW, sides.W, t, wW), t), b = k.block;
      const on = b.stick ? p['way' + b.stick] : p.way, C = b.stick ? p.hands[b.stick].clone().addScaledVector(on, b.s ?? .5) : p.tip.clone().addScaledVector(p.way, -(b.u ?? .6));
      const sh = sides.W.hand === 'R' ? w.F.shR : w.F.shL;
      // the blade lies against the shaft on W's side of it, not inside it
      const n = w.blade.clone().cross(on).normalize(); if (n.dot(sh.clone().sub(C)) < 0) n.negate();
      const H = C.clone().addScaledVector(n, b.gap ?? .045).addScaledVector(w.blade, -(b.mid ?? BLADE_MID));
      if (!b.free) { // stand where the arm is that long
        const want = (b.reach ?? .93) * reachOf(w.d), ax = Math.cos(line.turn), az = -Math.sin(line.turn), rel = H.clone().sub(sh);
        const along = rel.x * ax + rel.z * az, off2 = rel.lengthSq() - along * along, need = Math.sqrt(Math.max(.01, want * want - off2));
        const shift = along - need; k.at = k.at ?? [w.a, w.c]; k.at[0] += shift * .9; k.shift = (k.shift ?? 0) + shift * .9;
        sh.x += ax * shift * .9; sh.z += az * shift * .9;
      }
      const ax = Math.cos(line.turn), az = -Math.sin(line.turn); // (his right: az across, -ax... the line's side)
      { const rel = H.clone().sub(sh), max = .975 * reachOf(w.d), along = rel.x * ax + rel.z * az, side = rel.x * -az + rel.z * ax, up2 = rel.y * rel.y;
        k.at = k.at ?? [w.a, w.c]; let da = 0, dc = 0; const room = Math.sqrt(Math.max(0, max * max - up2)), flat = Math.hypot(along, side);
        if (flat > room) { const cut = (flat - room) / Math.max(1e-6, flat); da = along * cut; dc = side * cut; }
        k.at[0] += da * .9; k.at[1] += dc * .9; k.shift = (k.shift ?? 0) + da * .9; k.across = (k.across ?? 0) + dc * .9; sh.x += (ax * da - az * dc) * .9; sh.z += (az * da + ax * dc) * .9; }
      const rel = H.sub(sh), len = rel.length(), near = k.arm0 ??= k.arm ?? [w.saz, w.sel];
      let azw = (Math.atan2(-rel.x, -rel.z) - headingOf(line, 1)) / D2R; while (azw - near[0] > 180) azw -= 360; while (azw - near[0] < -180) azw += 360;
      k.arm = [azw, Math.asin(clamp(rel.y / len, -1, 1)) / D2R, len / reachOf(w.d)];
    }
    tW = track(keysW, W.defaults);
  }
  for (const [t, k] of blocks) shifts.push({ t, shift: k.shift ?? 0, across: k.across ?? 0, a: k.at?.[0] });
  // the point past his body and not through it, where he has slipped it by less than it needs; his blade out of himself
  const SW = [], near = t => blocks.some(([b]) => Math.abs(b - t) < .025), foeLook = V();
  for (let i = 0; i < count; i++) { const s = body(tW, sides.W, timeAt(i), { F: {} }); s.t = timeAt(i); s.boxes = roomBoxes(s.d, s, foeLook.copy(SP[i].F.neck)); s.nudge = V(); SW.push(s); }
  if (roomP) for (let i = 0; i < count; i++) SP[i].nudge.set(roomP[i * 3], roomP[i * 3 + 1], roomP[i * 3 + 2]);
  leanP = relax(count, (i, at, v) => {
    const s = SP[i]; if (!holdsBoth(s) || near(s.t)) return 0; s.lean.copy(at); spearOf(s, s.t); endsOf(s, _a, _b); let most = 0; _c.copy(s.M);
    for (const b of SW[i].boxes) { const p = V(), d = pushOut(_c, _b, b, SPEAR_R + .02, _h.set(0, 0, 0), p); if (d > 0) { most = Math.max(most, d); v.addScaledVector(p, AHEAD / Math.max(.6, b.c.distanceTo(s.M))); } } return most;
  }, { hold: i => near(timeAt(i)) });
  roomW = relax(count, (i, at, v) => {
    const s = SW[i]; if (near(s.t)) return 0; s.nudge.copy(at); swordOf(s, s.t); _a.copy(s.hS).addScaledVector(s.blade, .13); _b.copy(s.point); let most = 0;
    for (const b of s.boxes) most = Math.max(most, pushOut(_a, _b, b, .035, s.F.fwd, v)); const low = line.floor + .04 - Math.min(_a.y, _b.y); if (low > 0) { v.y += low; most = Math.max(most, low); } return most;
  }, { hold: i => near(timeAt(i)) });

  // a weapon she has not taken yet stands where she takes it
  if (grab !== null) { const p = spearOf(body(tP, sides.P, grab, { F: {} }), grab); held = { way: p.way.clone(), hF: p.hF.clone(), hB: p.hB.clone(), back: p.back, butt: p.butt.clone() }; }

  const state = t => {
    const p = spearOf(body(tP, sides.P, t, wP), t), w = swordOf(body(tW, sides.W, t, wW), t);
    // his empty hand on her shaft; and, cut, the head of it in that hand
    const L = sides.W.hand === 'R' ? 'L' : 'R', sh = L === 'L' ? w.F.shL : w.F.shR, cut = cuts && t >= cuts[0];
    if (cut) { w.head = wayOf(line, 1, w.ha, w.he, w.head ?? V()); w.hands['on' + L] = true; w.handWay[L] = w.head; }
    else if (w.wG > 0) {
      const g = _c.copy(p.tip).addScaledVector(p.way, -HELD_AT), off = g.clone().sub(sh), far = off.length(), max = reachOf(w.d) * .995; if (far > max) g.copy(sh).addScaledVector(off, max / far);
      w.hFree.lerp(g, smooth(w.wG)); w.gripMiss = Math.max(0, far - max); if (w.wG > .8) { w.hands['on' + L] = true; w.handWay[L] = p.way; }
    }
    // where each part of the shaft is: { at: where the whole one's butt would be, way }
    const whole = { at: p.butt, way: p.way }, head = cut ? { at: w.hFree.clone().addScaledVector(w.head, -(SPEAR_LEN - HELD_AT)), way: w.head } : whole;
    const parts = p.halved ? { head, mid: { at: p.hands.L.clone().addScaledVector(p.wayL, -(PARTS[0] + .1)), way: p.wayL }, butt: { at: p.hands.R.clone().addScaledVector(p.wayR, -.1), way: p.wayR } } : { head, mid: whole, butt: whole };
    p.foe = w; w.foe = p; return { P: p, W: w, t, parts, cut, halved: p.halved };
  };
  return { from, to, line, state, shifts, tracks: () => ({ P: tP, W: tW }), sides, blocks: blocks.map(([t]) => t), contacts: blocks.map(([t, k]) => ({ t, u: k.block.u ?? null, stick: k.block.stick ?? null })), stands: held && { butt: held.butt, way: held.way } };
}
const _tq = new T.Quaternion(), _tv = V(), _tw = V();
/** A stretch in which the shaft turns `deg` about an axis (a twirl): the way it has at the start, turned, and brought onto the way it should end on. */
function turnedWay(tn, t, way) {
  const u = tn.ease ? tn.ease((t - tn.from) / (tn.to - tn.from)) : (t - tn.from) / (tn.to - tn.from), ang = tn.deg * D2R;
  _tv.copy(tn.d0).applyQuaternion(_tq.setFromAxisAngle(tn.axis, ang)); // where a plain turn would end
  const fix = _tq.setFromUnitVectors(_tv, tn.d1).clone(), part = new T.Quaternion().slerp(fix, smooth(u));
  way.copy(tn.d0).applyQuaternion(_tq.setFromAxisAngle(tn.axis, ang * u)).applyQuaternion(part).normalize();
}

// ------------------------------------------------------------------ the figure
const _inv = new T.Quaternion(), _root = V(), _tgt = V(), _pole = V(), _ik = {}, _bw = new T.Quaternion(), _bv = V(), _mat = new T.Matrix4();
/** The boot boxes at the ends of a figure's shins, and where they rest. */
function bootsOf(fig) {
  if (fig.userData.opusBoots) return fig.userData.opusBoots;
  const out = {}, lo = fig.legLen * (1 - fig.legJoint), size = fig.spec.leg.foot?.size;
  if (size) for (const k of ['L', 'R']) { const m = fig['shin' + k].children.find(c => c.isMesh && !c.isSkinnedMesh && Math.abs(c.position.y + lo) < .12); if (m) out[k] = { mesh: m, pos: m.position.clone() }; }
  return (fig.userData.opusBoots = out);
}
/**
 * Pose a figure from one fighter's state. head: a world point to look at. Returns the figure. The arms bend at the elbow
 * down and out; a raised arm carries its shoulder up with it (up to `lift`, m).
 */
export function poseBody(fig, st, { look = null, lift = .16 } = {}) {
  const d = st.d, s = d.s, F = st.F;
  poseFigure(fig, { keepIn: true, armL: [0, 0], armR: [0, 0], elbowL: 0, elbowR: 0, legL: 0, legR: 0, kneeL: 0, kneeR: 0, breathe: st.breathe ?? 0, ...(st.pose ?? {}) });
  fig.quaternion.copy(F.qPelvis); fig.position.set(0, -fig.legLen * s, 0).applyQuaternion(F.qPelvis).add(F.pelvis);
  fig.torso.quaternion.copy(F.qTorso); fig.chest.quaternion.copy(F.qChest);
  // the legs, in the hips' frame
  _inv.copy(F.qPelvis).invert(); const boots = bootsOf(fig), hw = d.legBox[0] / 2;
  for (const [k, sg, f] of [['L', -1, st.fL], ['R', 1, st.fR]]) {
    _root.set(sg * d.hipX, 0, 0); let raise = 0; const air = 1 - f.flat;
    _pole.set(-Math.sin(f.yaw), 0, -Math.cos(f.yaw)).multiplyScalar(.75); _bv.set(sg * .22, 0, -.45).applyQuaternion(F.qPelvis); _pole.add(_bv).applyQuaternion(_inv).normalize();
    for (let i = 0; i < 3; i++) {
      _tgt.copy(f.p); _tgt.y += raise; _tgt.sub(F.pelvis).applyQuaternion(_inv);
      const far = _tgt.distanceTo(_root), L = d.leg * .999; if (far > L) _tgt.sub(_root).multiplyScalar(L / far).add(_root);
      solveTwoBone(_root, _tgt, d.up, d.lo, _pole, false, _ik);
      // the shin's own lowest corner stays on the ground: the ankle is lifted by what the tilt lowers it
      _bw.copy(F.qPelvis).multiply(_ik.quaternion).multiply(_q1.setFromAxisAngle(X, _ik.flex));
      const up = _bv.set(0, 1, 0).applyQuaternion(_bw).y, dip = hw * Math.sqrt(Math.max(0, 1 - up * up)) * 1.2;
      if (air > .5 || i === 2) break; raise = Math.max(0, dip - .025);
    }
    fig['leg' + k].quaternion.copy(_ik.quaternion); fig['shin' + k].quaternion.setFromAxisAngle(X, _ik.flex);
    const b = boots[k]; if (b) {
      // level under the shin's end, its toe its own way; a foot in the air stays square on its shin
      const lvl = _q2.setFromAxisAngle(Y, f.yaw), own = _q3.copy(_bw).invert();
      b.mesh.quaternion.copy(own).multiply(lvl); b.mesh.quaternion.slerp(_q1.identity(), air);
      const lo = -fig.legLen * (1 - fig.legJoint), drop = raise / s * (1 - air);
      _bv.copy(b.pos); _bv.y -= lo; _bv.applyQuaternion(b.mesh.quaternion); const dn = V(0, -drop, 0).applyQuaternion(own);
      b.mesh.position.set(0, lo, 0).add(_bv).add(dn);
    }
  }
  // the head
  fig.head.rotation.set(...headTurn(d, st, look), 'YXZ');
  // the arms, in the chest's frame
  _inv.copy(F.Q).invert();
  for (const [k, sg] of [['L', -1], ['R', 1]]) {
    const H = st.hands[k], sh = sg < 0 ? F.shL : F.shR, arm = fig['arm' + k], fore = fig['fore' + k];
    _tgt.copy(H).sub(F.waist).applyQuaternion(_inv); _root.set(sg * d.shX, d.shY, 0);
    const rise = clamp((_tgt.y - _root.y) / reachOf(d)), far = clamp((H.distanceTo(sh) / reachOf(d) - .8) / .2);
    const up = lift * smooth(rise * 1.15); _root.y += up; _root.z -= .05 * far; // the shoulder goes with a hand that is high or far
    arm.position.set(_root.x / s, _root.y / s, _root.z / s);
    const cross = clamp(-sg * _tgt.x / .4); // a hand across the body: the elbow stays out in front
    const lying = clamp(1 - Math.abs(V(0, 1, 0).applyQuaternion(F.Q).y) / .35); // on his back or face down: the elbow out to the side, not into what he lies on
    _pole.set(sg * (.55 + .3 * rise + lying), -1 + 1.1 * rise, lerp(.55 - .9 * cross, -1.3, lying)).normalize();
    solveTwoBone(_root, _tgt, d.a1, d.a2, _pole, true, _ik);
    arm.quaternion.copy(_ik.quaternion); fore.quaternion.setFromAxisAngle(X, _ik.flex);
    // the fist closes round what it holds: turned the least that lays its handle hole along the shaft
    const on = k === 'L' ? st.hands.onL : st.hands.onR, way = on ? st.handWay[k] : null;
    _bw.copy(F.Q).multiply(arm.quaternion).multiply(fore.quaternion); // the forearm in the world
    const hand = fig['hand' + k], fist = fig['fist' + k];
    if (way) {
      const v = _bv.copy(way).applyQuaternion(_q1.copy(_bw).invert());
      hand.quaternion.setFromUnitVectors(Y, v); fist?.quaternion.copy(fistFor(v, _q2));
    } else { hand.quaternion.identity(); fist?.quaternion.identity(); }
  }
  fig.updateMatrixWorld(true);
  capsOn(fig);
  return fig;
}
/** The root of a raised or reaching arm carried on back into the trunk (ironFigure.js shoulderCaps, for an arm whose pivot is moved here). */
function capsOn(fig) {
  const caps = fig.userData.caps; if (!caps) return; const w = fig.spec.arm.size[0], d = fig.spec.arm.size[2];
  for (const [k, sx] of [['L', -1], ['R', 1]]) {
    const c = caps[k]; if (!c) continue; const arm = fig['arm' + k], u = _bv.set(0, -1, 0).applyQuaternion(arm.quaternion);
    const h = smooth(clamp((sx * u.x - .2) / .45)) * w / 2 + Math.max(0, arm.position.y - fig.shoulderY) * Math.max(0, u.y) + smooth(clamp((Math.abs(u.z) - .3) / .5)) * d * .3;
    c.len = h; c.mesh.visible = h > .002; if (!c.mesh.visible) continue;
    c.mesh.scale.y = h; if (c.map) { c.map.repeat.y = -h / fig.armLen; c.map.offset.y = 1 - c.skip; } c.mesh.updateMatrixWorld(true);
  }
}
const _fa = V();
/** The least turn that lays one of a fist's own axes along a line through it. */
function fistFor(v, out) {
  let best = -1, ax = X; for (const a of [X, Y, Z]) { const c = Math.abs(v.dot(a)); if (c > best) { best = c; ax = a; } }
  return out.setFromUnitVectors(_fa.copy(ax).multiplyScalar(v.dot(ax) < 0 ? -1 : 1), v);
}
/** Put a weapon (its +Y along it, its origin at the point the hand holds) into the world under any parent. */
export function layAlong(obj, at, way, { roll = 0, scale = 1 } = {}) {
  const q = new T.Quaternion().setFromUnitVectors(Y, way); if (roll) q.multiply(_q1.setFromAxisAngle(Y, roll));
  _mat.compose(at, q, V(scale, scale, scale)); obj.parent?.updateWorldMatrix(true, false);
  if (obj.parent) _mat.premultiply(new T.Matrix4().copy(obj.parent.matrixWorld).invert());
  _mat.decompose(obj.position, obj.quaternion, obj.scale); obj.updateMatrixWorld(true); return obj;
}

// ------------------------------------------------------------------ measures
const seg = (p, a, b) => { const ab = b.clone().sub(a), k = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); return a.clone().addScaledVector(ab, k); };
/** The boxes of a posed body, each { name, inv (world -> box), half }, from its state alone (the arms and legs from the solved pose are the figure's: bodyBoxes(fig)). */
export function bodyBoxes(fig) {
  const S = fig.spec, s = fig.baseScale, out = [], add = (name, obj, c, size) => out.push({ name, m: obj.matrixWorld.clone().multiply(_mat.makeTranslation(...c)).clone(), half: size.map(v => v / 2) });
  const To = S.torso.size, wy = To[1] * (S.torso.waist ?? .35), A = S.arm.size, L = S.leg.size;
  add('hips', fig.torso, [0, wy / 2, 0], [To[0], wy, To[2]]); add('chest', fig.chest, [0, (To[1] - wy) / 2, 0], [To[0], To[1] - wy, To[2]]);
  add('head', fig.head, [0, S.head.size[1] / 2, 0], S.head.size);
  for (const k of ['L', 'R']) {
    add('upper' + k, fig['arm' + k], [0, -A[1] / 4, 0], [A[0], A[1] / 2, A[2]]); add('fore' + k, fig['fore' + k], [0, -A[1] / 4, 0], [A[0], A[1] / 2, A[2]]);
    add('thigh' + k, fig['leg' + k], [0, -L[1] / 4, 0], [L[0], L[1] / 2, L[2]]); add('shin' + k, fig['shin' + k], [0, -L[1] / 4, 0], [L[0], L[1] / 2, L[2]]);
  }
  for (const b of out) b.inv = b.m.clone().invert(); return out;
}
/** How much of the segment a-b is inside a box (m), and where it goes in. */
export function through(box, a, b, grow = 0) {
  const p = a.clone().applyMatrix4(box.inv), q = b.clone().applyMatrix4(box.inv), dv = q.clone().sub(p); let t0 = 0, t1 = 1;
  for (const [i, ax] of ['x', 'y', 'z'].entries()) {
    const h = box.half[i] + grow; if (Math.abs(dv[ax]) < 1e-9) { if (Math.abs(p[ax]) > h) return 0; continue; }
    let u = (-h - p[ax]) / dv[ax], v = (h - p[ax]) / dv[ax]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) return 0;
  }
  return (t1 - t0) * a.distanceTo(b);
}
/** Numbers of one moment: the trunk's turn from facing the other one (deg, hips + chest), the fold (deg off upright), a block's place. */
export function readState(st) {
  const { P, W } = st, up = F => Math.acos(clamp(V(0, 1, 0).applyQuaternion(F.Q).y, -1, 1)) / D2R;
  const dirOf = (s) => { const v = V(0, 0, -1).applyQuaternion(s.F.Q); return v; };
  const all = st.parts ? [[st.parts.head, PARTS[1], SPEAR_LEN], [st.parts.mid, PARTS[0], PARTS[1]], [st.parts.butt, 0, PARTS[0]]].map(([p, a, b]) => seg(W.mid, p.at.clone().addScaledVector(p.way, a), p.at.clone().addScaledVector(p.way, b))) : [seg(W.mid, P.butt, P.tip)];
  const onShaft = all.reduce((a, b) => (a.distanceTo(W.mid) <= b.distanceTo(W.mid) ? a : b)), sh = W.hands.onR ? W.F.shR : W.F.shL;
  return { turnP: P.yaw + P.tw, turnW: W.yaw + W.tw, foldP: up(P.F), foldW: up(W.F), wayP: dirOf(P), apart: Math.hypot(P.x - W.x, P.z - W.z), bladeGap: onShaft.distanceTo(W.mid),
    arm: W.hS.distanceTo(sh) / reachOf(W.d), blockFromBody: Math.hypot(onShaft.x - W.F.mid.x, onShaft.z - W.F.mid.z), blockFromSpear: Math.hypot(onShaft.x - P.F.mid.x, onShaft.z - P.F.mid.z), tip: P.tip.clone(), wide: P.fL.p.distanceTo(P.fR.p), wideW: W.fL.p.distanceTo(W.fR.p) };
}
