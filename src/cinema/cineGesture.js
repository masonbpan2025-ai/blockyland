// Arm gestures for a film figure (film/guides/BODY_ACTING.md, "Arm gestures"; body-acting round 09; the user,
// 2026-12-08: "current arm movement in the movie are often weird and stiff ... Make sure the arm movements used proper
// rig and the movements are natural"). Everyday arm moves written as the PATH OF THE HAND, solved onto the rig's own
// arm IK (ironFigure.js poseFigure: ikL/ikR, poleL/poleR, wristL/wristR): a wave, a point, a reach, a cup lifted to
// the mouth, a thing handed over, a throw, a catch, a punch, a hand laid on someone's shoulder, hands pressed in
// prayer, hands over the head in fear, a hand shading the eyes, a mouth wiped, a fist raised.
//
// Why a path and not angles. An arm written as shoulder and elbow angles and blended from one pose to the next moves
// its hand wherever the angles happen to take it: through the chest, short of the cup, on a hook instead of a line,
// and the elbow keeps one plane for the whole move. Here each key says WHERE THE HAND IS (on a spot of the body, at a
// point of the world, on another figure, or by the shoulder in shares of the arm's length), WHICH WAY THE ELBOW
// POINTS and HOW THE HAND IS TURNED; between keys the hand travels a line with a small bow, an arc about the shoulder
// or a curve through a named point, on an ease; the elbow's pole and the wrist turn as rotations (never as three
// angles mixed one by one); the rig's two-bone IK finds the shoulder and the elbow. A contact is therefore exact on
// every frame of a hold (a hand stays on a shoulder that breathes), the hand never cuts through its own trunk or head
// (it is pushed round them), and the trunk, the shoulder and the head take their share of every gesture on their own
// keys, a few frames before the hand.
//
//   const P = G.perform(fig);                         // one figure's arms
//   const m = P.add(2.0, G.wave(fig, { side: 'R', to: friend }));   // at 2.0 s; m: the gesture's marks, in seconds
//   // every frame:
//   const r = A.resolve(fig, mark, body(t));          // the body's own pose (a stance, an idle: cineActing.js)
//   director.act(fig, r, t, P.pose(t, r, r.q));       // + the arms and the body's share of every gesture
//
// The mark needs its ground height (mark.y, or q.y): the hand is solved in the world.
import * as T from 'three';
import { solveTwoBone } from './cineRig.js';
import { shoulderCaps } from './ironFigure.js';

export const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/** How a hand gets to a key: its share of the way (0..1) for the share of the time. */
export const EASES = Object.freeze({
  linear: k => k,
  inout: k => k * k * k * (10 - 15 * k + 6 * k * k), // a reach: slow out of the rest, fastest in the middle, slow onto the thing
  soft: k => .5 - .5 * Math.cos(Math.PI * k),         // a swing of a wave
  in: k => k * k,                                     // something let fall, a throw that is still speeding up at its end
  out: k => 1 - (1 - k) * (1 - k),                    // arriving
  land: k => 1 - (1 - k) ** 3,                        // arriving softly: a hand laid on a shoulder, a cup set down
  snap: k => k ** 2.5,                                // a punch: most of the way in the last frame
});
const easeOf = key => (typeof key.ease === 'function' ? key.ease : EASES[key.ease ?? 'inout']) ?? EASES.inout;

// ------------------------------------------------------------------ the figure's measures
/** The arm of a rigged figure: its two bones (rig units), their sum, the figure's scale, half a fist (rig units). */
export function armDims(fig) {
  const L1 = fig.armLen * fig.armJoint, L2 = fig.armGripDist, s = fig.baseScale ?? 1;
  const g = (fig.fistR ?? fig.fistL)?.geometry?.parameters, fist = g ? Math.max(g.width, g.depth) / 2 : .11;
  return { L1, L2, R: L1 + L2, s, fist };
}

// Spots on a body a hand goes to. [part, [x, y, z], [the way out of the body]]: for the head x is a share of half its
// width toward `side`, y a share of its height from the neck, z a share of half its depth forward; for the chest the
// same with y a share of the height from the waist to the top of the shoulders; for the hips y is metres.
const SPOTS = {
  mouth: ['head', [0, .2, 1], [0, 0, 1]], chin: ['head', [0, .05, 1], [0, 0, 1]], nose: ['head', [0, .42, 1], [0, 0, 1]],
  brow: ['head', [0, .72, 1], [0, 0, 1]], forehead: ['head', [0, .88, 1], [0, 0, 1]], crown: ['head', [0, 1, 0], [0, 1, 0]],
  top: ['head', [.55, 1, .1], [0, 1, 0]], temple: ['head', [1, .7, .2], [1, 0, 0]], ear: ['head', [1, .45, 0], [1, 0, 0]],
  cheek: ['head', [1, .28, .35], [1, 0, 0]], nape: ['head', [0, .25, -1], [0, 0, -1]],
  sternum: ['chest', [0, .62, 1], [0, 0, 1]], heart: ['chest', [-.45, .66, 1], [0, 0, 1], true], belly: ['chest', [0, .1, 1], [0, 0, 1]],
  shoulder: ['chest', [1.72, 1, 0], [0, 1, 0]], back: ['chest', [0, .55, -1], [0, 0, -1]],
  hip: ['hips', [1.04, .1, 0], [1, 0, 0]], belt: ['hips', [0, .06, 1], [0, 0, 1]],
};
export const SPOT_NAMES = Object.freeze(Object.keys(SPOTS));
const _sq = new T.Quaternion(), _sn = V(), _so = V();
/**
 * Where the middle of a fist is when it touches a spot of a posed figure, in the world.
 * spot(fig, 'mouth' | 'chin' | 'nose' | 'brow' | 'forehead' | 'crown' | 'top' | 'temple' | 'ear' | 'cheek' | 'nape' |
 *   'sternum' | 'heart' | 'belly' | 'shoulder' | 'back' | 'hip' | 'belt',
 *   { side: 'R' | 'L' (which shoulder, temple, hip...; for a spot on the middle line, the side `off` counts "out" to),
 *     by: the figure whose hand it is (its fist's size: half a fist is kept between the spot and the hand's middle),
 *     gap: metres more (a helmet, a pauldron, hair), off: [out, up, forward] metres more in the part's own frame })
 * The figure must be posed (and its matrices current) for the frame.
 */
export function spot(fig, name, { side = 'R', by = fig, gap = 0, off = null } = {}, out = V()) {
  const def = SPOTS[name]; if (!def) throw new Error(`cineGesture: no spot "${name}" (${SPOT_NAMES.join(', ')})`);
  const [partName, p, n, fixed] = def, sx = side === 'L' ? -1 : 1, kx = fixed ? 1 : sx;
  const sp = fig.spec, Hd = sp.head.size, To = sp.torso.size, top = To[1] * (1 - (sp.torso.waist ?? .35));
  const part = fig[partName];
  if (partName === 'head') out.set(kx * p[0] * Hd[0] / 2, p[1] * Hd[1], -p[2] * Hd[2] / 2);
  else if (partName === 'chest') out.set(kx * p[0] * To[0] / 2, p[1] * top, -p[2] * To[2] / 2);
  else out.set(kx * p[0] * To[0] / 2, p[1], -p[2] * To[2] / 2);
  part.updateWorldMatrix(true, false); part.localToWorld(out); part.getWorldQuaternion(_sq);
  const d = armDims(by);
  out.addScaledVector(_sn.set(kx * n[0], n[1], -n[2]).applyQuaternion(_sq), d.fist * d.s + gap);
  if (off) out.add(_so.set(sx * off[0], off[1], -off[2]).applyQuaternion(_sq));
  return out;
}

// ------------------------------------------------------------------ keys
const worldOf = (x, out, c = null) => {
  if (typeof x === 'function') return worldOf(x(c), out, c);
  if (x?.isObject3D) return x.getWorldPosition(out);
  if (Array.isArray(x)) return out.set(x[0], x[1], x[2]);
  return out.copy(x);
};
// named ways an elbow points, [out, up, forward] in the chest's frame
const POLES = { down: [.25, -1, -.25], out: [1, -.3, -.1], back: [.3, -.35, -1], up: [.7, .75, -.1], fwd: [.35, -.4, 1], in: [-.5, -.8, .3] };
// named ways for a palm or the fingers, [out, up, forward] in the figure's own frame
const WAYS = { up: [0, 1, 0], down: [0, -1, 0], fwd: [0, 0, 1], back: [0, 0, -1], out: [1, 0, 0], in: [-1, 0, 0] };

/**
 * One key of a hand's track: { f (frame), where, how }.
 * where (one of):
 *   rest: true                    where the body's own pose has the hand (the arm keys of the pose under the gesture)
 *   arm: [out, up, forward]       from the shoulder, in shares of the arm's full length, in the CHEST's frame (it leans
 *                                 and turns with the trunk): [0, -1, 0] hangs, [0, 0, 1] is straight ahead
 *   body: [out, up, forward]      the same in the figure's own upright frame (the trunk's lean does not tip it)
 *   toward: point, extend: .97    on the line from the shoulder to a point of the world, at that share of the arm
 *   aim: point, extend: .72      a bent arm that points: the FOREARM on the line to the point, the upper arm between
 *                                hanging (.45) and that line (1)
 *   world: point | Object3D | fn  a point of the world (+ off: [x, y, z] metres, world; offBody: [out, up, forward]
 *                                 metres in the figure's own frame)
 *   spot: 'mouth', of: figure, side, gap, off     a spot on this body or another's (see spot())
 * how it gets there (the path FROM the key before): ease ('inout' | 'soft' | 'in' | 'out' | 'land' | 'snap' | fn),
 *   path: 'line' (default; bow: share of the way it rises in the middle, default .06) | 'arc' (about the shoulder;
 *   tuck: share the arm folds in the middle), via: [out, up, forward] (arm shares, chest frame: a point the hand passes
 *   through half-way)
 * elbow: 'down' | 'out' | 'back' | 'up' | 'fwd' | 'in' | [out, up, forward] (chest frame); default: by where the hand is
 * hand: [rx, ry, rz] (the wrist's own angles) | { palm, fingers } (ways: 'up' | 'down' | 'fwd' | 'back' | 'in' | 'out',
 *   [out, up, forward] in the figure's frame, a Vector3 of the world, or { to: point }) | { square: quaternion | fn }
 *   (a held thing's frame: the fist is squared to it) | nothing: in the forearm's line
 * drag: 1 (how much the hand trails the wrist while it travels), live: metres the hand drifts in a hold (default a
 *   few millimetres off a contact, none on one), shake: metres of tremble, through: true (not pushed out of the body)
 */
const normKey = k => ({ ...k });
const isRest = k => !!k.rest;

function segment(track, f) {
  const n = track.length; if (!n) return null;
  if (f <= track[0].f) return isRest(track[0]) ? null : { A: track[0], B: track[0], u: 1 };
  if (f >= track[n - 1].f) return isRest(track[n - 1]) ? null : { A: track[n - 1], B: track[n - 1], u: 1 };
  let i = 0; while (i < n - 2 && track[i + 1].f <= f) i++;
  const A = track[i], B = track[i + 1];
  if (isRest(A) && isRest(B)) return null;
  return { A, B, u: clamp((f - A.f) / Math.max(1e-6, B.f - A.f)) };
}

const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _w = V(), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion();
/** A key's hand point in the chest's frame (rig units). */
// a bent arm that points: the FOREARM lies on the line to the thing (a hand on that line with the elbow off it points
// somewhere else). The upper arm is between hanging and the line, by `extend` (.45 hanging, 1 on the line).
const _ae = V(), _af = V();
function aimElbow(key, c, out) {
  const w = clamp(((key.extend ?? .72) - .45) / .55);
  worldOf(key.aim, out, c).applyMatrix4(c.chestInv).sub(c.S).normalize().multiplyScalar(w).add(_af.set(.2 * c.sx, -1, -.25).multiplyScalar(1 - w));
  return out.setLength(c.L1).add(c.S);
}
function pointOf(key, c, out) {
  if (key.rest) return out.copy(c.rest);
  if (key.arm) return out.set(key.arm[0] * c.sx, key.arm[1], -key.arm[2]).multiplyScalar(c.R).add(c.S);
  if (key.body) return out.set(key.body[0] * c.sx, key.body[1], -key.body[2]).applyQuaternion(c.figQ).applyQuaternion(c.chestQi).multiplyScalar(c.R).add(c.S);
  if (key.toward) { worldOf(key.toward, out, c).applyMatrix4(c.chestInv).sub(c.S); return out.setLength((key.extend ?? .97) * c.R).add(c.S); }
  if (key.aim) { const e = aimElbow(key, c, _ae); return worldOf(key.aim, out, c).applyMatrix4(c.chestInv).sub(e).setLength(c.L2).add(e); }
  if (key.world) {
    worldOf(key.world, out, c); if (key.off) out.add(_w.set(key.off[0], key.off[1], key.off[2]).multiplyScalar(c.s));
    if (key.offBody) out.add(_w.set(key.offBody[0] * c.sx, key.offBody[1], -key.offBody[2]).multiplyScalar(c.s).applyQuaternion(c.figQ));
    return out.applyMatrix4(c.chestInv);
  }
  if (key.spot) {
    const off = key.off ? [key.off[0] * c.s, key.off[1] * c.s, key.off[2] * c.s] : null;
    return spot(key.of ?? c.fig, key.spot, { side: key.side ?? c.side, by: c.fig, gap: (key.gap ?? 0) * c.s, off }, out).applyMatrix4(c.chestInv);
  }
  throw new Error('cineGesture: a key needs rest, arm, body, toward, aim, world or spot');
}
const contact = k => !!(k.world || k.spot);

// the hand kept out of its own trunk and head: a point inside a box (grown by half a fist) leaves by the nearest face
function pushOut(p, min, max, k) {
  const dx = Math.min(p.x - min.x, max.x - p.x), dy = Math.min(p.y - min.y, max.y - p.y), dz = Math.min(p.z - min.z, max.z - p.z);
  if (dx <= .002 || dy <= .002 || dz <= .002) return;
  if (dz <= dx && dz <= dy) p.z = lerp(p.z, p.z - min.z < max.z - p.z ? min.z : max.z, k);
  else if (dx <= dy) p.x = lerp(p.x, p.x - min.x < max.x - p.x ? min.x : max.x, k);
  else p.y = lerp(p.y, p.y - min.y < max.y - p.y ? min.y : max.y, k);
}
const _min = V(), _max = V(), _hp = V(), _hm = new T.Matrix4();
function keepOut(p, c, k) {
  if (k <= 0) return;
  const r = c.fist, To = c.fig.spec.torso.size, Hd = c.fig.spec.head.size, top = To[1] * (1 - (c.fig.spec.torso.waist ?? .35));
  pushOut(p, _min.set(-To[0] / 2 - r, top - To[1] - .3, -To[2] / 2 - r), _max.set(To[0] / 2 + r, top + r * .6, To[2] / 2 + r), k);
  const head = c.fig.head; _hp.copy(p).applyMatrix4(_hm.copy(head.matrix).invert());
  const before = _a.copy(_hp);
  pushOut(_hp, _min.set(-Hd[0] / 2 - r, -.02, -Hd[2] / 2 - r), _max.set(Hd[0] / 2 + r, Hd[1] + r, Hd[2] / 2 + r), k);
  if (!before.equals(_hp)) p.copy(_hp).applyMatrix4(head.matrix);
}

const wob = (f, i) => Math.sin(f / (17 + 5 * i) + 1.3 * i) * .6 + Math.sin(f / (9 + 3 * i) + 2.1 * i) * .4;
const jit = (f, i) => Math.sin(f * 1.55 + 1.7 * i) * .6 + Math.sin(f * 2.45 + .9 * i) * .4;
/** The hand's point at frame f, chest frame. `info` (optional) is told how far short of a contact the arm is. */
function posAt(track, f, c, out, info = null) {
  const s = segment(track, f); if (!s) return out.copy(c.rest);
  const { A, B, u } = s, k = easeOf(B)(u);
  pointOf(A, c, _a);
  if (A === B) out.copy(_a);
  else {
    pointOf(B, c, _b);
    if (B.via) { // a curve through one point, half-way
      _c.set(B.via[0] * c.sx, B.via[1], -B.via[2]).multiplyScalar(c.R).add(c.S).multiplyScalar(2).addScaledVector(_a, -.5).addScaledVector(_b, -.5);
      out.copy(_a).multiplyScalar((1 - k) * (1 - k)).addScaledVector(_c, 2 * k * (1 - k)).addScaledVector(_b, k * k);
    } else if (B.path === 'arc') { // about the shoulder: the way turns, the length follows
      _c.copy(_a).sub(c.S); _d.copy(_b).sub(c.S); const la = _c.length(), lb = _d.length();
      if (la < 1e-5 || lb < 1e-5 || _c.dot(_d) / (la * lb) < -.98) out.copy(_a).lerp(_b, k);
      else {
        _q1.setFromUnitVectors(_e.copy(_c).divideScalar(la), _w.copy(_d).divideScalar(lb)); _q2.identity().slerp(_q1, k);
        out.copy(_c).divideScalar(la).applyQuaternion(_q2).multiplyScalar(lerp(la, lb, k) * (1 - (B.tuck ?? 0) * Math.sin(Math.PI * k))).add(c.S);
      }
    } else { // a line that rises a little in its middle
      out.copy(_a).lerp(_b, k);
      const bow = B.bow ?? .06;
      if (bow) { const len = _a.distanceTo(_b), h = Math.sin(Math.PI * k) * len; if (Array.isArray(bow)) out.add(_w.set(bow[0] * c.sx, bow[1], -bow[2]).multiplyScalar(h)); else out.y += bow * h; }
    }
  }
  const live = lerp(A.live ?? (contact(A) || A.rest ? 0 : .004), B.live ?? (contact(B) || B.rest ? 0 : .004), k), shake = lerp(A.shake ?? 0, B.shake ?? 0, k);
  if (live) out.add(_w.set(wob(f, 1 + c.sx), wob(f, 3 + c.sx), wob(f, 5 + c.sx) * .5).multiplyScalar(live / c.s));
  if (shake) out.add(_w.set(jit(f, 1 + c.sx), jit(f, 3 + c.sx), jit(f, 5 + c.sx)).multiplyScalar(shake / c.s));
  keepOut(out, c, lerp(A.rest || A.through ? 0 : 1, B.rest || B.through ? 0 : 1, k));
  // the arm's reach: never past straight, never folded past what an elbow folds
  _w.copy(out).sub(c.S); const len = _w.length(), max = c.R * (B.max ?? .997), min = c.R * .3;
  if (info) info.short = contact(B) && (u >= 1 || contact(A)) ? Math.max(0, len - c.R) * c.s : 0;
  if (len > max) out.copy(c.S).addScaledVector(_w, max / len); else if (len < min && len > 1e-6) out.copy(c.S).addScaledVector(_w, min / len);
  return out;
}

const poleVec = (v, c, out) => out.set(v[0] * c.sx, v[1], -v[2]).normalize();
/** The way a key's elbow points, chest frame. Left to itself an elbow hangs down, a little out and back, and goes out to the side as the hand rises past the shoulder. */
function poleOf(key, c, hand, out) {
  if (key.rest) return out.copy(c.restPole);
  const e = key.elbow;
  if (key.aim && !e) return aimElbow(key, c, out).sub(c.S).normalize();
  if (Array.isArray(e)) return poleVec(e, c, out);
  if (e) { if (!POLES[e]) throw new Error(`cineGesture: no elbow way "${e}"`); return poleVec(POLES[e], c, out); }
  const h = clamp(((hand.y - c.S.y) / c.R + .15) / .7), k = h * h * (3 - 2 * h);
  return out.set(lerp(.3, 1, k) * c.sx, lerp(-1, -.3, k), lerp(.3, .2, k)).normalize();
}
function poleAt(track, f, c, out) {
  const s = segment(track, f); if (!s) return out.copy(c.restPole);
  const { A, B, u } = s, k = easeOf(B)(u);
  poleOf(A, c, pointOf(A, c, _a), out); if (A === B) return out;
  poleOf(B, c, pointOf(B, c, _b), _c);
  _q1.setFromUnitVectors(out, _c); _q2.identity().slerp(_q1, k);
  return out.applyQuaternion(_q2).normalize();
}

// the 24 turns of a cube: a block fist squared to a thing looks the same in every one, so the nearest is taken
const CUBE = (() => {
  const out = [], ax = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)], m = new T.Matrix4();
  for (const x of ax) for (const y of ax) if (Math.abs(x.dot(y)) < .5) out.push(new T.Quaternion().setFromRotationMatrix(m.makeBasis(x, y, V().crossVectors(x, y))));
  return out;
})();
const wayOf = (d, c, from, out) => {
  if (d?.isVector3) return out.copy(d).normalize();
  if (d?.to) return worldOf(d.to, out).sub(from).normalize();
  const v = typeof d === 'string' ? WAYS[d] : d; if (!v) throw new Error(`cineGesture: no way "${d}"`);
  return out.set(v[0] * c.sx, v[1], -v[2]).applyQuaternion(c.figQ).normalize();
};
const _yAxis = V(0, 1, 0), _tw = new T.Quaternion(), _sw = new T.Quaternion(), _m4 = new T.Matrix4(), _eul = new T.Euler();
/** A wrist kept inside what a wrist does: its turn about the forearm (which a forearm gives freely) to 100 degrees, its bend to 58. */
function limitWrist(q) {
  _tw.set(0, q.y, 0, q.w); if (_tw.lengthSq() < 1e-10) _tw.identity(); else _tw.normalize();
  _sw.copy(q).multiply(_q3.copy(_tw).invert());
  const ta = 2 * Math.atan2(_tw.y, _tw.w), tl = clamp(Math.atan2(Math.sin(ta), Math.cos(ta)), -1.75, 1.75); _tw.setFromAxisAngle(_yAxis, tl);
  if (_sw.w < 0) _sw.set(-_sw.x, -_sw.y, -_sw.z, -_sw.w);
  const sa = 2 * Math.acos(clamp(_sw.w, -1, 1)); if (sa > 1.01) _sw.slerp(_q3.identity(), 1 - 1.01 / sa);
  return q.copy(_sw).multiply(_tw);
}
/** A key's hand, as the grip's own turn on the forearm (foreQ: the forearm in the world; hand: the hand's point in the world). */
function wristOf(key, c, foreQ, handW, out) {
  if (key.rest) return out.copy(c.restWrist);
  const h = key.hand; if (!h) return out.identity();
  if (Array.isArray(h)) return out.setFromEuler(_eul.set(h[0] ?? 0, h[1] ?? 0, h[2] ?? 0, 'XYZ'));
  const inv = _q3.copy(foreQ).invert();
  if (h.square) { // the nearest of a cube's turns onto a thing's frame
    const want = typeof h.square === 'function' ? h.square(c) : h.square; let best = -1;
    for (const v of CUBE) { _q1.copy(inv).multiply(want).multiply(v); const w = Math.abs(_q1.w); if (w > best) { best = w; out.copy(_q1); } }
    return out;
  }
  // an open hand: its fingers run on from the forearm (the grip's -Y), its palm looks inward (toward the body's middle line when the arm hangs)
  const F = h.fingers ? wayOf(h.fingers, c, handW, _d) : null, Pm = h.palm ? wayOf(h.palm, c, handW, _e) : null;
  if (F && Pm) {
    const y = _a.copy(F).negate(), x = _b.copy(Pm).multiplyScalar(-c.sx); x.addScaledVector(y, -x.dot(y));
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0).applyQuaternion(foreQ).addScaledVector(y, -y.dot(_c.set(1, 0, 0).applyQuaternion(foreQ)));
    x.normalize(); out.setFromRotationMatrix(_m4.makeBasis(x, y, _c.crossVectors(x, y))).premultiply(inv);
  } else if (F || Pm) {
    const cur = F ? _a.set(0, -1, 0) : _a.set(-c.sx, 0, 0); cur.applyQuaternion(foreQ);
    out.setFromUnitVectors(cur, F ?? Pm).multiply(foreQ).premultiply(inv);
  } else out.identity();
  return limitWrist(out);
}

// ------------------------------------------------------------------ the body's share
const BODY = ['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'shrugL', 'shrugR', 'liftL', 'liftR', 'crouch'];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function lookOf(key, fig, w, q, base, out) {
  const v = key.v; if (!v?.look) { out[0] = out[1] = 0; return out; }
  const p = worldOf(v.look, _a), s = fig.baseScale ?? 1, eye = (q.y ?? w.y ?? 0) + (fig.height - .3) * s, amt = v.lookAmt ?? 1;
  const dx = p.x - w.x, dz = p.z - w.z, yaw = wrap(Math.atan2(-dx, -dz) - (w.yaw ?? 0) - (q.twist ?? 0));
  out[0] = (clamp(yaw, -1.2, 1.2) - (base.headYaw ?? 0)) * amt; out[1] = (clamp(Math.atan2(p.y - eye, Math.hypot(dx, dz)) + .7 * ((q.lean ?? 0) + (q.spine ?? 0)), -.42, .5) - (base.headPitch ?? 0)) * amt;
  return out;
}
const _la = [0, 0], _lb = [0, 0];
function bodyShare(P, q, f, w, base) {
  for (const tr of P.bodies) {
    const n = tr.length; let A, B, u;
    if (f <= tr[0].f) { A = B = tr[0]; u = 1; } else if (f >= tr[n - 1].f) { A = B = tr[n - 1]; u = 1; }
    else { let i = 0; while (i < n - 2 && tr[i + 1].f <= f) i++; A = tr[i]; B = tr[i + 1]; u = (f - A.f) / Math.max(1e-6, B.f - A.f); }
    const k = easeOf(B)(u), a = A.v ?? {}, b = B.v ?? {};
    for (const ch of BODY) { const x = lerp(a[ch] ?? 0, b[ch] ?? 0, k); if (x) q[ch] = (q[ch] ?? 0) + x; }
    const la = lookOf(A, P.fig, w, q, base, _la), lb = lookOf(B, P.fig, w, q, base, _lb), yaw = lerp(la[0], lb[0], k), pitch = lerp(la[1], lb[1], k);
    if (yaw || pitch) { q.headYaw = clamp((q.headYaw ?? 0) + yaw, -1.25, 1.25); q.headPitch = (q.headPitch ?? 0) + pitch; }
    const look = k < .5 ? a.look : b.look; if (look && q.gazeAt === undefined) q.gazeAt = worldOf(look, V());
    const sh = lerp(a.shake ?? 0, b.shake ?? 0, k);
    if (sh) { q.twist = (q.twist ?? 0) + sh * jit(f, 2); q.headYaw = (q.headYaw ?? 0) + 1.6 * sh * jit(f, 4); q.lean = (q.lean ?? 0) + .6 * sh * jit(f, 6); q.tilt = (q.tilt ?? 0) + .5 * sh * jit(f, 8); }
  }
}

// ------------------------------------------------------------------ a figure's performance
const _ik = {}, _cq = new T.Quaternion(), _fq = new T.Quaternion(), _hw = V(), _pv = V(), _p0 = V(), _pole = V(), _wA = new T.Quaternion(), _wB = new T.Quaternion(), _dq = new T.Quaternion(), _x1 = new T.Quaternion();
function context(fig, side, D, f) {
  const arm = fig['arm' + side], fore = fig['fore' + side], hand = fig['hand' + side], chest = fig.chest;
  const chestInv = new T.Matrix4().copy(chest.matrixWorld).invert(), chestQ = chest.getWorldQuaternion(new T.Quaternion());
  const S = arm.position.clone(), rest = hand.getWorldPosition(V()).applyMatrix4(chestInv), elbow = fore.getWorldPosition(V()).applyMatrix4(chestInv);
  // the elbow's side of the line from the shoulder to the hand: the pole that gives the pose's own arm back
  const line = rest.clone().sub(S).normalize(), restPole = elbow.sub(S); restPole.addScaledVector(line, -restPole.dot(line));
  if (restPole.lengthSq() < 1e-8) restPole.set(0, -.35, 1); restPole.normalize();
  return { fig, side, f, sx: side === 'L' ? -1 : 1, ...D, chestM: chest.matrixWorld, chestInv, chestQ, chestQi: chestQ.clone().invert(), figQ: fig.getWorldQuaternion(new T.Quaternion()), S, rest, restPole, restWrist: hand.quaternion.clone() };
}
function solveArm(P, side, f, q) {
  const fig = P.fig, tr = P.tracks[side], D = P.dims, c = context(fig, side, D, f), info = {};
  const p = posAt(tr, f, c, _pv, info).clone(), seg = segment(tr, f), B = seg.B, A = seg.A;
  const pole = poleAt(tr, f + (B.poleLead ?? 0), c, _pole).clone();
  const world = p.clone().applyMatrix4(c.chestM);
  q['ik' + side] = [world.x, world.y, world.z]; q['pole' + side] = [pole.x, pole.y, pole.z];
  delete q['arm' + side]; delete q['elbow' + side];
  // the forearm as the rig's own IK will leave it, for the hand's turn
  solveTwoBone(c.S, p, D.L1, D.L2, pole, true, _ik);
  const foreLocal = _fq.copy(_ik.quaternion).multiply(_x1.setFromAxisAngle(_e.set(1, 0, 0), _ik.flex)), foreQ = _cq.copy(c.chestQ).multiply(foreLocal);
  const lag = B.wristLag ?? 2, sw = segment(tr, f - lag) ?? { A: { rest: true }, B: { rest: true }, u: 1 };
  wristOf(sw.A, c, foreQ, world, _wA); wristOf(sw.B, c, foreQ, world, _wB);
  const wq = _wA.slerp(_wB, easeOf(sw.B)(sw.u));
  // the hand trails the wrist while it travels (it is the last thing to arrive)
  const drag = lerp(A.drag ?? (A.hand?.square ? 0 : 1), B.drag ?? (B.hand?.square ? 0 : 1), easeOf(B)(seg.u));
  if (drag > 0) {
    const v = posAt(tr, f - 1, c, _p0).sub(p).negate(), speed = v.length() / D.R; // arm lengths a frame
    if (speed > 1e-4) {
      v.normalize().applyQuaternion(_x1.copy(foreLocal).invert());
      const axis = _e.set(0, -1, 0).cross(_w.copy(v).negate()), sin = axis.length();
      if (sin > 1e-4) wq.premultiply(_dq.setFromAxisAngle(axis.divideScalar(sin), Math.min(.4, 2.4 * speed * drag) * sin));
    }
  }
  _eul.setFromQuaternion(wq, 'XYZ'); q['wrist' + side] = [_eul.x, _eul.y, _eul.z];
  P.last[side] = { short: info.short ?? 0, world, elbow: [pole.x, pole.y, pole.z] };
}

/**
 * One figure's arm gestures: perform(fig, { fps = 30 }) -> P.
 *   P.add(at, gesture) -> marks   a gesture (wave(), point(), drink()... or { R: [keys], L: [keys], body: [keys],
 *                                 marks: { name: frame } }) starting at `at` seconds; marks come back in seconds.
 *                                 Gestures of one arm must not overlap; an arm goes from one into the next directly
 *                                 when the first does not end on { rest } and the second does not begin on it.
 *   P.pose(t, w, q) -> q'         the pose keys for the frame: q (the body's pose, as cineActing.js resolve() gives it:
 *                                 q.y the ground's height) with the body's share of each gesture added and, for an arm
 *                                 in a gesture, ikL/R, poleL/R and wristL/R. w: { x, z, yaw } where the figure stands.
 *                                 It poses the figure once itself (to read where the chest is); pose it with q' after.
 *   P.busy(t, side)               whether that arm is in a gesture at t
 *   P.last                        after pose(): { R: { short: metres a contact is out of reach, world: the hand's point } }
 */
const HEAD = ['headYaw', 'headPitch', 'headRoll'];
export function perform(fig, { fps = FPS, caps = true } = {}) {
  if (!fig?.poseFn || !fig.chest) throw new Error('cineGesture: perform() needs a rigged figure (ironFigure.js makeFigure)');
  // a raised arm's root stays in the trunk (ironFigure.js shoulderCaps; the user, 2026-12-08: "some arms are too
  // detached from the body"). caps: false for a figure whose shoulders are covered by something of its own.
  if (caps) shoulderCaps(fig);
  const P = { fig, fps, tracks: { L: [], R: [] }, bodies: [], last: {}, dims: armDims(fig) };
  P.add = (at, g) => {
    const f0 = at * fps; g.f0 = f0; g.fps = fps;
    for (const side of ['L', 'R']) {
      const keys = g[side]; if (!keys?.length) continue;
      const tr = P.tracks[side], first = f0 + keys[0].f;
      if (tr.length && first < tr[tr.length - 1].f - 1e-6) throw new Error(`cineGesture: a gesture of the ${side} arm at ${at} s begins before the one before it ends (${(tr[tr.length - 1].f / fps).toFixed(2)} s)`);
      for (const k of keys) tr.push(normKey({ ...k, f: f0 + k.f }));
    }
    if (g.body?.length) P.bodies.push(g.body.map(b => ({ ...b, f: f0 + b.f })));
    const marks = {}; for (const [n, f] of Object.entries(g.marks ?? {})) marks[n] = at + f / fps;
    return marks;
  };
  P.busy = (t, side) => !!segment(P.tracks[side], t * fps);
  P.pose = (t, w, q0 = {}) => {
    const f = t * fps, q = { ...q0 };
    // while a gesture plays, the head is the gesture's: the pose's own glances are all but stilled (6 frames in and out)
    let own = 0; for (const tr of P.bodies) own = Math.max(own, clamp(Math.min(f - tr[0].f, tr[tr.length - 1].f - f) / 6 + 1));
    if (own) for (const ch of HEAD) if (q[ch]) q[ch] *= 1 - .85 * own;
    bodyShare(P, q, f, w, { headYaw: q.headYaw, headPitch: q.headPitch });
    P.last = {};
    const sides = ['L', 'R'].filter(k => segment(P.tracks[k], f)); if (!sides.length) return q;
    fig.poseFn(fig, { ...q, x: w.x, z: w.z, yaw: w.yaw }); fig.updateMatrixWorld(true);
    for (const side of sides) solveArm(P, side, f, q);
    return q;
  };
  return P;
}

// ------------------------------------------------------------------ what a viewer would check
const _bp = V(), _bq = V();
const inBox = (p, half, r) => Math.min(half[0] - Math.abs(p.x), half[1] - Math.abs(p.y), half[2] - Math.abs(p.z)) + r;
/**
 * How deep each arm of a posed figure is inside a trunk or a head (its own, and those of `others`): the fist and four
 * points down the forearm, as balls. armThrough(fig, { others: [figures], slack: .03 }) -> [{ side, part, of, depth }]
 * (metres; nothing under `slack`: a hand that touches a shoulder is not in it).
 */
export function armThrough(fig, { others = [], slack = .03 } = {}) {
  const out = [], D = armDims(fig), s = D.s;
  for (const body of [fig, ...others]) {
    const To = body.spec.torso.size, Hd = body.spec.head.size, top = To[1] * (1 - (body.spec.torso.waist ?? .35)), bs = body.baseScale ?? 1;
    const parts = [['trunk', body.chest, [0, top - To[1] / 2, 0], [To[0] / 2, To[1] / 2, To[2] / 2]], ['head', body.head, [0, Hd[1] / 2, 0], [Hd[0] / 2, Hd[1] / 2, Hd[2] / 2]]];
    for (const side of ['L', 'R']) {
      const fore = fig['fore' + side], hand = fig['hand' + side]; fore.getWorldPosition(_bp); hand.getWorldPosition(_bq);
      for (const [name, part, mid, half] of parts) {
        let deep = 0;
        for (let i = 1; i <= 5; i++) {
          const k = i / 5, r = (i === 5 ? D.fist * .9 : fig.spec.arm.size[0] * .42) * s;
          const p = _a.copy(_bp).lerp(_bq, k); part.worldToLocal(p).sub(_b.set(mid[0], mid[1], mid[2]));
          deep = Math.max(deep, inBox(p, half, r / bs) * bs);
        }
        if (deep > slack) out.push({ side, part: name, of: body.name, depth: +deep.toFixed(3) });
      }
    }
  }
  return out;
}

const _gu = V(), _gx = V(), _gz = V(), _gc = V(), _gp = V();
/**
 * How far each arm's root is from the trunk of a posed figure, in metres: 0 when the end of the arm (of its shoulder
 * cap, where the figure has them: ironFigure.js shoulderCaps) is in or on the trunk; more when a viewer sees air
 * between the arm and the body. shoulderGap(fig, { caps: true }) -> { L, R }. On a figure without caps (or with
 * caps: false, which measures the bare arm) an arm level out to the side is half its own width off, and an arm raised
 * with `lift` more.
 */
export function shoulderGap(fig, { caps = true } = {}) {
  const To = fig.spec.torso.size, [w, , d] = fig.spec.arm.size, top = To[1] * (1 - (fig.spec.torso.waist ?? .35)), s = fig.baseScale ?? 1, out = {};
  for (const side of ['L', 'R']) {
    const arm = fig['arm' + side], h = caps ? fig.userData.caps?.[side]?.len ?? 0 : 0;
    _gu.set(0, -1, 0).applyQuaternion(arm.quaternion); _gx.set(1, 0, 0).applyQuaternion(arm.quaternion); _gz.set(0, 0, 1).applyQuaternion(arm.quaternion);
    _gc.copy(arm.position).addScaledVector(_gu, -h); // the middle of the arm's root end, in the chest's frame
    let gap = Infinity;
    for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = _gp.copy(_gc).addScaledVector(_gx, a * w / 2).addScaledVector(_gz, b * d / 2);
      gap = Math.min(gap, Math.hypot(Math.max(0, Math.abs(p.x) - To[0] / 2), Math.max(0, p.y - top, top - To[1] - p.y), Math.max(0, Math.abs(p.z) - To[2] / 2)));
    }
    out[side] = +(gap * s).toFixed(4);
  }
  return out;
}

// ------------------------------------------------------------------ the gestures
// Every gesture: (fig, options) -> { R | L: [keys], body: [keys], marks: { name: frame }, frames }. `side` is the arm
// that does it. Frames are at 30 a second; `tempo` (1) stretches all of them. The numbers are the builder's own,
// set by eye on frame strips at 30 fps (film/guides/tests/BODY_ACTING/study-arms.mjs) against the reference's holds
// (herobrine-revenge: a hand laid on a shoulder arrives over about 25 frames and stays 60; a hand reaching for a thing
// on the ground takes 32 and waits on it 30; hands pressed in prayer are held 56 without a change).
const other = side => (side === 'L' ? 'R' : 'L');
const sgn = side => (side === 'L' ? -1 : 1);
const scaleF = (g, tempo) => {
  if (tempo === 1) return g;
  for (const k of ['L', 'R', 'body']) g[k]?.forEach(x => { x.f *= tempo; });
  for (const n of Object.keys(g.marks ?? {})) g.marks[n] *= tempo; g.frames *= tempo; return g;
};
const norm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/**
 * A wave. The upper arm goes out and stays; the forearm swings from the elbow; the hand trails it.
 * wave(fig, { side, to (who it is for: the head turns there), swings = 3, high = 1 (1: the hand beside the head; 0: a
 * small wave from the elbow, the hand by the shoulder; 1.6: over the head, to someone far), size = 1, tempo })
 * marks: up (the hand is up), down (it starts to come down), end.
 */
export function wave(fig, { side = 'R', to = null, swings = 3, high = 1, size = 1, tempo = 1 } = {}) {
  const D = armDims(fig), l1 = D.L1 / D.R, l2 = D.L2 / D.R, sx = sgn(side);
  const low = high < .5, u0 = low ? [.3, -.9, .32] : [.8, -.5 + .8 * high, .28];
  const upper = th => norm3([u0[0] - .06 * th, u0[1], u0[2]]);
  const fore = th => (low ? norm3([Math.sin(th) * .9, .75, .55]) : norm3([Math.sin(th), Math.cos(th), .14]));
  const hand = th => { const u = upper(th), f = fore(th); return [l1 * u[0] + l2 * f[0], l1 * u[1] + l2 * f[1], l1 * u[2] + l2 * f[2]]; };
  const OUT = (low ? .5 : .58) * size, IN = (low ? -.3 : -.32) * size, RAISE = low ? 7 : 9, SW = low ? 5 : 5.5, DOWN = low ? 10 : 13;
  // up: the hand goes first, up the front and out, the elbow under it; the elbow comes up and out last
  const MID = low ? [.3, -.55, .5] : [.52, -.12, .5], MIDPOLE = [.55, -.8, .12];
  const keys = [{ f: 0, rest: true }, { f: RAISE * .5, arm: MID, elbow: MIDPOLE, ease: 'in', bow: .06, drag: 1.2 }, { f: RAISE, arm: hand(OUT * .7), elbow: upper(OUT * .7), ease: 'out', bow: .05, drag: 1.4 }];
  let f = RAISE, th = OUT * .7;
  for (let i = 0; i < swings * 2 - 1; i++) {
    const k = 1 - .18 * Math.max(0, i - (swings * 2 - 4)), next = (i % 2 ? OUT : IN) * k; f += SW;
    keys.push({ f, arm: hand(next), elbow: upper(next), via: hand((th + next) / 2), ease: 'soft', drag: 1.6, live: 0 }); th = next;
  }
  const downAt = f + 2; keys.push({ f: downAt, arm: hand(th * .6), elbow: upper(th * .6), ease: 'soft', live: 0 });
  keys.push({ f: downAt + DOWN * .45, arm: low ? [.26, -.6, .46] : [.46, -.2, .48], elbow: MIDPOLE, ease: 'in', bow: .04 }, { f: downAt + DOWN, rest: true, ease: 'out', bow: .06 });
  const up = { tilt: (low ? .015 : .045) * sx, twist: .05 * sx, ['shrug' + side]: low ? .02 : .05, ['lift' + side]: low ? 0 : .04 * Math.min(1.5, high), headRoll: -.05 * sx, look: to, lookAmt: 1 };
  const body = [{ f: -5, v: {} }, { f: 1, v: { look: to, lookAmt: 1 }, ease: 'inout' }, { f: RAISE, v: up, ease: 'inout' }];
  // the trunk answers each swing a little, a frame behind the arm
  for (let i = 0, g = RAISE; i < swings * 2 - 1; i++) { g += SW; body.push({ f: g + 1, v: { ...up, tilt: up.tilt + (i % 2 ? .012 : -.012) * sx, twist: up.twist + (i % 2 ? .02 : -.02) * sx }, ease: 'soft' }); }
  body.push({ f: downAt + DOWN * .6, v: { look: to, lookAmt: 1 }, ease: 'inout' }, { f: downAt + DOWN + 8, v: {}, ease: 'inout' });
  return scaleF({ [side]: keys, body, marks: { up: RAISE, down: downAt, end: downAt + DOWN }, frames: downAt + DOWN }, tempo);
}

/**
 * A point at something: the head goes first, the arm folds up past the chest and runs out straight along the line
 * from the shoulder to the thing, and is held; `jab`: it is pulled back a fifth and thrust out again ("that one").
 * point(fig, { side, at (a point of the world, an Object3D, or a function), hold = 26 (frames), jab = false,
 * extend = .997 (the share of the arm's length the hand goes out to: a far thing is pointed at on a straight arm, a
 * thing within reach on a bent one, 0.7), turn = 0 (rad the trunk turns toward it, signed as `twist` is), lean = .05, tempo })
 * marks: out (the arm is straight), back (it starts to come back), end.
 */
export function point(fig, { side = 'R', at, hold = 26, jab = false, extend = .997, turn = 0, lean = .05, tempo = 1 } = {}) {
  const sx = sgn(side), OUT = 10, E = extend, back1 = E * .995, K = (e, o) => (E < .9 ? { aim: at, extend: e, ...o } : { toward: at, extend: e, ...o });
  const keys = [{ f: 0, rest: true }, K(E, { f: OUT, ease: 'inout', bow: .1, drag: .6 }), K(back1, { f: OUT + 4, ease: 'out', drag: 0 })];
  let f = OUT + 4;
  if (jab) { const j = f + Math.round(hold * .4); keys.push(K(back1, { f: j, drag: 0 }), K(E * .8, { f: j + 4, ease: 'soft', bow: 0, drag: 0 }), K(E, { f: j + 7, ease: 'out', bow: 0, drag: 0 }), K(E * .996, { f: j + 10, ease: 'out', drag: 0 })); }
  const back = f + hold; keys.push(K(jab ? E * .996 : back1, { f: back, drag: 0 }), { f: back + 13, rest: true, ease: 'inout', bow: [.06, .06, .18], poleLead: 2 });
  const held = { twist: .13 * sx + turn, lean, ['shrug' + side]: .03, look: at, lookAmt: 1 };
  const body = [{ f: -6, v: {} }, { f: 0, v: { look: at, lookAmt: 1 }, ease: 'inout' }, { f: OUT - 1, v: held, ease: 'inout' }, { f: back + 2, v: held }, { f: back + 12, v: { look: at, lookAmt: .5 }, ease: 'inout' }, { f: back + 22, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { out: OUT, back, end: back + 13 }, frames: back + 13 }, tempo);
}

/**
 * A reach for a thing and the thing picked up: the eyes go to it, the trunk leans, the hand comes over it from a
 * little above, waits on it while it closes, and brings it back to a carry in front of the body.
 * pickUp(fig, { side, at (where the hand's middle is when it holds the thing: a point, an Object3D, a function),
 * carry: [out, up, forward] (arm shares, chest frame: where it is carried after; null: the gesture ends on the
 * thing), lean = .1, turn = 0, reach = 12 (frames out), wait = 5, tempo })
 * marks: on (the hand is on it), grab (the thing is the hand's from here), carried, end. The gesture ends holding:
 * follow it with give(), putDown(), drink()... or toRest().
 */
export function pickUp(fig, { side = 'R', at, carry = [.02, -.5, .5], lean = .1, turn = 0, reach = 14, wait = 5, from = null, tempo = 1 } = {}) {
  const sx = sgn(side), ON = reach + 3;
  const keys = [from ? { f: 0, ...from } : { f: 0, rest: true }, { f: reach, world: at, off: [0, .07, 0], ease: 'inout', bow: .12, hand: { palm: 'down' } }, { f: ON, world: at, ease: 'land', bow: 0, hand: { palm: 'down' }, drag: 0 }, { f: ON + wait, world: at, hand: { palm: 'down' }, drag: 0 }];
  const end = ON + wait + 10;
  if (carry) keys.push({ f: end, arm: carry, ease: 'inout', bow: .14, elbow: 'down', drag: .5 });
  const over = { lean, spine: lean * .8, twist: .1 * sx + turn, ['shrug' + side]: .02, look: at, lookAmt: .75 };
  const body = [{ f: -7, v: {} }, { f: -1, v: { look: at, lookAmt: .75 }, ease: 'inout' }, { f: reach - 1, v: over, ease: 'inout' }, { f: ON + wait - 1, v: over }, { f: end - 1, v: { look: at, lookAmt: .3 }, ease: 'inout' }, { f: end + 8, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { on: ON, grab: ON + wait - 2, carried: end, end }, frames: end }, tempo);
}

/**
 * A held thing set down: over the place, down onto it slowly, the hand opened, then away.
 * putDown(fig, { side, at, from: the key the hand is at (default the carry [.02, -.5, .5]), lean, turn, rest = true
 * (the arm goes back to the body's pose after), tempo })   marks: down (the thing is the table's from here), end.
 */
export function putDown(fig, { side = 'R', at, from = { arm: [.02, -.5, .5] }, lean = .1, turn = 0, rest = true, tempo = 1 } = {}) {
  const sx = sgn(side);
  const keys = [{ f: 0, ...from }, { f: 10, world: at, off: [0, .06, 0], ease: 'inout', bow: .1, drag: .4 }, { f: 14, world: at, ease: 'land', bow: 0, drag: 0 }, { f: 18, world: at, drag: 0 }];
  if (rest) keys.push({ f: 20, world: at, off: [0, .04, 0], ease: 'soft', bow: 0 }, { f: 32, rest: true, ease: 'inout', bow: .1, poleLead: 2 });
  const over = { lean, spine: lean * .8, twist: .1 * sx + turn, look: at, lookAmt: .7 };
  const body = [{ f: -3, v: {} }, { f: 9, v: over, ease: 'inout' }, { f: 18, v: over }, { f: 30, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { down: 15, end: rest ? 32 : 18 }, frames: rest ? 32 : 18 }, tempo);
}

/** An arm in a gesture taken back to the body's own pose: toRest(fig, { side, from: the key it is at, frames = 13 }). */
export function toRest(fig, { side = 'R', from = { arm: [.02, -.5, .5] }, frames = 13 } = {}) {
  return { [side]: [{ f: 0, ...from }, { f: frames, rest: true, ease: 'inout', bow: .08, poleLead: 2 }], marks: { end: frames }, frames };
}

/**
 * A cup taken from a table, drunk from and set down again. The cup stays level all the way up (the wrist does that),
 * the head comes down a little to meet it, then cup and head tip back together; it comes down level, is held a
 * moment, and is set down where it stood.
 * drink(fig, { side, cup: where the hand holds the cup while it stands on the table (a point: the cup's handle),
 * rim: [toward the body's middle, up, toward the face] metres from the hand to the lip of the cup at the drinker's
 * side when the cup is level (default [.14, .1, .08]), tip = .7 (rad the cup tips), sip = 18 (frames it is at the
 * mouth), pause = 8 (frames it is held at the chest after), lean = .08, turn = 0, tempo })
 * -> also { cupTilt(f): rad the cup is tipped at frame f of the gesture, held(f): whether it is in the hand }
 * marks: grab, lifted, mouth (the lip is at the mouth), tipped, down (the cup stands on the table again), end.
 * Use cupPose() to place the cup each frame.
 */
export function drink(fig, { side = 'R', cup, rim = [.14, .1, .08], tip = .7, sip = 18, pause = 8, lean = .08, turn = 0, tempo = 1 } = {}) {
  const sx = sgn(side), REACH = 12, ON = 15, GRAB = 19, LIFT = 24, MOUTH = 36, TIP = MOUTH + 7, UNTIP = TIP + sip, CHEST = UNTIP + 11, OVER = CHEST + pause + 11, DOWN = OVER + 4, OPEN = DOWN + 4, END = OPEN + 14;
  const tilt = f => { const g = f / tempo; return g <= MOUTH ? 0 : g < TIP ? tip * EASES.inout((g - MOUTH) / (TIP - MOUTH)) : g <= UNTIP ? tip * (1 + .08 * Math.sin((g - TIP) / sip * Math.PI * 2)) : g < UNTIP + 6 ? tip * (1 - EASES.inout((g - UNTIP) / 6)) : 0; };
  // the lip of the cup at the mouth: the hand is where that puts it, whatever the tip
  const _m = V(), _r = V(), _hq = new T.Quaternion();
  const atMouth = a => c => {
    spot(fig, 'mouth', { side, by: fig, gap: -armDims(fig).fist * armDims(fig).s + .015 }, _m);
    fig.getWorldQuaternion(_hq); const s = armDims(fig).s;
    _r.set(-sx * rim[0], rim[1], rim[2]).multiplyScalar(s).applyAxisAngle(_e2.set(1, 0, 0), a(c)).applyQuaternion(_hq);
    return _m.sub(_r);
  };
  const H = { square: c => cupFrame(fig, side, tilt(c.f - g.f0)) }, chest = [-.05, -.42, .5];
  const cur = c => tilt(c.f - g.f0);
  const keys = [{ f: 0, rest: true }, { f: REACH, world: cup, off: [0, .06, 0], ease: 'inout', bow: .12, hand: H }, { f: ON, world: cup, ease: 'land', bow: 0, hand: H, drag: 0 }, { f: GRAB, world: cup, hand: H, drag: 0 },
    { f: LIFT, world: cup, off: [0, .1, 0], ease: 'in', bow: 0, hand: H, drag: 0 },
    { f: MOUTH, world: atMouth(() => 0), ease: 'inout', bow: [.1, .0, .22], hand: H, elbow: [.9, -.45, .1], drag: 0, through: true },
    { f: TIP, world: atMouth(cur), hand: H, elbow: [1, -.1, .05], drag: 0, through: true, ease: 'linear', bow: 0 },
    { f: UNTIP, world: atMouth(cur), hand: H, elbow: [1, -.1, .05], drag: 0, through: true, ease: 'linear', bow: 0 },
    { f: UNTIP + 6, world: atMouth(cur), hand: H, elbow: [.9, -.4, .1], drag: 0, through: true, ease: 'linear', bow: 0 },
    { f: CHEST, arm: chest, ease: 'inout', bow: [0, 0, .12], hand: H, elbow: 'down', drag: 0 },
    { f: CHEST + pause, arm: chest, hand: H, elbow: 'down', drag: 0 },
    { f: OVER, world: cup, off: [0, .06, 0], ease: 'inout', bow: .1, hand: H, drag: 0 }, { f: DOWN, world: cup, ease: 'land', bow: 0, hand: H, drag: 0 }, { f: OPEN, world: cup, hand: H, drag: 0 },
    { f: OPEN + 2, world: cup, off: [.03, .03, 0], ease: 'soft', bow: 0 }, { f: END, rest: true, ease: 'inout', bow: .1, poleLead: 2 }];
  const over = { lean, spine: lean * .8, twist: .09 * sx + turn, look: cup, lookAmt: 1 };
  const body = [{ f: -7, v: {} }, { f: -1, v: { look: cup, lookAmt: 1 }, ease: 'inout' }, { f: REACH - 1, v: over, ease: 'inout' }, { f: GRAB, v: over },
    { f: MOUTH - 3, v: { headPitch: -.1, ['shrug' + side]: .04, tilt: .02 * sx }, ease: 'inout' }, { f: MOUTH, v: { headPitch: -.12, ['shrug' + side]: .05, tilt: .02 * sx } },
    { f: TIP, v: { headPitch: .2, lean: -.05, spine: -.04, ['shrug' + side]: .06, tilt: .03 * sx }, ease: 'inout' }, { f: UNTIP, v: { headPitch: .24, lean: -.06, spine: -.05, ['shrug' + side]: .06, tilt: .03 * sx } },
    { f: UNTIP + 7, v: { headPitch: 0, ['shrug' + side]: .03 }, ease: 'inout' }, { f: CHEST + pause - 2, v: { headPitch: .04 } },
    { f: OVER - 1, v: over, ease: 'inout' }, { f: OPEN, v: over }, { f: END - 2, v: {}, ease: 'inout' }];
  const g = scaleF({ [side]: keys, body, marks: { grab: GRAB - 2, lifted: LIFT, mouth: MOUTH, tipped: TIP, lowered: CHEST, down: DOWN + 1, end: END }, frames: END }, tempo);
  g.cupTilt = tilt; g.held = f => f / tempo >= GRAB - 2 && f / tempo <= DOWN + 1; g.f0 = 0;
  return g;
}
const _e2 = V(), _cf = new T.Quaternion();
/** The frame of a thing held upright in front of a figure: turned as the figure stands (its yaw), level whatever the trunk does. */
export function cupFrame(fig, side = 'R', tilt = 0, out = new T.Quaternion()) {
  fig.getWorldQuaternion(_cf); const e = _eul.setFromQuaternion(_cf, 'YXZ');
  out.setFromEuler(_eul.set(0, e.y, 0, 'YXZ'));
  return tilt ? out.multiply(_cf.setFromAxisAngle(_e2.set(1, 0, 0), tilt)) : out;
}
/**
 * Place a cup for the frame (after the figure is posed): in the hand, level, tipped as the drink tips it; or on the
 * table. cupPose(cup: Object3D whose origin is where the hand holds it, fig, side, gesture (from drink(), after
 * P.add()), t (the film's time, s), table: { position, quaternion } where it stands) -> whether it is in the hand.
 */
export function cupPose(cup, fig, side, g, t, table) {
  const f = g ? t * (g.fps ?? FPS) - g.f0 : 0;
  if (g && g.held(f)) { fig['hand' + side].getWorldPosition(cup.position); cupFrame(fig, side, g.cupTilt(f), cup.quaternion); return true; }
  cup.position.copy(table.position); if (table.quaternion) cup.quaternion.copy(table.quaternion); return false;
}

/**
 * The back of the hand drawn across the mouth (after a drink). wipe(fig, { side, from: the key the hand is at
 * (default rest), tempo })   marks: on, off, end.
 */
export function wipe(fig, { side = 'R', from = null, tempo = 1 } = {}) {
  const sx = sgn(side), UP = 9, hand = { palm: 'fwd', fingers: 'in' };
  const keys = [from ? { f: 0, ...from } : { f: 0, rest: true }, { f: UP, spot: 'mouth', off: [-.12, .0, .0], gap: .05, ease: 'inout', bow: [.0, .0, .3], elbow: [1, -.1, .2], hand, through: true },
    { f: UP + 6, spot: 'mouth', off: [.2, .02, -.02], gap: .05, ease: 'soft', bow: 0, elbow: [1, .05, .1], hand, drag: 0, through: true }, { f: UP + 8, spot: 'mouth', off: [.24, .0, -.02], gap: .055, ease: 'out', bow: 0, elbow: [1, .05, .1], hand, through: true },
    { f: UP + 21, rest: true, ease: 'inout', bow: [.0, .0, .12], poleLead: 2 }];
  const body = [{ f: 0, v: {} }, { f: UP, v: { headYaw: -.1 * sx, headPitch: -.06, ['shrug' + side]: .05 }, ease: 'inout' }, { f: UP + 6, v: { headYaw: .14 * sx, headPitch: -.04, ['shrug' + side]: .05 }, ease: 'soft' }, { f: UP + 20, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { on: UP, off: UP + 6, end: UP + 21 }, frames: UP + 21 }, tempo);
}

/**
 * A thing held out to someone, and let go when they have it. give(fig, { side, to: the point of the world where the
 * hands meet, from: the key the hand is at (default the carry), wait = 8 (frames it is held out before it is taken),
 * lean = .08, turn = 0, tempo })   marks: out (held out), taken (it is the other's from here), end.
 */
export function give(fig, { side = 'R', to, from = { arm: [.02, -.5, .5] }, wait = 8, lean = .08, turn = 0, look = null, lookAmt = 1, tempo = 1 } = {}) {
  const sx = sgn(side), OUT = 11, TAKEN = OUT + wait;
  const keys = [{ f: 0, ...from }, { f: OUT, world: to, ease: 'inout', bow: .08, drag: .5 }, { f: TAKEN, world: to, live: .003 }, { f: TAKEN + 3, world: to, off: [0, -.02, 0], ease: 'soft', bow: 0, drag: 0 }, { f: TAKEN + 16, rest: true, ease: 'inout', bow: .06, poleLead: 2 }];
  const over = { lean, spine: lean * .6, twist: .12 * sx + turn, ['shrug' + side]: .02, look: look ?? to, lookAmt };
  const body = [{ f: -4, v: {} }, { f: OUT - 1, v: over, ease: 'inout' }, { f: TAKEN + 2, v: over }, { f: TAKEN + 16, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { out: OUT, taken: TAKEN, end: TAKEN + 16 }, frames: TAKEN + 16 }, tempo);
}
/**
 * A thing taken from a hand that holds it out. take(fig, { side, at: the point where the hands meet, off: [x, y, z]
 * metres (world) this hand is from that point (beside the giver's, not in it), carry, wait = 5, lean, turn, tempo })
 * marks: on (this hand is on it), taken (it is this hand's from here), carried, end. Ends holding, as pickUp() does.
 */
export function take(fig, { side = 'R', at, off = [0, 0, 0], carry = [.02, -.5, .5], wait = 5, lean = .08, turn = 0, look = null, tempo = 1 } = {}) {
  const sx = sgn(side), ON = 11, TAKEN = ON + wait, END = TAKEN + 12;
  const keys = [{ f: 0, rest: true }, { f: ON, world: at, off, ease: 'inout', bow: .1, hand: { palm: 'in' } }, { f: TAKEN, world: at, off, hand: { palm: 'in' }, drag: 0 }, { f: END, arm: carry, ease: 'inout', bow: .1, elbow: 'down', drag: .5 }];
  const over = { lean, spine: lean * .6, twist: .12 * sx + turn, ['shrug' + side]: .02, look: look ?? at, lookAmt: .7 };
  const body = [{ f: -6, v: {} }, { f: 0, v: { look: look ?? at, lookAmt: .7 }, ease: 'inout' }, { f: ON - 1, v: over, ease: 'inout' }, { f: TAKEN, v: over }, { f: END + 2, v: { look: look ?? at, lookAmt: .3 }, ease: 'inout' }, { f: END + 12, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { on: ON, taken: TAKEN, carried: END, end: END }, frames: END }, tempo);
}

/**
 * An overarm throw. The trunk turns away and the hand goes back and up behind the ear with the elbow high (9 frames);
 * the other arm comes up toward the mark; then the hips and the trunk turn first, the elbow comes through ahead of the
 * hand, and the forearm whips over the top (4 frames); the thing leaves the hand at full reach, above the shoulder's
 * line; the arm goes on down across the body and the trunk follows it over (7 frames), and both come back (15).
 * throwOver(fig, { side, at: the point thrown at, from: the key the hand is at (default: the carry), tempo })
 * marks: wound (the top of the wind-up), release (the frame the thing leaves the hand), through, end.
 */
export function throwOver(fig, { side = 'R', at, from = { arm: [.02, -.5, .5] }, tempo = 1 } = {}) {
  const sx = sgn(side), o = other(side), WIND = 10, TOP = 12, REL = 17, THRU = 24, END = 40;
  const keys = [{ f: 0, ...from }, { f: WIND, arm: [.5, .5, -.34], elbow: [.85, .1, -.55], ease: 'inout', via: [.6, -.05, .12], drag: .8 }, { f: TOP, arm: [.52, .54, -.38], elbow: [.85, .12, -.55], ease: 'soft', bow: 0, live: 0 },
    { f: REL, toward: at, extend: .99, ease: 'linear', via: [.32, .6, .08], elbow: [.7, -.5, .5], poleLead: 2, drag: 1.5, live: 0 },
    { f: THRU, arm: [-.2, -.62, .72], ease: 'out', path: 'arc', elbow: [.6, -.6, -.3], drag: 1, live: 0, through: true }, { f: END, rest: true, ease: 'inout', bow: [.0, .0, .1], poleLead: 2 }];
  const off = [{ f: 0, rest: true }, { f: WIND, arm: [.12, -.12, .72], ease: 'inout', bow: .1, elbow: 'down' }, { f: TOP, arm: [.12, -.1, .74], live: 0 }, { f: REL + 3, arm: [.3, -.7, -.22], ease: 'inout', path: 'arc', tuck: .2, elbow: 'back' }, { f: THRU + 4, arm: [.34, -.78, -.28], ease: 'out', elbow: 'back' }, { f: END, rest: true, ease: 'inout' }];
  const body = [{ f: -5, v: {} }, { f: 0, v: { look: at, lookAmt: 1 }, ease: 'inout' },
    { f: WIND, v: { twist: -.5 * sx, lean: -.1, spine: -.06, tilt: -.06 * sx, ['lift' + side]: .05, ['shrug' + side]: .05, look: at, lookAmt: 1 }, ease: 'inout' }, { f: TOP, v: { twist: -.54 * sx, lean: -.11, spine: -.06, tilt: -.06 * sx, ['lift' + side]: .06, ['shrug' + side]: .05, look: at, lookAmt: 1 }, ease: 'soft' },
    { f: REL - 1, v: { twist: .28 * sx, lean: .14, spine: .06, tilt: .04 * sx, ['lift' + side]: .06, ['shrug' + side]: .06, look: at, lookAmt: 1 }, ease: 'linear' },
    { f: THRU, v: { twist: .5 * sx, lean: .24, spine: .14, tilt: .07 * sx, look: at, lookAmt: 1 }, ease: 'out' }, { f: THRU + 9, v: { twist: .3 * sx, lean: .13, spine: .07, tilt: .03 * sx, look: at, lookAmt: 1 }, ease: 'inout' },
    { f: END - 2, v: { look: at, lookAmt: .6 }, ease: 'inout' }, { f: END + 8, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, [o]: off, body, marks: { wound: TOP, release: REL, through: THRU, end: END }, frames: END }, tempo);
}
/**
 * An underarm toss: the hand swings back past the hip, comes forward and up and lets go at the waist's height.
 * toss(fig, { side, at: the point tossed to, from, tempo })   marks: back, release, end.
 */
export function toss(fig, { side = 'R', at, from = { arm: [.02, -.5, .5] }, tempo = 1 } = {}) {
  const sx = sgn(side), BACK = 8, REL = 14, UP = 19, END = 33;
  const keys = [{ f: 0, ...from }, { f: BACK, arm: [.16, -.84, -.36], elbow: 'back', ease: 'inout', path: 'arc', drag: .8 }, { f: REL, arm: [.04, -.46, .78], ease: 'in', path: 'arc', elbow: 'down', drag: 1.4, live: 0 },
    { f: UP, arm: [.02, .02, .9], ease: 'out', path: 'arc', elbow: 'down', drag: .8, live: 0 }, { f: UP + 3, arm: [.02, .0, .88], live: .004 }, { f: END, rest: true, ease: 'inout', bow: .05, poleLead: 2 }];
  const body = [{ f: -5, v: {} }, { f: 0, v: { look: at, lookAmt: 1 }, ease: 'inout' }, { f: BACK, v: { twist: -.16 * sx, lean: .1, spine: .05, look: at, lookAmt: 1 }, ease: 'inout' }, { f: REL, v: { twist: .12 * sx, lean: .04, look: at, lookAmt: 1 }, ease: 'in' }, { f: UP, v: { twist: .18 * sx, lean: -.04, ['shrug' + side]: .04, look: at, lookAmt: 1 }, ease: 'out' }, { f: END + 6, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { back: BACK, release: REL, end: END }, frames: END }, tempo);
}
/**
 * A catch in two hands: they come up in front of the chest before the thing arrives, close on it, and give with it
 * toward the body. catchIt(fig, { at: the point where it is caught, arrive: frames from the gesture's start to the
 * catch (default 9), keep = 14 (frames it is held before `rest`), rest = true, from: where the thing is seen in the air (the eyes are on it
 * first, then on the hands; without it the head only goes half way down to the hands), tempo })   marks: caught, end.
 */
export function catchIt(fig, { at, from = null, arrive = 9, keep = 14, rest = true, tempo = 1 } = {}) {
  const hand = side => {
    const k = [{ f: 0, rest: true }, { f: arrive - 2, world: at, off: [0, -.03, 0], ease: 'inout', via: [.22, -.55, .5], elbow: [.75, -.65, .05], hand: { palm: 'in' }, max: .9 }, { f: arrive, world: at, ease: 'out', bow: 0, elbow: [.75, -.65, .05], hand: { palm: 'in' }, drag: 0, max: .9 },
      { f: arrive + 5, arm: [-.05, -.34, .58], ease: 'out', bow: 0, hand: { palm: 'in' }, elbow: [.6, -.8, .1], drag: 0 }, { f: arrive + 5 + keep, arm: [-.05, -.36, .58], hand: { palm: 'in' }, elbow: [.6, -.8, .1], drag: 0 }];
    if (rest) k.push({ f: arrive + 5 + keep + 13, rest: true, ease: 'inout' });
    return k;
  };
  const R = hand('R'), L = hand('L').map(k => ({ ...k, f: k.f && k.f < arrive ? k.f + 1 : k.f })); // the two hands a frame apart on the way up
  for (const keys of [R, L]) for (const k of keys) if (k.world) k.offBody = [.1, 0, 0];
  const END = arrive + 5 + keep + (rest ? 13 : 0);
  const body = [{ f: -6, v: {} }, { f: 0, v: { look: from ?? at, lookAmt: from ? .9 : .5 }, ease: 'inout' }, { f: arrive, v: { lean: .06, look: at, lookAmt: .6 }, ease: 'inout' }, { f: arrive + 5, v: { lean: -.05, spine: .08, headPitch: -.12 }, ease: 'out' }, { f: arrive + 5 + keep, v: { spine: .04, headPitch: -.08 } }, { f: END + 6, v: {}, ease: 'inout' }];
  return scaleF({ R, L, body, marks: { caught: arrive, end: END }, frames: END }, tempo);
}

/**
 * A punch from a guard. Both fists come up in front of the chin (9 frames); the punching shoulder draws back (3); the
 * fist goes out on a straight line with the hip and the shoulder behind it and lands with the arm all but straight
 * (3 frames, most of the way in the last); it stays on the thing for 2, and comes back to the guard faster than it
 * looks (5). `jab`: a short one with the other hand first. `lower`: the guard comes down at the end.
 * punch(fig, { side, at: the point struck (the fist's middle at contact), jab = false, lower = true, tempo })
 * marks: guard, jab (its contact), hit (the punch's contact), back, end.
 */
export function punch(fig, { side = 'R', at, jab = false, lower = true, tempo = 1 } = {}) {
  const sx = sgn(side), o = other(side);
  const GUARD = 9, gR = [-.14, .2, .41], gL = [-.1, .16, .5], pole = [.3, -1, .12];
  let f = GUARD + 5; const main = [{ f: 0, rest: true }, { f: GUARD, arm: gR, elbow: pole, ease: 'inout', bow: [.0, .0, .34], drag: .5 }], lead = [{ f: 0, rest: true }, { f: GUARD + 1, arm: gL, elbow: pole, ease: 'inout', bow: [.0, .0, .34], drag: .5 }];
  const body = [{ f: -4, v: {} }, { f: 0, v: { look: at, lookAmt: .5 }, ease: 'inout' }, { f: GUARD, v: { twist: -.22 * sx, lean: .1, spine: .06, headPitch: -.03, shrugL: .03, shrugR: .03, look: at, lookAmt: .5 }, ease: 'inout' }];
  const G0 = { twist: -.22 * sx, lean: .1, spine: .06, headPitch: -.03, shrugL: .03, shrugR: .03, look: at, lookAmt: .5 };
  const marks = { guard: GUARD };
  if (jab) {
    lead.push({ f, arm: gL, elbow: pole }, { f: f + 2, arm: [-.08, .15, .36], elbow: pole, ease: 'soft', bow: 0, live: 0 }, { f: f + 5, world: at, ease: 'in', bow: 0, elbow: [.4, -1, 0], drag: 0, max: .99 }, { f: f + 7, world: at, drag: 0, max: .99 }, { f: f + 12, arm: gL, elbow: pole, ease: 'out', bow: 0 });
    body.push({ f, v: G0 }, { f: f + 5, v: { ...G0, twist: -.38 * sx, lean: .15 }, ease: 'in' }, { f: f + 7, v: { ...G0, twist: -.38 * sx, lean: .15 } }, { f: f + 12, v: G0, ease: 'out' });
    marks.jab = f + 5; f += 15;
  }
  const HIT = f + 7;
  main.push({ f, arm: gR, elbow: pole }, { f: f + 3, arm: [.0, .2, .2], elbow: [.5, -.8, -.3], ease: 'soft', bow: 0, live: 0 }, { f: HIT, world: at, ease: 'in', bow: 0, elbow: [.55, -.8, 0], drag: 0, max: .99 }, { f: HIT + 2, world: at, drag: 0, max: .99 }, { f: HIT + 7, arm: gR, elbow: pole, ease: 'out', bow: 0 });
  lead.push({ f, arm: gL, elbow: pole }, { f: HIT, arm: [-.16, .2, .3], elbow: pole, ease: 'in', bow: 0 }, { f: HIT + 8, arm: gL, elbow: pole, ease: 'out', bow: 0 });
  body.push({ f, v: G0 }, { f: f + 3, v: { ...G0, twist: -.42 * sx, lean: .06 }, ease: 'soft' }, { f: HIT, v: { ...G0, twist: .42 * sx, lean: .2, spine: .08, ['shrug' + side]: .06 }, ease: 'in' }, { f: HIT + 2, v: { ...G0, twist: .44 * sx, lean: .2, spine: .08, ['shrug' + side]: .06 } }, { f: HIT + 8, v: G0, ease: 'out' });
  let end = HIT + 8;
  if (lower) { main.push({ f: end + 8, arm: gR, elbow: pole }, { f: end + 21, rest: true, ease: 'inout', bow: [.0, .0, .3], poleLead: 2 }); lead.push({ f: end + 9, arm: gL, elbow: pole }, { f: end + 23, rest: true, ease: 'inout', bow: [.0, .0, .3], poleLead: 2 }); body.push({ f: end + 8, v: G0 }, { f: end + 24, v: {}, ease: 'inout' }); end += 23; }
  return scaleF({ [side]: main, [o]: lead, body, marks: { ...marks, hit: HIT, back: HIT + 2, end }, frames: end }, tempo);
}

/**
 * A hand laid on someone's shoulder. It comes over the shoulder from above and lands softly, palm down (17 frames);
 * it stays there for as long as the hold, on the shoulder wherever the shoulder goes; `pats`: it lifts a hand's
 * thickness and comes down again; then it lifts off and goes home.
 * handOn(fig, { side, of: the other figure, spot = 'shoulder', spotSide: which of their shoulders, gap = 0 (metres:
 * a pauldron), hold = 50 (frames), pats = 2, lean = .06, turn = 0, tempo })
 * marks: on (it lands), pat1, pat2... (each landing), off (it leaves), end. Give the other body its answer with
 * pressed() at those marks.
 */
export function handOn(fig, { side = 'R', of, spot: name = 'shoulder', spotSide = 'L', gap = 0, hold = 50, pats = 2, lean = .06, turn = 0, tempo = 1 } = {}) {
  const sx = sgn(side), OVER = 13, ON = 17, hand = { palm: 'down' }, tgt = { spot: name, of, side: spotSide, gap };
  const keys = [{ f: 0, rest: true }, { f: OVER, ...tgt, off: [0, .09, 0], ease: 'inout', bow: .16, hand }, { f: ON, ...tgt, ease: 'land', bow: 0, hand, drag: 0 }];
  const marks = { on: ON }; let f = ON + Math.round(hold * (pats ? .4 : 1));
  keys.push({ f, ...tgt, hand, drag: 0 });
  for (let i = 0; i < pats; i++) { keys.push({ f: f + 4, ...tgt, off: [0, .055, 0], ease: 'soft', bow: 0, hand, drag: 0 }, { f: f + 7, ...tgt, ease: 'in', bow: 0, hand, drag: 0 }); marks['pat' + (i + 1)] = f + 7; f += 9; keys.push({ f, ...tgt, hand, drag: 0 }); }
  if (pats) { f = Math.max(f, ON + hold); keys.push({ f, ...tgt, hand, drag: 0 }); }
  keys.push({ f: f + 5, ...tgt, off: [0, .07, 0], ease: 'soft', bow: 0, hand }, { f: f + 19, rest: true, ease: 'inout', bow: .06, poleLead: 2 });
  const face = () => spot(of, 'nose', { by: fig }, V());
  const near = { lean, twist: .1 * sx + turn, ['shrug' + side]: .03, look: face, lookAmt: .75 };
  const body = [{ f: -6, v: {} }, { f: 0, v: { look: face, lookAmt: .75 }, ease: 'inout' }, { f: OVER, v: near, ease: 'inout' }, { f: f + 4, v: near }, { f: f + 19, v: { look: face, lookAmt: .6 }, ease: 'inout' }, { f: f + 30, v: {}, ease: 'inout' }];
  return scaleF({ [side]: keys, body, marks: { ...marks, off: f + 2, end: f + 19 }, frames: f + 19 }, tempo);
}
/**
 * The answer of a body a hand lands on: the shoulder dips and comes back. pressed(fig, { side: the shoulder, at:
 * [frames of each landing, from the gesture's start], weight = 1 }) -> a gesture with only a body track.
 */
export function pressed(fig, { side = 'L', at = [0], weight = 1 } = {}) {
  const sx = sgn(side), body = [{ f: at[0] - 1, v: {} }];
  at.forEach((f, i) => body.push({ f: f + 2, v: { tilt: -.035 * sx * weight * (i ? .6 : 1), spine: .02 * weight, ['shrug' + side]: -.03 * weight }, ease: 'out' }, { f: f + 8, v: { tilt: -.012 * sx * weight, ['shrug' + side]: -.012 * weight }, ease: 'inout' }));
  body.push({ f: at[at.length - 1] + 30, v: {}, ease: 'inout' });
  return { body, marks: {}, frames: at[at.length - 1] + 30 };
}

/**
 * Hands pressed together in prayer. Both come up in front of the body and meet flat in front of the breastbone, the
 * elbows out and down, the left a frame and a half behind the right (13 frames); the head bows after they meet (8);
 * the pose is held, living with the breath; the head comes up first, then the hands part and go home.
 * pray(fig, { hold = 50 (frames), bow = .3 (rad the head bows), high = 0 (1: the hands at the chin), tempo })
 * marks: met (the hands are together), bowed, up (the head is up again), parted, end.
 */
export function pray(fig, { hold = 50, bow = .3, high = 0, tempo = 1 } = {}) {
  const D = armDims(fig), MEET = 13, HEADUP = MEET + 8 + hold, PART = HEADUP + 7, END = PART + 22;
  const hand = { palm: 'in', fingers: [0, 1, .12] }, r = D.fist + .004;
  const arm = side => {
    const d = side === 'L' ? 1.5 : 0, tgt = { spot: 'sternum', side, off: [r, .02 + .2 * high, .1 - .04 * high], gap: 0 }, pole = [.8, -.6, .12];
    return [{ f: 0, rest: true }, { f: MEET + d, ...tgt, elbow: pole, hand, ease: 'inout', via: [.16, -.52, .56], drag: .5 }, { f: MEET + 6 + d, ...tgt, off: [r, .045 + .2 * high, .09 - .04 * high], elbow: pole, hand, ease: 'soft', bow: 0, drag: 0 },
      { f: PART + d, ...tgt, off: [r, .045 + .2 * high, .09 - .04 * high], elbow: pole, hand, drag: 0 }, { f: PART + 7 + d, arm: [.1, -.5, .52], elbow: 'down', ease: 'soft', bow: 0 }, { f: END + d, rest: true, ease: 'inout', bow: .04, poleLead: 2 }];
  };
  const down = { headPitch: -bow, spine: .08, lean: .03, shrugL: -.02, shrugR: -.02 };
  const body = [{ f: 0, v: {} }, { f: MEET, v: { headPitch: -.06, spine: .02 }, ease: 'inout' }, { f: MEET + 8, v: down, ease: 'inout' }, { f: HEADUP - 7, v: down }, { f: HEADUP, v: { headPitch: -.02, spine: .03 }, ease: 'inout' }, { f: END, v: {}, ease: 'inout' }];
  return scaleF({ R: arm('R'), L: arm('L'), body, marks: { met: MEET + 1.5, bowed: MEET + 8, up: HEADUP, parted: PART + 7, end: END + 1.5 }, frames: END + 1.5 }, tempo);
}

/**
 * Hands thrown over the head in fear. The shoulders jump first (2 frames), the hands fly up the front of the body
 * and land on the top of the head (6 frames, the right a frame ahead), the elbows come forward and in beside the
 * face, the head goes down between them; it is held, trembling; then the hands slide down to the temples for a look
 * out, and come down slowly.
 * cower(fig, { hold = 34 (frames), peek = 14 (frames of the look out; 0: none), tremble = 1, tempo })
 * marks: start, covered, peek, down (the hands start down), end.
 * The legs are the scene's: sink the stance under it (a crouch of a fifth of the body's height) on the same frames.
 */
export function cower(fig, { hold = 34, peek = 14, tremble = 1, tempo = 1 } = {}) {
  const UP = 7, PEEK = UP + hold, DOWN = PEEK + peek, END = DOWN + 20, sh = .006 * tremble;
  const arm = side => {
    const d0 = side === 'L' ? 1 : 0, hand = { palm: 'in' }, pole = [.6, .05, .8];
    const k = [{ f: d0, rest: true }, { f: UP + d0, spot: 'temple', side, off: [0, .1, .04], elbow: pole, hand, ease: 'out', via: [.1, .0, .6], drag: 1.2, shake: sh }, { f: PEEK + d0, spot: 'temple', side, off: [0, .1, .04], elbow: pole, hand, drag: 0, shake: sh }];
    if (peek) k.push({ f: PEEK + 6 + d0, spot: 'cheek', side, off: [0, .06, -.02], elbow: [.8, -.3, .5], hand, ease: 'inout', bow: 0, drag: 0, shake: sh * .5 }, { f: DOWN + d0, spot: 'cheek', side, off: [0, .06, -.02], elbow: [.8, -.3, .5], hand, drag: 0, shake: sh * .4 });
    k.push({ f: END + d0 * 2, rest: true, ease: 'inout', via: [.14, -.2, .5], poleLead: 2 });
    return k;
  };
  const cov = { spine: .16, lean: .07, headPitch: -.1, shrugL: .09, shrugR: .09, liftL: .03, liftR: .03, shake: .012 * tremble };
  const body = [{ f: -1, v: {} }, { f: 2, v: { shrugL: .09, shrugR: .09, spine: .08, headPitch: -.1 }, ease: 'out' }, { f: UP + 2, v: cov, ease: 'out' }, { f: PEEK, v: cov }];
  if (peek) body.push({ f: PEEK + 7, v: { ...cov, spine: .12, lean: .06, headPitch: .04, shake: .007 * tremble }, ease: 'inout' }, { f: DOWN, v: { ...cov, spine: .1, lean: .05, headPitch: .05, shake: .005 * tremble } });
  body.push({ f: END, v: { shrugL: .03, shrugR: .03, spine: .05 }, ease: 'inout' }, { f: END + 20, v: {}, ease: 'inout' });
  return scaleF({ R: arm('R'), L: arm('L'), body, marks: { start: 0, covered: UP + 1, peek: PEEK + 6, down: DOWN, end: END + 2 }, frames: END + 2 }, tempo);
}

/**
 * A hand over the eyes to look far: flat at the brow, palm down, the elbow out to the side and up; the head turns
 * slowly from side to side under it; the trunk leans a little toward what is looked at.
 * shade(fig, { side, at: what is looked at, hold = 40 (frames), scan = .2 (rad the head turns each way), tempo })
 * marks: up, down, end.
 */
export function shade(fig, { side = 'R', at = null, hold = 40, scan = .2, tempo = 1 } = {}) {
  const sx = sgn(side), UP = 11, DOWN = UP + hold, END = DOWN + 14, hand = { palm: 'down', fingers: 'in' }, pole = [1, -.2, .4];
  // (a block arm is short: a hand at the middle of the brow is at its full reach and the elbow has nowhere to go. The
  // hand goes to its own side of the brow and the shoulder comes up under it, so the elbow can stand out from the head.)
  const tgt = { spot: 'brow', off: [.2, -.05, .0], gap: 0 };
  const keys = [{ f: 0, rest: true }, { f: UP, ...tgt, elbow: pole, hand, ease: 'inout', via: [.22, -.12, .6], through: true }, { f: DOWN, ...tgt, elbow: pole, hand, drag: 0, through: true }, { f: END, rest: true, ease: 'inout', via: [.2, -.2, .56], poleLead: 2 }];
  const up = { lean: .07, spine: .03, ['shrug' + side]: .07, ['lift' + side]: .04, tilt: .03 * sx, look: at, lookAmt: 1 };
  const body = [{ f: -6, v: {} }, { f: 0, v: { look: at, lookAmt: 1 }, ease: 'inout' }, { f: UP, v: up, ease: 'inout' }];
  const n = Math.max(1, Math.round(hold / 20)); for (let i = 0; i < n; i++) body.push({ f: UP + (i + .5) * hold / n, v: { ...up, headYaw: (i % 2 ? -scan : scan), lean: .09 }, ease: 'soft' });
  body.push({ f: DOWN, v: up, ease: 'soft' }, { f: END + 6, v: {}, ease: 'inout' });
  return scaleF({ [side]: keys, body, marks: { up: UP, down: DOWN, end: END }, frames: END }, tempo);
}

/**
 * A fist raised over the head: it is drawn in by the shoulder (5 frames), driven up straight (3), held, pumped, and
 * brought down by folding. cheer(fig, { side, pumps = 2, hold = 16, tempo })   marks: up, down, end.
 */
export function cheer(fig, { side = 'R', pumps = 2, hold = 16, tempo = 1 } = {}) {
  const sx = sgn(side), IN = 6, UP = 10, top = [.14, .985, .06], cocked = [.12, .12, .2], lift = { ['lift' + side]: .05, ['shrug' + side]: .07 };
  const keys = [{ f: 0, rest: true }, { f: IN, arm: cocked, elbow: [.6, -.8, -.1], ease: 'inout', bow: [.0, .0, .2] }, { f: UP, arm: top, elbow: 'out', ease: 'in', bow: 0, drag: 0, max: .997 }];
  const body = [{ f: -2, v: {} }, { f: IN, v: { spine: .06, lean: .05, twist: -.1 * sx, headPitch: -.04 }, ease: 'inout' }, { f: UP, v: { ...lift, spine: -.07, lean: -.08, twist: .08 * sx, tilt: .05 * sx, headPitch: .22 }, ease: 'in' }];
  let f = UP + 6; keys.push({ f, arm: top, elbow: 'out', live: .005 });
  for (let i = 0; i < pumps; i++) { keys.push({ f: f + 4, arm: [.16, .66, .12], elbow: 'out', ease: 'soft', bow: 0 }, { f: f + 7, arm: top, elbow: 'out', ease: 'snap', bow: 0, drag: 0 }); body.push({ f: f + 4, v: { ...lift, ['lift' + side]: .02, spine: -.03, lean: -.04, tilt: .04 * sx, headPitch: .16 }, ease: 'soft' }, { f: f + 7, v: { ...lift, spine: -.07, lean: -.08, twist: .08 * sx, tilt: .05 * sx, headPitch: .22 }, ease: 'snap' }); f += 10; }
  const DOWN = f + hold; keys.push({ f: DOWN, arm: top, elbow: 'out', live: .005 }, { f: DOWN + 6, arm: [.2, .2, .24], elbow: [.7, -.6, -.1], ease: 'in', bow: 0 }, { f: DOWN + 17, rest: true, ease: 'out', bow: [.0, .0, .1], poleLead: 2 });
  body.push({ f: DOWN, v: { ...lift, spine: -.06, lean: -.07, twist: .08 * sx, tilt: .05 * sx, headPitch: .2 } }, { f: DOWN + 8, v: { spine: .02 }, ease: 'inout' }, { f: DOWN + 22, v: {}, ease: 'inout' });
  return scaleF({ [side]: keys, body, marks: { up: UP, down: DOWN, end: DOWN + 17 }, frames: DOWN + 17 }, tempo);
}

/**
 * A look at something: the head turns to it (and the eyes with it), is held there, and comes back. The head goes
 * before the hand in every gesture here; this is that turn by itself, for the one who watches.
 * look(fig, { at, hold = 40 (frames), amt = 1, turn = 0 (rad the trunk turns with it), into = 7, out = 10 })
 */
export function look(fig, { at, hold = 40, amt = 1, turn = 0, lean = 0, into = 7, out = 10 } = {}) {
  const v = { look: at, lookAmt: amt, twist: turn, lean };
  return { body: [{ f: 0, v: {} }, { f: into, v, ease: 'inout' }, { f: into + hold, v }, { f: into + hold + out, v: {}, ease: 'inout' }], marks: { on: into, off: into + hold, end: into + hold + out }, frames: into + hold + out };
}
/** An arm put straight into a key, or taken straight out of one, between two frames (across a cut): hold(P, t, side, key), release(P, t, side, key). */
export const hold = (P, t, side, key) => P.add(t - 1 / P.fps, { [side]: [{ f: 0, rest: true }, { f: 1, ...key, ease: 'linear', bow: 0, drag: 0 }] });
export const release = (P, t, side, key) => P.add(t - 1 / P.fps, { [side]: [{ f: 0, ...key }, { f: 1, rest: true, ease: 'linear', bow: 0, drag: 0 }] });

// ------------------------------------------------------------------ things that fly
/**
 * The flight of a thing thrown: flight(from, to, { time (s) | speed (m/s along the ground), g = 9.8 }) ->
 * { time, at(t, out) -> point (t seconds after it leaves the hand; it stops on `to`), velocity(t, out) }.
 */
export function flight(from, to, { time = null, speed = 9, g = 9.8 } = {}) {
  const a = worldOf(from, V()), b = worldOf(to, V()), T0 = time ?? Math.max(.15, Math.hypot(b.x - a.x, b.z - a.z) / speed);
  const v = V((b.x - a.x) / T0, (b.y - a.y) / T0 + .5 * g * T0, (b.z - a.z) / T0);
  return {
    time: T0, from: a, to: b,
    at: (t, out = V()) => { const k = clamp(t, 0, T0); return out.set(a.x + v.x * k, a.y + v.y * k - .5 * g * k * k, a.z + v.z * k); },
    velocity: (t, out = V()) => out.set(v.x, v.y - g * clamp(t, 0, T0), v.z),
  };
}
