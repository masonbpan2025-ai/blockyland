// Acrobatics for a film fight: the WHOLE BODY turned over, in the air or on the ground. cineActing.js poses a body that
// stays upright on its heading (a lean, a twist, a leap's legs); nothing there turns it over. This file does: a
// somersault backwards over a low cut or forwards over a man's head, a horizontal corkscrew with the blade carried along
// the body, a dive into a shoulder roll, a thrown body that rolls backwards and comes up on its feet, and the backbend
// from the knees that lets a blade or a body pass over. Read from a reference fight frame by frame
// (film/guides/tests/SWORD_FIGHT/duel/REFERENCE_STUDY.md, "Body moves, round 2"); first used by the sword-duel skill
// test (src/cinema/skillTests/swordDuelMoves.js).
//
// Every move is a function of TIME (seconds), so a film's clock can slow it or scrub it, and it is right on any paused
// frame: the body turns about its own middle (never about its feet), the middle goes on a thrown body's arc, the feet
// are on the ground at the take-off and at the landing in the poses the caller gives, and nothing of the body is left
// under the ground.
//
//   tumble(fig, { pitch, roll, spin, pivot, rest }, { floor })
//       after the figure is posed (ironFigure.poseFigure, the director's act): turn it about its middle.
//       pitch  radians about the body's right-hand axis: + the head goes BACK (a back somersault), - forward
//       spin   about its own long axis, head to foot (a corkscrew, a twist): + to its left, as a yaw
//       roll   about the axis out of its chest: + the head goes to its left (a cartwheel)
//              applied in the body in that order (spin, roll, pitch), then the heading the figure was posed with
//       pivot  the point that keeps its place: metres over the hip joint in the figure's own frame (0.3: the middle
//              of a tucked body), or [x, y, z] there
//       floor  the ground's height (option): the body is lifted until none of it is under (by `lift` of the way, 0-1: the
//              moves fade it out at a take-off and a landing, where the caller's own pose has the feet on the ground);
//              with rest (0-1) it is also let DOWN onto the ground by that much of the gap (a roll: the lowest of the
//              body is on the ground)
//   lowestOf(fig) -> y       the lowest corner of the rig's own boxes (trunk, head, limbs; not what it holds)
//
//   flip({ t0, air, from, to, yaw0, yaw1, apex, turns, back, q0, tuck, q1, by, ... })   a somersault in the air (the whole
//                                                                                       turn made in the first `by` of it)
//   barrel({ t0, air, from, to, yaw0, yaw1, apex, turns, dir, q0, flat, q1, via, ... })  flat in the air, turning about its length
//   roll({ t0, dur, from, to, yaw0, yawRoll, yaw1, back, q0, tuck, q1, apex, fly, ... })  off the feet, over on the ground, up
//       each -> { from, to, pose(t), place(t), up(t), top, events }
//       pose(t)   bare rig keys (the caller's q0 -> the move's middle pose -> the caller's q1) with x, z, yaw, `up` (metres
//                 over the ground it left: the caller adds its ground), airborne, and `tumble` for tumble() above
//       place(t)  { x, z }; up(t) metres; top: the time of the highest point; events: [{ t, kind: 'takeoff' | 'land' | 'roll' | 'up' }]
//   q0 and q1 are BARE rig keys (leg and knee angles, no stance): the body as it leaves the ground and as it meets it
//   again. Give the stance the body stood in, resolved to its joint angles, and the feet are where they were.
//
//   tucked(base, { k })      a tuck from bare keys: knees to the chest, the trunk curled, the chin in; arms as base has them
//   laidOut(base, { arch })  a body stretched flat: legs nearly straight and a little apart, the back arched
//   backbend(base, { depth, free, ... })       a STANCE pose (cineActing's: feet planted, `hips` moved): the knees folded
//                                              forward, the hips ahead, the trunk laid back level, the face up
//   backbendKeys(base, { lead, down, hold, up })  -> { start, keys: [{ f, pose, ease, name }], pose }: the bend as keys in
//                                              frames from the strike, as cineActing.dodge gives a dodge's
//   mixPose(a, b, k)         bare keys mixed (numbers and arrays; a key one pose lacks counts as 0)
import * as T from 'three';

const PI = Math.PI, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const span = (a, b, x) => (b > a ? clamp((x - a) / (b - a)) : x >= b ? 1 : 0);
/** 0-1 -> 0-1: k > 0 fastest in the middle (a tucked body turns faster), k < 0 slowest there (a body that hangs). */
const course = (u, k) => u - k * Math.sin(TAU * u) / TAU;
const arcUp = (u, apex) => 4 * apex * u * (1 - u);
/** How much of the floor's lift a move asks for: none as it leaves the ground and as it meets it (the poses stand there), all of it between. */
const lifted = (u, a = .2, b = .8) => ease(span(.04, a, u)) * (1 - ease(span(b, .97, u)));
const P2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function mixPose(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    if (Array.isArray(x) || Array.isArray(y)) {
      const X = Array.isArray(x) ? x : typeof x === 'number' ? [x] : [], Y = Array.isArray(y) ? y : typeof y === 'number' ? [y] : [], n = Math.max(X.length, Y.length);
      o[key] = Array.from({ length: n }, (_, i) => lerp(X[i] ?? 0, Y[i] ?? 0, k));
    } else if (typeof x === 'number' || typeof y === 'number') o[key] = lerp(typeof x === 'number' ? x : 0, typeof y === 'number' ? y : 0, k);
    else o[key] = k < .5 ? x ?? y : y ?? x;
  }
  return o;
}
const three = (q0, mid, q1, u, a, b) => (u < a ? mixPose(q0, mid, ease(u / a)) : u > b ? mixPose(mid, q1, ease((u - b) / (1 - b))) : mid);

// ------------------------------------------------------------------ the body's own boxes, and the turn
const BOXES = new WeakMap();
function boxesOf(fig) {
  let P = BOXES.get(fig); if (P) return P;
  const sp = fig.spec ?? {}, To = sp.torso, L = sp.leg, A = sp.arm; P = [];
  if (To?.size && fig.torso && fig.chest) { const w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35); P.push([fig.torso, -w, 0, -d, w, waist, d], [fig.chest, -w, 0, -d, w, To.size[1] - waist, d]); }
  if (fig.skull?.geometry) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push([fig.skull, ...g.boundingBox.min.toArray(), ...g.boundingBox.max.toArray()]); }
  else if (sp.head?.size && fig.head) { const h = sp.head.size; P.push([fig.head, -h[0] / 2, 0, -h[2] / 2, h[0] / 2, h[1], h[2] / 2]); }
  if (L?.size) { const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (fig.legJoint ?? L.joint ?? .5), toe = Math.max(ld, (L.foot?.size?.[2] ?? 0) - ld);
    for (const k of ['L', 'R']) { if (fig['leg' + k]) P.push([fig['leg' + k], -lw, -up, -ld, lw, 0, ld]); if (fig['shin' + k]) P.push([fig['shin' + k], -lw, -(L.size[1] - up), -toe, lw, 0, ld]); } }
  if (A?.size) { const aw = A.size[0] / 2, ad = A.size[2] / 2, up = A.size[1] * (fig.armJoint ?? A.joint ?? .5), hand = A.hand?.size?.[1] ?? 0;
    for (const k of ['L', 'R']) { if (fig['arm' + k]) P.push([fig['arm' + k], -aw, -up, -ad, aw, 0, ad]); if (fig['fore' + k]) P.push([fig['fore' + k], -aw, -(A.size[1] - up) - hand * .5, -ad, aw, 0, ad]); } }
  BOXES.set(fig, P); return P;
}
/** The lowest corner of the rig's boxes, in the world (the figure as it is posed now). */
export function lowestOf(fig) {
  fig.updateMatrixWorld(true); let low = Infinity;
  for (const [o, x0, y0, z0, x1, y1, z1] of boxesOf(fig)) { const e = o.matrixWorld.elements;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const wy = e[1] * x + e[5] * y + e[9] * z + e[13]; if (wy < low) low = wy; } }
  return low;
}
const _qa = new T.Quaternion(), _qb = new T.Quaternion(), _c = new T.Vector3(), _p = new T.Vector3();
const AX = new T.Vector3(1, 0, 0), AY = new T.Vector3(0, 1, 0), AZ = new T.Vector3(0, 0, 1);
export function tumble(fig, tb, { floor = null } = {}) {
  if (!tb) return fig;
  const { pitch = 0, roll = 0, spin = 0, pivot = .3, rest = 0, lift = 1 } = tb, yaw = fig.rotation.y;
  if (Array.isArray(pivot)) _c.set(pivot[0], pivot[1], pivot[2]); else _c.set(fig.hips.position.x, fig.hips.position.y + pivot, fig.hips.position.z);
  _c.multiply(fig.scale);
  _qa.setFromAxisAngle(AY, yaw);
  _p.copy(_c).applyQuaternion(_qa).add(fig.position);                 // where the pivot is, the figure upright on its heading
  if (pitch || roll || spin) {
    _qa.multiply(_qb.setFromAxisAngle(AX, pitch)).multiply(_qb.setFromAxisAngle(AZ, roll)).multiply(_qb.setFromAxisAngle(AY, spin));
    fig.quaternion.copy(_qa); fig.position.copy(_p).sub(_c.applyQuaternion(_qa));
  }
  if (floor !== null && (lift > 0 || rest > 0)) { const d = floor - lowestOf(fig); if (d > 0) fig.position.y += d * clamp(lift); else if (rest > 0) fig.position.y += d * clamp(rest); }
  return fig;
}

// ------------------------------------------------------------------ poses the moves pass through
export const tucked = (base, { k = 1 } = {}) => ({ ...base, crouch: 0, legL: 1.62 * k, kneeL: 2.2 * k, legLz: -.1, legR: 1.48 * k, kneeR: 2.05 * k, legRz: .1, lean: .36 * k, spine: .34 * k, twist: 0, tilt: 0, headPitch: .42 * k, headYaw: 0 });
export const laidOut = (base, { arch = .22, split = .3 } = {}) => ({ ...base, crouch: 0, legL: split * .7, kneeL: .2, legLz: -.14, legR: -split, kneeR: .5, legRz: .16, lean: -arch, spine: -arch * .6, twist: 0, tilt: 0, headPitch: -.2, headYaw: 0 });
export function backbend(base, { depth = 1, free = 'L', drop = .3, ahead = .16, back = 1.12, arm = true, extra = null } = {}) {
  const side = free === 'L' ? -1 : 1, h = base.hips ?? [0, 0, 0], k = Math.min(1, depth);
  return { ...base, hips: [h[0] ?? 0, lerp(h[1] ?? 0, ahead, k), lerp(h[2] ?? 0, drop, k) + (depth - k) * .1], lean: lerp(base.lean ?? 0, -back, depth), spine: -.16 * depth, twist: (base.twist ?? 0) * (1 - k), tilt: 0, headPitch: -.08 * depth, headYaw: 0,
    ...(arm ? { ['arm' + free]: [.25 * depth, side * 1.2 * depth], ['elbow' + free]: .3 } : {}), ...(extra ?? {}) };
}
export function backbendKeys(base, { lead = 3, down = 4, hold = 8, up = 7, into = base, ...o } = {}) {
  const bent = backbend(base, o), deep = backbend(base, { ...o, depth: (o.depth ?? 1) * 1.04 });
  return { start: -lead, pose: bent, keys: [{ f: -lead, pose: base }, { f: -lead + down, pose: bent, ease: 'out', name: 'bends back from the knees' },
    { f: -lead + down + hold, pose: deep, ease: 'smooth', name: 'under it' }, { f: -lead + down + hold + up, pose: into, ease: 'smooth', name: 'comes up' }] };
}

// ------------------------------------------------------------------ the moves
const done = (t0, t1, pose, place, up, top, events) => ({ from: t0, to: t1, pose, place: t => { const p = place(t); return { x: p[0], z: p[1] }; }, up, top, events });

/**
 * A somersault in the air: backwards (back: true; over a low cut, or a thrown body that turns its flight into one) or
 * forwards (over a man's head). The body leaves the ground at t0 as q0, is tucked from `fold[0]` to `fold[1]` of the way
 * (turning fastest there), opens, and meets the ground at t0 + air as q1, `turns` whole turns later. Its middle goes
 * from `from` to `to` ([x, z]) at an even speed on an arc `apex` metres high. yaw0 -> yaw1: the heading, turned between
 * `turn[0]` and `turn[1]` of the way (a half twist that lands it facing back). The whole turn is made in the first `by` of
 * the flight: the body is upright again, its legs under it, before its feet meet the ground. `drift` (1: an even speed
 * over the ground): over 1, the body goes UP first and makes most of its way late, u ** drift of it by u of the time: a
 * jump over a blade that is coming at its legs, which then carries on over the one who swung it (at an even speed it
 * would be through him before it was over his head).
 */
export function flip({ t0 = 0, air, from, to = from, yaw0 = 0, yaw1 = yaw0, apex = .8, turns = 1, back = true, q0, tuck = tucked(q0), q1 = q0, pivot = .3, fold = [.25, .68], quick = .45, by = .88, turn = [.45, .95], drift = 1 }) {
  const sign = back ? 1 : -1, at = t => clamp((t - t0) / air), go = u => u ** drift;
  const pose = t => { const u = at(t), p = P2(from, to, go(u));
    return { ...three(q0, tuck, q1, u, fold[0], fold[1]), x: p[0], z: p[1], yaw: lerp(yaw0, yaw1, ease(span(turn[0], turn[1], u))), up: arcUp(u, apex), airborne: u > 0 && u < 1,
      tumble: { pitch: sign * TAU * turns * course(span(0, by, u), quick), pivot, lift: lifted(u) } }; };
  return done(t0, t0 + air, pose, t => P2(from, to, go(at(t))), t => arcUp(at(t), apex), t0 + air / 2, [{ t: t0, kind: 'takeoff' }, { t: t0 + air, kind: 'land' }]);
}

/**
 * Flat in the air and turning about its own length: the body tips forward until it lies level (`lie` of a right angle,
 * reached at `level[0]` of the way and kept to `level[1]`), turns `turns` whole turns about its long axis between
 * `spins[0]` and `spins[1]` of the way (`dir` +1 to its left), slowest in the middle, where its back is to the ground
 * and its limbs are level (hang 0-1), and is upright again, its legs under it, by `stand` of the way: it drops the last
 * of it onto its feet as q1. The heading goes from yaw0 to yaw1 between `turn[0]` and `turn[1]` (a body that has gone
 * over someone lands facing back). `flat` is the body stretched (laidOut of q0 by default); what its arms and blade do
 * is the caller's, in q0, flat and q1. `via` (option): a pose passed through halfway from q0 to flat (a cut that goes
 * on round out to the side before the blade is laid back along the body: straight from the one to the other, joint by
 * joint, the blade would dip to the ground). `drift`: as flip's (over 1: up first, over the other late).
 */
export function barrel({ t0 = 0, air, from, to, yaw0 = 0, yaw1 = yaw0, apex = .9, turns = 1, dir = 1, q0, flat = laidOut(q0), q1 = q0, pivot = .3, level = [.2, .56], stand = .9, lie = .95, hang = .6, spins = [.14, .86], turn = [.6, .95], via = null, drift = 1 }) {
  const at = t => clamp((t - t0) / air), go = u => u ** drift;
  const pose = t => { const u = at(t), p = P2(from, to, go(u));
    const k = u < level[0] ? ease(span(level[0] * .3, level[0], u)) : u > level[1] ? 1 - ease(span(level[1], stand, u)) : 1; // (the legs are under it again by `stand` of the way: it drops the last of it upright, onto its feet)
    const h = level[0] / 2, body = via && u < level[0] ? (u < h ? mixPose(q0, via, ease(u / h)) : mixPose(via, flat, ease((u - h) / h))) : three(q0, flat, q1, u, level[0], level[1]);
    return { ...body, x: p[0], z: p[1], yaw: lerp(yaw0, yaw1, ease(span(turn[0], turn[1], u))), up: arcUp(u, apex), airborne: u > 0 && u < 1,
      tumble: { pitch: -(PI / 2) * lie * k, spin: dir * TAU * turns * course(span(spins[0], spins[1], u), -hang), pivot, lift: lifted(u) } }; };
  return done(t0, t0 + air, pose, t => P2(from, to, go(at(t))), t => arcUp(at(t), apex), t0 + air / 2, [{ t: t0, kind: 'takeoff' }, { t: t0 + air, kind: 'land' }]);
}

/**
 * Off the feet, over on the ground, and up: a dive into a shoulder roll (forwards), or a body thrown back that rolls
 * over its shoulders (back: true). It is in the air for the first `fly` of the time (an arc `apex` high), tucked from
 * `fold[0]` to `fold[1]`, and from the landing on the lowest of the body is ON the ground: it rolls, it does not float or
 * sink (tumble's floor and rest; the caller's play gives the floor). The way made over the ground follows the turn, so it
 * rolls and does not slide; `drive` > 1 puts more of the turn early (a dive is nearly over when it lands). The heading
 * goes from yaw0 to yawRoll (the way it rolls) over `face`, and to yaw1 over `out`, as it comes up as q1.
 */
export function roll({ t0 = 0, dur, from, to, yaw0 = 0, yawRoll = yaw0, yaw1 = yawRoll, back = false, turns = 1, q0, tuck = tucked(q0), q1 = q0, pivot = .3, apex = .25, fly = .3, fold = [.3, .78], drive = 1.4, face = [0, .18], out = [.75, 1] }) {
  const sign = back ? 1 : -1, at = t => clamp((t - t0) / dur), g = u => 1 - (1 - u) ** drive, way = u => lerp(u, g(u), .7);
  const up = u => (u < fly ? arcUp(u / fly, apex) : 0);
  const pose = t => { const u = at(t), p = P2(from, to, way(u));
    const yaw = u <= face[1] ? lerp(yaw0, yawRoll, ease(span(face[0], face[1], u))) : lerp(yawRoll, yaw1, ease(span(out[0], out[1], u)));
    return { ...three(q0, tuck, q1, u, fold[0], fold[1]), x: p[0], z: p[1], yaw, up: up(u), airborne: u > 0 && u < 1, rolling: u >= fly && u < 1,
      tumble: { pitch: sign * TAU * turns * g(u), pivot, rest: ease(span(fly * .45, fly, u)) * (1 - ease(span(out[0], .97, u))), lift: lifted(u, .2, out[0]) } }; };
  return done(t0, t0 + dur, pose, t => P2(from, to, way(at(t))), t => up(at(t)), t0 + dur * fly / 2,
    [{ t: t0, kind: 'takeoff' }, { t: t0 + dur * fly, kind: 'land' }, { t: t0 + dur * (fly + 1) / 2, kind: 'roll' }, { t: t0 + dur, kind: 'up' }]);
}
