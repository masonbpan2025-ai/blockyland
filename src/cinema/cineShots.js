// Shot grammar (film/guides/CAMERA_SHOTS.md, sections 10-16), re-exported by cineCamera.js. Every number is the reference
// trailer's, measured on full-size frames of outputs/references/pillager-invasion (the table in the guide's section 10):
//   frameFor(subject, { size, side, height, tilt, whole, weapon })   a lens for a figure's size in the picture, from a
//                                                    side and a height, with its weapon and its head inside the frame
//   framedShot({ pose, subject, keys })              a shot through several such frames
//   pushIn / truck / snapZoom                        the move every hold has (9% a second; a dolly; a crane)
//   travelCam(subjectAt, ...)                        beside a charge, at knee height, the ground streaming past
//   whipIn(cam, { at })                              the incoming shot opens mid-whip and settles in 11 frames
//   blowOrbit(center, { at })                        one shot through a blow: round the fighter, out for the raise, in on the strike
//   rackFocus(cam, { from, to, at })                 focus pulled from one face to another in 12 frames
//   wipeAcross(cam, { at })                          where something crosses the lens in 6 frames
//   timeRamp(keys) / slowMo({ from, to, rate })      the scene's clock slowed (slow motion: 1/15 for 53 frames), never caught up
//   smearOf(cam)                                     the shutter a whip asks of a renderer that draws one sample a frame (Theater)
//   sequence / flashMontage / paceOf                 a cut list at the reference's pace (median 1.2 s; four flashes of 9 frames)
//   inPicture / headSeen / auditCamera / judgeShot / judgeFilm   what film/scripts/check-film-camera.mjs measures, and its limits
// A camera is (t, k) -> { pos, look, fov, roll?, lens? }, a pure function of the film clock, like the rest of the director.
// Moves here are driven by t, never by the shot's k: the director eases k, so a move on k stands still at each cut.
import * as T from 'three';
import { eyePoint } from './cineFaceAct.js';

/** The films' letterbox: a bar of 38 px of 720 at the top and at the bottom (claudeDirector.js BAR): 5.3% each. */
export const LETTERBOX = 38 / 720;
const D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The axes of a camera { pos, look, roll }: roll is three's camera.rotateZ (positive: the horizon's right end drops). */
export function camAxes(c) {
  const fwd = c.look.clone().sub(c.pos).normalize();
  const up0 = Math.abs(fwd.y) > .99 ? V3(0, 0, 1) : V3(0, 1, 0);
  let right = new T.Vector3().crossVectors(fwd, up0).normalize(), up = new T.Vector3().crossVectors(right, fwd);
  if (c.roll) { const cs = Math.cos(c.roll), sn = Math.sin(c.roll), r = right.clone().multiplyScalar(cs).addScaledVector(up, sn); up = up.clone().multiplyScalar(cs).addScaledVector(right, -sn); right = r; }
  return { fwd, right, up };
}
/** A world point on the frame of camera c, roll included: { x, y } in -1..1 (y up), z metres in front of the lens. */
export function toScreen(c, p, aspect = 16 / 9, ax = camAxes(c)) {
  const d = p.clone().sub(c.pos), z = d.dot(ax.fwd), th = Math.tan((c.fov * D2R) / 2);
  return z <= .05 ? { x: NaN, y: NaN, z } : { x: d.dot(ax.right) / (z * th * aspect), y: d.dot(ax.up) / (z * th), z };
}
/** A three.js camera as { pos, look, fov, roll } (what a shot's cam returns), for measuring a drawn frame. */
export function poseOf(camera) {
  camera.updateMatrixWorld(true);
  const pos = camera.getWorldPosition(new T.Vector3()), fwd = camera.getWorldDirection(new T.Vector3());
  const right = V3(1, 0, 0).applyQuaternion(camera.getWorldQuaternion(new T.Quaternion())), level = Math.sqrt(Math.max(1e-9, 1 - fwd.y * fwd.y));
  return { pos, look: pos.clone().add(fwd), fov: camera.fov, roll: Math.asin(clamp(right.y / level, -1, 1)) };
}

const isFigure = s => !!(s && s.isObject3D && s.head);
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
function corners(root, out = []) {
  root.updateWorldMatrix(true, true);
  root.traverse(o => {
    if (!o.isMesh || !o.geometry || o.userData?.noFrame || !shownIn(o)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    for (let i = 0; i < 8; i++) out.push(V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld));
  });
  return out;
}
/**
 * What of a subject must be found in a picture, as world points, at the pose it is in now. A subject is a rigged figure
 * (anything with .head; its weapon is fig.props.weapon with fig.props.tip at its point), several figures, points
 * ([x, y, z] or Vector3), or an object already of this shape (tests):
 *   { figs: [{ name, feet, top, head: [...], face: [...], weapon: [root, tip] | null, looks?, eyes? }], whole: [...every corner of
 *     every mesh: weapon, cape and crest included], forward (the way it faces, level), height, ground, centre }
 * A mesh with userData.noFrame is left out (an aura, a shadow blob).
 */
export function subjectPoints(subject) {
  if (subject?.figs && subject.whole) return subject;
  const list = Array.isArray(subject) && typeof subject[0] !== 'number' ? subject : [subject];
  const figs = [], whole = [], fwd = V3(0, 0, 0);
  for (const s of list) {
    if (isFigure(s)) {
      s.updateWorldMatrix(true, true);
      const feet = s.getWorldPosition(new T.Vector3()), hh = s.spec?.head?.size?.[1] ?? .6, top = s.head.localToWorld(V3(0, hh, 0));
      const head = corners(s.head), face = [[-.18, .1], [.18, .1], [-.18, .87 * hh], [.18, .87 * hh]].map(([x, y]) => s.head.localToWorld(V3(x, y, -.25)));
      const w = s.props?.weapon && s.props?.tip && shownIn(s.props.weapon) ? [s.props.weapon.getWorldPosition(new T.Vector3()), s.props.tip.getWorldPosition(new T.Vector3())] : null;
      // the way the face looks, level (the head's -z); none for a head tipped right back or down (someone lying)
      const hd = s.head.getWorldDirection(new T.Vector3()).multiplyScalar(-1), looks = Math.abs(hd.y) < .7 ? V3(hd.x, 0, hd.z).normalize() : null;
      figs.push({ name: s.name, feet, top, head: head.length ? head : [top], face, weapon: w, looks, eyes: s.head.localToWorld(V3(0, .5 * hh, 0)) });
      corners(s, whole); whole.push(feet.clone());
      const d = s.getWorldDirection(new T.Vector3()); fwd.add(V3(-d.x, 0, -d.z));
    } else if (s) {
      const p = s.isVector3 ? s.clone() : s.isObject3D ? s.getWorldPosition(new T.Vector3()) : V3(s[0], s[1], s[2]);
      figs.push({ name: null, feet: p, top: p, head: [p], face: [p], weapon: null }); whole.push(p.clone());
    }
  }
  if (!figs.length) throw new Error('cineCamera: a subject with nothing in it');
  const ground = Math.min(...figs.map(f => f.feet.y)), height = Math.max(.01, Math.max(...figs.map(f => f.top.y)) - ground);
  const centre = figs.reduce((c, f) => c.add(f.feet).add(f.top), V3(0, 0, 0)).divideScalar(figs.length * 2);
  return { figs, whole, forward: fwd.lengthSq() > 1e-6 ? fwd.normalize() : V3(0, 0, -1), height, ground, centre };
}

/**
 * How a subject sits in the VISIBLE picture of camera c (the letterbox bars are not picture): coordinates 0..1 across
 * and 0..1 up. -> { size (the tallest figure, feet to the top of the head, as a share of the picture's height; over 1:
 * the frame cuts it), box [x0, y0, x1, y1] of everything (weapon, cape), out (how far that box runs past the picture,
 * as a share of it; 0: all inside), head { x, top, bottom, height }, headOut (the head's box past the picture),
 * faceIn (brows to chin inside), facing (the first figure's face against the lens: 1 straight at it, 0 in profile, -1 the
 * back of the head; null: no face), weapon (the share of the weapon's length inside the picture; null: none), behind }.
 */
export function inPicture(c, subject, { letterbox = LETTERBOX, aspect = 16 / 9 } = {}) {
  const S = subjectPoints(subject), ax = camAxes(c), vy = 1 - 2 * letterbox;
  const at = p => { const q = toScreen(c, p, aspect, ax); return q.z <= .05 ? null : [(q.x + 1) / 2, (q.y / vy + 1) / 2]; };
  const box = pts => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false; for (const p of pts) { const q = at(p); if (!q) { behind = true; continue; } x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return { b: [x0, y0, x1, y1], behind }; };
  const past = b => Math.max(0, -b[0], b[2] - 1, -b[1], b[3] - 1), inside = q => !!q && q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1;
  let size = 0, weapon = null, faceIn = true, headOut = 0, head = null, facing = null;
  for (const f of S.figs) {
    const a = at(f.top), b = at(f.feet); if (a && b) size = Math.max(size, Math.abs(a[1] - b[1]));
    const hb = box(f.head); headOut = Math.max(headOut, hb.behind ? 1 : past(hb.b)); head ??= { x: (hb.b[0] + hb.b[2]) / 2, top: hb.b[3], bottom: hb.b[1], height: hb.b[3] - hb.b[1] };
    if (!f.face.every(p => inside(at(p)))) faceIn = false;
    if (facing === null && f.looks && f.eyes) { const to = c.pos.clone().sub(f.eyes); to.y = 0; facing = to.lengthSq() > 1e-9 ? f.looks.dot(to.normalize()) : 1; }
    if (f.weapon) { let n = 0; for (let i = 0; i <= 24; i++) if (inside(at(f.weapon[0].clone().lerp(f.weapon[1], i / 24)))) n++; weapon = Math.min(weapon ?? 1, n / 25); }
  }
  const w = box(S.whole);
  return { size, box: w.b, out: w.behind ? 1 : past(w.b), head, headOut, faceIn, facing, weapon, behind: w.behind };
}

/** Lens heights by name, above the subject's feet, for a subject h high. Measured: a line-up and a run at the lens from
 *  below the knee (the far ground 88-93% down the frame), a charge from the knee, a hero from under the waist, a
 *  close-up from the chest looking up 10 degrees, a crowd from above the heads. Never the eye's height by default. */
export const LENS_HEIGHTS = { ground: () => .18, shin: h => .15 * h, knee: h => .28 * h, waist: h => .5 * h, chest: h => .7 * h, eye: h => .9 * h, over: h => 1.35 * h, high: h => 2.2 * h };
/** Sides of a subject, degrees round it from the way it faces (positive toward forward x up: a figure's sword hand). */
export const SIDES = { front: 0, frontRight: 40, right: 90, backRight: 140, back: 180, backLeft: -140, left: -90, frontLeft: -40 };

/**
 * A camera for a subject at a size, from a side and a height: frameFor(subject, options) -> { pos, look, fov, roll,
 * fit: { size, dist, weapon, headOut, out, short } }. The subject is read in the pose it is in now.
 *   size      the figure's share of the visible picture's height, feet to the top of the head (SHOT_KINDS has the
 *             reference's: 0.67 a line-up, 1.2 a low hero, 2.1 a close-up); over 1 the frame cuts the legs
 *   side      a name of SIDES or degrees round the subject from its front; facing: its yaw, when it is not a figure
 *   height    a name of LENS_HEIGHTS or metres above its feet
 *   tilt      Dutch tilt, degrees
 *   whole     true: every corner of the figure (weapon, cape, crest) inside the picture; the lens backs off until it is
 *   weapon    the share of each weapon's length, from the hand, that must be inside (reference: a third through a hold)
 *   x         where the subject's middle sits across the picture, -1 (left edge) .. 1; headroom: clear picture above
 *             the head as a share of its height (default: centred, or 0.12 when the frame cuts the legs)
 *   margin    clear picture kept round what must be inside (0.03)
 *   also      other figures or points that must be inside the picture too, head to feet (the men behind a hero whose
 *             raised sword tilts a low lens up: without it the bottom edge cuts them); the subject is still what is sized
 * `fit.short` says the size was not reached because `whole`, `weapon` or `also` asked for more room.
 */
export function frameFor(subject, { size = .75, side = 'front', height = 'waist', tilt = 0, fov = 40, whole = false, weapon = 0, x = 0, headroom = null, margin = .03, letterbox = LETTERBOX, aspect = 16 / 9, facing = null, near = .5, far = 160, also = null } = {}) {
  const S = subjectPoints(subject), vy = 1 - 2 * letterbox, th = Math.tan(fov * D2R / 2);
  const f = facing === null ? S.forward : V3(-Math.sin(facing), 0, -Math.cos(facing)), r = new T.Vector3().crossVectors(f, V3(0, 1, 0));
  const a = (typeof side === 'string' ? SIDES[side] : side) * D2R;
  if (!Number.isFinite(a)) throw new Error(`cineCamera.frameFor: unknown side "${side}"`);
  const dir = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(r, Math.sin(a)).normalize();
  const lift = typeof height === 'string' ? LENS_HEIGHTS[height]?.(S.height) : height;
  if (!Number.isFinite(lift)) throw new Error(`cineCamera.frameFor: unknown height "${height}"`);
  const cuts = size > 1 - 2 * margin;                       // the frame cuts the legs: the head and what it holds are kept
  const body = S.figs.flatMap(g => (cuts ? [g.top, ...g.head] : [g.top, g.feet, ...g.head]));
  const held = S.figs.flatMap(g => (g.weapon && weapon > 0 ? [g.weapon[0], g.weapon[0].clone().lerp(g.weapon[1], Math.min(1, weapon))] : []));
  // also: other figures or points that must be inside the picture too, head to feet (his men behind a hero), without being sized or centred
  const others = also ? subjectPoints(also).figs.flatMap(g => [g.top, g.feet, ...g.head]) : [];
  const need = [...(whole ? S.whole : [...body, ...held]), ...others];
  const X = 1 - 2 * margin, Y = vy * (1 - 2 * margin);
  const ndcBox = (c, pts, ax) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, z = 0, n = 0; for (const p of pts) { const q = toScreen(c, p, aspect, ax); if (q.z <= .05) return null; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); z += q.z; n++; } return { x0, y0, x1, y1, z: z / n }; };
  const at = D => {
    const c = { pos: V3(S.centre.x + dir.x * D, S.ground + lift, S.centre.z + dir.z * D), look: S.centre.clone(), fov, roll: tilt * D2R };
    let ok = false;
    for (let i = 0; i < 8; i++) {
      const ax = camAxes(c), b = ndcBox(c, body, ax), n = ndcBox(c, need, ax); if (!b || !n) return { c, ok: false };
      // the body's middle at x; its head `headroom` under the top, else centred (when it is cut: 12% under the top)
      const room = headroom ?? (cuts ? .12 : null);
      let dx = (b.x0 + b.x1) / 2 - x, dy = room === null ? (b.y0 + b.y1) / 2 : b.y1 - vy * (1 - 2 * room);
      // ... moved the least that brings what must be inside into the picture
      const wide = n.x1 - n.x0 <= 2 * X + 1e-4, tall = n.y1 - n.y0 <= 2 * Y + 1e-4;
      if (wide) { if (n.x1 - dx > X) dx = n.x1 - X; else if (n.x0 - dx < -X) dx = n.x0 + X; } else dx = (n.x0 + n.x1) / 2;
      if (tall) { if (n.y1 - dy > Y) dy = n.y1 - Y; else if (n.y0 - dy < -Y) dy = n.y0 + Y; } else dy = n.y1 - Y;
      ok = wide && tall;
      if (Math.abs(dx) < 2e-4 && Math.abs(dy) < 2e-4) break;
      c.look.addScaledVector(ax.right, dx * th * aspect * b.z).addScaledVector(ax.up, dy * th * b.z);
    }
    return { c, ok };
  };
  const sizeOf = c => inPicture(c, S, { letterbox, aspect }).size;
  let lo = near, hi = far;
  for (let i = 0; i < 40; i++) { const mid = Math.sqrt(lo * hi); if (sizeOf(at(mid).c) > size) lo = mid; else hi = mid; }
  let D = Math.sqrt(lo * hi), got = at(D), short = false;
  if (!got.ok) { short = true; lo = D; hi = far; for (let i = 0; i < 40; i++) { const mid = Math.sqrt(lo * hi); if (at(mid).ok) hi = mid; else lo = mid; } D = hi; got = at(D); }
  const m = inPicture(got.c, S, { letterbox, aspect });
  return { ...got.c, fit: { size: m.size, dist: D, weapon: m.weapon, headOut: m.headOut, out: m.out, short } };
}

/**
 * A shot through framed keys: framedShot({ pose, subject, keys: [{ t, at?, ...frameFor options }], ease }) -> cam(t).
 * `pose(t)` puts the subject as it stands at film time t (the scene's director); each key is solved once, here, so the
 * camera is a pure function of t. A key frames the pose of time `t` and the lens is there at `at` (default t: give an
 * earlier `at` so the lens arrives before a fast move it frames, as an operator who knows what is coming does).
 * Between keys the lens travels on a smooth step, or at an even speed with ease: false (a subject that travels at an
 * even speed itself: a runner, with a key every 7 frames); outside them it holds the nearest key: wrap it in pushIn or
 * truck (a hold with no move is a still). cam.keys has each key's { t, of, c } with c.fit to read.
 */
export function framedShot({ pose = null, subject, keys, ease = true }) {
  const K = keys.map(({ t, at = t, ...o }) => { pose?.(t); return { t: at, of: t, c: frameFor(typeof subject === 'function' ? subject(t) : subject, o) }; }).sort((a, b) => a.t - b.t);
  const cam = t => {
    let i = K.findLastIndex(k => t >= k.t); if (i < 0) i = 0;
    const a = K[i].c, b = K[Math.min(K.length - 1, i + 1)].c, s = i + 1 < K.length ? (ease ? smooth(K[i].t, K[i + 1].t, t) : clamp((t - K[i].t) / (K[i + 1].t - K[i].t))) : 0;
    return { pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, s), fov: lerp(a.fov, b.fov, s), roll: lerp(a.roll ?? 0, b.roll ?? 0, s) };
  };
  cam.keys = K;
  return cam;
}

/**
 * The move a held shot always has. pushIn: the subject grows `rate` of its size a second from the shot's first frame
 * (reference: 9% a second on the two-shot, 8% on a close-up), with an optional arc (degrees a second round the look
 * point) and rise (m/s). No ease: a move that starts from rest is a locked frame on the cut. `from`: the shot's start.
 */
export function pushIn(cam, { from = 0, rate = .08, arc = 0, rise = 0 } = {}) {
  return (t, k) => {
    const c = cam(t, k), dt = t - from, off = c.pos.clone().sub(c.look).divideScalar(Math.max(.2, 1 + rate * dt));
    if (arc) off.applyAxisAngle(V3(0, 1, 0), arc * D2R * dt);
    const pos = c.look.clone().add(off); pos.y += rise * dt;
    return { ...c, pos };
  };
}
/**
 * A dolly or a crane at a steady speed from the shot's first frame: `across` m/s to the lens's right, `up` m/s, `along`
 * m/s forward (level). pan 1: the look travels with the lens (a dolly past a line-up: reference 11.6% of the frame's
 * width a second); pan 0: the lens keeps looking at the same point (a crane over a crowd: 2.5% of the height a second).
 */
export function truck(cam, { from = 0, across = 0, up = 0, along = 0, pan = 1 } = {}) {
  return (t, k) => {
    const c = cam(t, k), dt = t - from, ax = camAxes({ pos: c.pos, look: c.look }), level = V3(ax.fwd.x, 0, ax.fwd.z).normalize();
    const off = ax.right.multiplyScalar(across * dt).add(V3(0, up * dt, 0)).addScaledVector(level, along * dt);
    return { ...c, pos: c.pos.clone().add(off), look: c.look.clone().addScaledVector(off, pan) };
  };
}
/** A snap zoom inside a shot: `by` of the picture tighter over `frames` frames from `at`, and it stays (reference shot
 *  27: 15% in 2 frames, 10 frames after the cut). */
export function snapZoom(cam, { at, by = .15, frames = 2, fps = 30 } = {}) {
  return (t, k) => { const c = cam(t, k), s = clamp((t - at) / (frames / fps)); return s <= 0 ? c : { ...c, fov: 2 * Math.atan(Math.tan(c.fov * D2R / 2) / (1 + by * s)) / D2R }; };
}

/**
 * Beside a charge, travelling with it (reference shot 12, 25.4-28.9 s): the lens at knee height, level, square to the
 * way they run; the runners hold their place in the frame while the ground and the background stream past (53% of the
 * frame's width a second). subjectAt(t) -> { x, z } (a cineGait route sample); its heading is read from the path, and
 * the stride's own bounce never reaches the lens (section 4, tracking stability).
 *   side 1 / -1   the runners' right / left;  dist  metres off their line;  height  the lens above `ground`
 *   ahead         metres the lens is ahead of the subject at `from`;  gain  m/s the lens gains on them (they slip back
 *                 through the frame: reference 3-12% of the width a second, the lens a little faster than the charge)
 *   pull          m/s the lens draws away from their line;  lookUp  the height it looks at;  tilt  Dutch, degrees
 *   aim           0: square across their line; 1: at the subject itself (from ahead: a three-quarter front, a run at the lens)
 */
export function travelCam(subjectAt, { side = 1, dist = 6, height = .5, ground = 0, lookUp = 1.0, ahead = 0, gain = .5, pull = 0, aim = 0, lookAhead = 0, from = 0, fov = 40, tilt = 0, over = .25 } = {}) {
  return t => {
    // the subject's place as the mean of seven samples over half a second: a stride's wobble (3 Hz) does not reach the lens
    const a = subjectAt(t - over), c = subjectAt(t + over); let px = 0, pz = 0;
    for (let i = -3; i <= 3; i++) { const p = i === -3 ? a : i === 3 ? c : subjectAt(t + over * i / 3); px += p.x / 7; pz += p.z / 7; }
    const vx = c.x - a.x, vz = c.z - a.z, sp = Math.hypot(vx, vz) || 1, fx = vx / sp, fz = vz / sp;
    const s = ahead + gain * (t - from), d = dist + pull * (t - from), rx = -fz * side, rz = fx * side, q = s * (1 - aim) + lookAhead; // lookAhead: metres along the run the lens looks past the subject's feet (a runner's head is 0.4 m ahead of them)
    // aim 0: the lens looks square across their line (they slip through the frame as it gains on them);
    // aim 1: it looks at the subject itself (from ahead of it: a three-quarter front; with dist near 0: straight back at a run that comes at the lens)
    return { pos: V3(px + fx * s + rx * d, ground + height, pz + fz * s + rz * d), look: V3(px + fx * q, ground + lookUp, pz + fz * q), fov, roll: tilt * D2R };
  };
}

/**
 * A whip-pan cut. The cut sits on the FIRST frame of the whip (reference 8.10 s: the outgoing shot is sharp to its
 * last frame, the incoming one opens already smeared): wrap the incoming shot's camera, and for `frames` frames (11)
 * from the cut at `at` it arrives from `pan` degrees to the side (and `up` degrees above, `pull` of the way in toward
 * what it looks at, `roll` degrees over), fastest on the first frame and settled on the last. The cinematic renderer's
 * shutter smears it. A whip inside a shot (4-5 frames) is claudeDirector's whipCam(camA, camB, t0, 5 / 30).
 */
export function whipIn(cam, { at, frames = 11, fps = 30, pan = 50, up = 0, pull = 0, roll = 0, from = null, hold = 1 } = {}) {
  const dur = frames / fps;
  // from: what the cut LANDS on (reference 8.10 s: a face that fills the frame, head 90% of the picture's height, readable
  // on the first frame; then the lens whips out from it for 12 frames). A camera (t, k) -> pose (a framedShot close-up),
  // or a figure (framed as a close-up: its head 60% of the picture's height and more). The lens is on it, sharp, for
  // `hold` frames (1), then whips to `cam` in `frames`, fastest in the middle. Without `from` a whip lands wherever `pan`
  // degrees to the side happens to be: an empty field for the frames a viewer reads first (round 01, CS-05).
  if (from) {
    const start = typeof from === 'function' ? from : () => frameFor(from, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 8, fov: 30 });
    const t0 = at + hold / fps;
    return Object.assign((t, k) => {
      const b = cam(t, k); if (t >= t0 + dur) return b;
      const a = start(t, k), u = clamp((t - t0) / dur), s = u * u * (3 - 2 * u);
      return { ...(s < .5 ? a : b), pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, s), fov: lerp(a.fov, b.fov, s), roll: lerp(a.roll ?? 0, b.roll ?? 0, s) };
    }, { whip: { from: t0, to: t0 + dur } }); // (.whip: the frames that are the whip's own: whipSmear)
  }
  return Object.assign((t, k) => {
    const c = cam(t, k), u = (t - at) / dur; if (u >= 1) return c;
    const e = (1 - clamp(u)) ** 3, off = c.look.clone().sub(c.pos);
    const pos = pull ? c.pos.clone().addScaledVector(off, pull * e) : c.pos.clone();
    off.applyAxisAngle(V3(0, 1, 0), pan * D2R * e);
    if (up) off.applyAxisAngle(new T.Vector3().crossVectors(off, V3(0, 1, 0)).normalize(), up * D2R * e);
    return { ...c, pos, look: pos.clone().add(off), roll: (c.roll ?? 0) + roll * D2R * e };
  }, { whip: { from: at, to: at + dur } });
}
/** (2026-11-27) A whip between two fights is short: 5-8 frames (herobrine-revenge 2:05.800-.967: 5; 2:10.000-.233, riding an axe's swing: 8), against the trailer's 11. */
export const FIGHT_WHIP = 6;
/** whipIn at a fight's length: fightWhip(cam, { at, from, ... }) is whipIn(cam, { frames: 6, ... }). */
export const fightWhip = (cam, o = {}) => whipIn(cam, { frames: FIGHT_WHIP, ...o });

/**
 * One shot through a blow, as the reference films it (shot 19, 38.5-40.5 s): the lens goes round the fighter while she
 * turns and gathers (66 degrees in 10 frames: 200 degrees a second, a Dutch tilt of 10-14 degrees unwinding to level),
 * whips out in 4 frames to a wide at ground level for the top of the raise (her 40% of the frame, the whole weapon
 * inside it, the one she strikes in the frame too), and whips in with the 3 frames of the strike. It never stops: it
 * drifts `drift` degrees a second through every hold.
 *   center(t) -> the fighter's place ({ x, y, z } or Vector3: her feet), target(t) -> the one struck (or omit)
 *   at: the contact; orbit: [frames before the contact it starts, ends] (26, 16); out: [13, 9]; into: [3, -1]
 *   a0: degrees, where the lens starts (0: on +z of her, 90: on +x); sweep: degrees it goes round (66; negative: the other way)
 *   near / wide / tight: metres from her in the orbit, for the raise, after the strike; h / low / h1: lens heights above center.y
 *   lookUp / lookWide: the height looked at (above center.y) close in and in the wide; from: when the drift starts
 * With a `target`, say where the lens STARTS by `side` and the bearing is solved from the line of attack, whichever way
 * the fight faces in the world (round 01 gave a world angle by hand and filmed the back of her head for 62 frames):
 *   side: a name of SIDES or degrees round the fighter from the line to the one she strikes ('frontLeft': her face to
 *         the lens, on the side away from a right-hander's weapon). The orbit then ENDS square to the attack, on the
 *         same side: she is in profile at the top of the raise (the reference: f1184-1192). `sweep` is solved; a0 is not read.
 *   swing: degrees more the lens goes round her WITH the strike, over `into` (the reference: 65-75 degrees in 5 frames,
 *         f1193-1198, to behind her shoulder), rising to `h1` (give 2.2-2.6 m: over her head, looking down 35-40 degrees
 *         at the blade on the shield). 0 (the default): the lens comes in from where it was, as before.
 *   square: how far round from her front the orbit ends, degrees (90: square to the attack, a pure profile; 76 keeps a
 *         two-handed raise's near arm off her face and is still "profile": the face within 0.25 of side-on).
 *   clear: the lens is never nearer than this to the one struck (1 m): it is pushed out round him.
 */
export function blowOrbit(center, { at, fps = 30, orbit = [26, 16], out = [13, 9], into = [3, -1], a0 = 0, sweep = 66, near = 2.6, wide = 6.8, tight = 3.2, h = .7, low = .2, h1 = .9, fov = 42, tilt = 12, drift = 14, lookUp = 1.25, lookWide = 1.6, target = null, from = at - 2, side = null, swing = 0, clear = 1, square = 90 } = {}) {
  const f = n => at - n / fps, P = p => (p?.isVector3 ? p : V3(p.x, p.y ?? 0, p.z));
  const sideDeg = side === null ? null : typeof side === 'string' ? SIDES[side] : side;
  if (side !== null && !Number.isFinite(sideDeg)) throw new Error(`cineCamera.blowOrbit: unknown side "${side}"`);
  if (side !== null && !target) throw new Error('cineCamera.blowOrbit: side is measured from the line of attack: give target');
  return t => {
    const c = P(center(t)), g = target ? P(target(t)) : c;
    const ko = smooth(f(orbit[0]), f(orbit[1]), t), kw = smooth(f(out[0]), f(out[1]), t), ki = smooth(f(into[0]), f(into[1]), t);
    let A0 = a0, sw = sweep;
    if (sideDeg !== null) { // the bearing of the line of attack, the start `side` degrees off it, the orbit ending in profile on the same side
      const line = Math.atan2(g.x - c.x, g.z - c.z) / D2R, sgn = Math.sign(sideDeg) || -1, end = line - sgn * square;
      A0 = line - sideDeg; sw = end - A0 - drift * (f(out[1]) - from) * Math.sign(end - A0 || 1); // (the drift goes on: square to the attack as the wide is reached, the top of the raise)
    }
    const turn = Math.sign(sw || 1), a = (A0 + sw * ko + drift * (t - from) * turn + swing * ki * turn) * D2R;
    const r = lerp(lerp(near, wide, kw), tight, ki), y = lerp(lerp(h, low, kw), h1, ki);
    const mid = c.clone().lerp(g, .5 * kw + .35 * ki * (1 - kw) + .15 * ki * kw);
    const pos = V3(c.x + Math.sin(a) * r, c.y + y, c.z + Math.cos(a) * r);
    if (target && clear > 0) { const dx = pos.x - g.x, dz = pos.z - g.z, d = Math.hypot(dx, dz); if (d < clear) { const k = d > 1e-3 ? clear / d : 0; pos.x = g.x + (d > 1e-3 ? dx * k : clear); pos.z = g.z + dz * k; } }
    return { pos, look: V3(mid.x, c.y + lerp(lerp(lookUp, lookWide, kw), lookUp * .85, ki), mid.z), fov, roll: tilt * D2R * (1 - ko) };
  };
}

const rackPoint = p => {
  if (p.face && p.head) return eyePoint(p);
  if (p.isObject3D) {
    const point = (p.head ?? p).getWorldPosition(new T.Vector3());
    if (p.head) point.y += .3 * (p.scale?.x ?? 1);
    return point;
  }
  return p.isVector3 ? p : V3(...p);
};
/**
 * A rack focus: the lens's focus pulled from one subject to another (a figure: its head; a point; a function of t) in
 * `frames` frames (12) from `at`. Reference shot 1: the near face sharp at 0.80 s, soft by 1.30 s, and the pull is over
 * 2-6 frames BEFORE the far figure acts (the eye is taken there first). fstop: the lens for the shot (the near subject
 * must be visibly soft after it: try 1.4-2.2 on a close shot). The focus is a distance, so a look rig leaves it alone.
 */
export function rackFocus(cam, { from, to, at, frames = 12, fps = 30, fstop = null } = {}) {
  return (t, k) => {
    const c = cam(t, k), s = smooth(at, at + frames / fps, t);
    const a = typeof from === 'function' ? from(t) : from, b = typeof to === 'function' ? to(t) : to;
    const A = rackPoint(a), B = rackPoint(b), axis = c.look.clone().sub(c.pos).normalize();
    const dA = A.clone().sub(c.pos).dot(axis), dB = B.clone().sub(c.pos).dot(axis), focus = lerp(dA, dB, s);
    // (the director keeps the face at each end sharp on the posed frame and pulls between the two: cineFocus.js rackLens, B-54)
    const rack = { from: [a?.head ? a : A], to: [b?.head ? b : B], s, ends: [dA, dB] };
    return { ...c, lens: { ...(c.lens ?? {}), ...(fstop ? { fstop } : {}), focus, focusIntent: 'rack', rack } };
  };
}

/**
 * A foreground wipe: where to put something (a runner, a banner, a shield) so that it crosses the lens of `cam` in
 * `frames` frames (6: reference 38.47-38.63 s) starting at `at`, `dist` metres in front of it (1-2 m: it is a blur),
 * from the left (from -1) or the right (1), `y` up the frame (-1..1), `half` its own half-width in metres.
 * -> t => ({ on, u, pos }): on while it is crossing. It covers the cut it starts on; keep it under 9 frames.
 */
export function wipeAcross(cam, { at, frames = 6, fps = 30, dist = 1.3, from = -1, y = -.3, half = .4, aspect = 16 / 9 } = {}) {
  return t => {
    const u = (t - at) / (frames / fps), c = cam(t, clamp(u)), ax = camAxes(c), th = Math.tan(c.fov * D2R / 2), w = th * aspect * dist + half;
    return { on: u >= 0 && u <= 1, u, pos: c.pos.clone().addScaledVector(ax.fwd, dist).addScaledVector(ax.right, from * w * (1 - 2 * clamp(u))).addScaledVector(ax.up, y * th * dist) };
  };
}

// ------------------------------------------------------------------------------------------------- slow motion
/**
 * The scene's clock on a ramp of rates: slow motion. timeRamp(keys) -> warp(t): film time -> scene time. Unlike hitStop
 * (cineCamera.js: a freeze of 2-4 frames that catches up) the time lost is never made up: the film runs longer than
 * the action, and everything after it in the scene happens later on the film's clock.
 *   keys: [{ t (film time), rate (scene seconds a film second from here: 1 full speed, 1/15 the reference's slow
 *           motion), cut?: true (the rate steps here, on a cut, instead of ramping from the key before),
 *           back?: scene seconds the clock jumps back at this key (the cut that shows the release again) }]
 * Before the first key the rate is 1 and the scene clock is the film's; between two keys the rate goes from one to the
 * next geometrically (halving or doubling takes the same time anywhere on the ramp: a ramp from 1/12 to full speed in
 * 20 frames does not sit at "nearly full speed" for most of them); after the last key it keeps that key's rate (make it 1
 * to come back to full speed; a shot that cuts away while slow, as the reference's does, never does).
 *   warp(t)            the scene's time at film time t
 *   warp.rate(t)       the rate at t
 *   warp.film(s)       the last film time at which the scene's clock reads s: where a sound or a cut for a scene event goes
 *   warp.lost(t)       film seconds spent beyond the scene's own (how much later everything after is)
 * WHAT READS THE SCENE CLOCK: every body (pose it with warp(t)), what flies (an arrow, a thrown thing), particles and
 * trails that are functions of time, a hit-stop (give hitStop the scene time), an acting face's beats inside the slow
 * stretch (a blink there would last 15 times as long: no blink in it). WHAT STAYS ON THE FILM CLOCK: the camera's own
 * move (the reference's lens pushes in 5-6% a FILM second through its slow motion), the cut list, the look, and sound:
 * a cue goes at warp.film(event); what sounds inside the slow stretch is stretched and lower (a whoosh 15 times as long
 * an octave or two down), never the full-speed effect played at its scene time. A cloth or debris bake (cineBake.js) is
 * simulated over film time: it does not slow (a cape keeps flapping at full speed), so keep baked cloth out of a slow shot.
 */
export function timeRamp(keys) {
  if (!keys?.length) { const id = t => t; id.rate = () => 1; id.film = s => s; id.lost = () => 0; id.keys = []; return id; }
  const K = [...keys].sort((a, b) => a.t - b.t).map(k => ({ t: k.t, rate: k.rate, cut: !!k.cut, back: k.back ?? 0 }));
  for (const k of K) if (!(k.rate > 0)) throw new Error('cineCamera.timeRamp: a rate must be over 0 (a freeze is hitStop)');
  // segment i runs from K[i].t to K[i + 1].t, its rate from r0 to r1 (r1 = r0 when the next key is a cut: the step is there)
  const seg = i => { const a = K[i], b = K[i + 1]; return { r0: a.rate, r1: b ? (b.cut ? a.rate : b.rate) : a.rate, len: b ? b.t - a.t : Infinity }; };
  const area = (r0, r1, len, u) => (Math.abs(r1 - r0) < 1e-12 || !Number.isFinite(len) ? r0 * u : r0 * len * ((r1 / r0) ** (u / len) - 1) / Math.log(r1 / r0));
  let s = K[0].t; // scene time on reaching each key, before its jump back
  K.forEach((k, i) => { if (i > 0) { const g = seg(i - 1); s = K[i - 1].s + area(g.r0, g.r1, g.len, g.len); } k.s = s - k.back; });
  // before the first key: full speed up to it, unless that key ramps (no `cut`): then the ramp has nothing to start from, so it steps
  const at = t => { let i = -1; for (let j = 0; j < K.length; j++) if (t >= K[j].t) i = j; return i; };
  const warp = t => { const i = at(t); if (i < 0) return t; const g = seg(i); return K[i].s + area(g.r0, g.r1, g.len, t - K[i].t); };
  warp.rate = t => { const i = at(t); if (i < 0) return 1; const g = seg(i); return Number.isFinite(g.len) && g.r1 !== g.r0 ? g.r0 * (g.r1 / g.r0) ** ((t - K[i].t) / g.len) : g.r0; };
  warp.film = sc => {
    for (let i = K.length - 1; i >= 0; i--) {
      const g = seg(i), end = Number.isFinite(g.len) ? K[i].s + area(g.r0, g.r1, g.len, g.len) : Infinity;
      if (sc < K[i].s - 1e-12 || sc > end) continue;
      if (!Number.isFinite(g.len)) return K[i].t + (sc - K[i].s) / g.r0;
      let lo = 0, hi = g.len; for (let n = 0; n < 50; n++) { const m = (lo + hi) / 2; if (K[i].s + area(g.r0, g.r1, g.len, m) < sc) lo = m; else hi = m; }
      return K[i].t + (lo + hi) / 2;
    }
    return sc; // before the first key
  };
  warp.lost = t => t - warp(t);
  warp.keys = K;
  return warp;
}
/**
 * Slow motion over one stretch of a scene: slowMo({ from, to, rate, rate1, back, ease, out, fps }) -> a timeRamp.
 * The reference (shot 35, 55.73-57.47 s): a hard cut into 53 frames at about 1/15 (1/18 at first, 1/12 at the end: a
 * mild ramp up), the action taken back to the release at the cut, and never back to full speed inside the shot.
 *   from, to     film times of the slow stretch (53 frames: to = from + 53 / fps)
 *   rate, rate1  the rate at `from` and at `to` (1/18 and 1/12; one number: constant)
 *   back         scene seconds the clock goes back at `from` (the cut shows again what the last shot showed at speed)
 *   ease         frames over which the rate comes down before `from` (0: it steps, on a cut)
 *   out          frames after `to` over which it returns to full speed (null: it stays slow; cut away, or go on with
 *                your own keys through timeRamp)
 */
export function slowMo({ from, to, rate = 1 / 18, rate1 = 1 / 12, back = 0, ease = 0, out = null, fps = 30 } = {}) {
  if (typeof rate1 !== 'number') rate1 = rate;
  const keys = [];
  if (ease > 0) keys.push({ t: from - ease / fps, rate: 1 }, { t: from, rate, back }); else keys.push({ t: from, rate, cut: true, back });
  keys.push({ t: to, rate: rate1 });
  if (out !== null) keys.push(out > 0 ? { t: to + out / fps, rate: 1 } : { t: to + 1e-6, rate: 1, cut: true });
  return timeRamp(keys);
}

/**
 * The shutter a camera asks for: smearOf(cam, { samples, flow }) -> t => samples wanted for the frame at t (0: none).
 * A renderer that draws one sample a frame (Theater Mode's Cinema preset) has no shutter, so a whip there is a run of
 * sharp frames (round 01, CS-06). A shot that carries `smear: smearOf(cam)` is drawn with `samples` shutter samples on
 * the frames in which its own lens moves the picture more than `flow` picture heights a second (a whip: several), and
 * with the renderer's own count on every other frame (cineTheater.js reads shot.smear; a film with none is drawn as before).
 * A number instead of a camera: any function t => samples (a release: the arrow's first 3 frames).
 */
export function smearOf(cam, { samples = 5, flow = 1, fps = 30, aspect = 16 / 9, from = -Infinity, to = Infinity } = {}) {
  return t => {
    if (t < from || t > to) return 0; // (2026-11-27: a window; whipSmear gives a whip's own)
    const a = cam(t - .5 / fps, 0), b = cam(t + .5 / fps, 0); if (!a?.pos || !b?.pos) return 0;
    const far = a.pos.clone().addScaledVector(camAxes(a).fwd, 8), p = toScreen(a, far, aspect), q = toScreen(b, far, aspect);
    if (!(q.z > .05)) return samples;
    const grow = Math.abs(Math.log((p.z * Math.tan(a.fov * D2R / 2)) / (q.z * Math.tan(b.fov * D2R / 2))));
    return (Math.hypot((q.x - p.x) * aspect, q.y - p.y) / 2 + grow / 2) * fps >= flow ? samples : 0;
  };
}

/**
 * (2026-11-27) THE SMEAR OF A WHIP, ON THE WHIP'S OWN FRAMES ONLY. A shot's `smear` is asked on every frame of the shot,
 * and a bare smearOf(cam) answers for every frame on which the lens moves the picture fast: a kick on a contact, a lens
 * that goes with a struck man, a snap zoom. In Theater Mode that drew a blow's contact frame as five ghosts (sword-fight
 * round 02). whipSmear(cam, { from, to, pad = 1 (frames), ...smearOf's options }) -> t => samples, 0 outside the window:
 * [from, to] in film seconds, or, left out, the window the camera itself carries (whipIn and fightWhip mark theirs as
 * cam.whip; a wrapper that keeps it, such as cineCamera.impactCam, passes it on). It throws when there is no window to
 * use: say one. smearOf(cam) itself is unchanged (films that carry it bare are drawn as before); it now also takes
 * from / to. Use whipSmear for every shot with a blow in it.
 */
export function whipSmear(cam, { from = null, to = null, pad = 1, fps = 30, ...o } = {}) {
  const a = from ?? cam?.whip?.from, b = to ?? cam?.whip?.to;
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('cineCamera.whipSmear: no window: give { from, to } or a camera made by whipIn');
  return smearOf(cam, { fps, ...o, from: a - pad / fps, to: b + pad / fps });
}
/**
 * (2026-11-27) BOTH SHARP: a lens for two. A look's own lens (cineLook.js) is focused on one subject and opens until
 * the background is soft: in a two-shot seen three-quarter one face is a metre nearer than the other, and one of them
 * (or, focused between, both) goes soft (sword-fight round 01: "the sword between them is sharp and both men are
 * soft"). twoSharp(cam, a, b, { soft = .7, min = 2, max = 22 }) -> the camera with its own lens ({ fstop, focus }, which
 * a look leaves alone): focused where the two are equally out of focus (1/d = the mean of 1/depth), and stopped down
 * until neither is blurred by more than `soft` pixels of radius at 1080 lines. a, b: figures (their heads), points, or
 * t => Vector3. A face 1.5 m from the lens beside one 3.5 m away asks for f/6.6; two faces at 4 and 5 m for f/2.
 * (B-52, 2026-12-18) Only one of the two in the picture (the other behind the lens or off its edge): the lens is
 * focused on that one, stopped down only until its face (`depth` deep) is sharp. Counting the other one put the focus
 * between a close face and a point behind the lens, at f/22 (episode 2 clip 2: the runner's close-up soft for 1.5 s).
 */
export function twoSharp(cam, a, b, { soft = .7, min = 2, max = 22, up = .3, depth = .25, aspect = 16 / 9, edge = 1.15 } = {}) {
  const at = (o, t) => (typeof o === 'function' ? o(t) : o?.isVector3 ? o : Array.isArray(o) ? V3(o[0], o[1], o[2]) : o?.head ? (o.updateMatrixWorld?.(true), o.head.localToWorld(V3(0, up, 0))) : o?.getWorldPosition ? o.getWorldPosition(new T.Vector3()) : null);
  return Object.assign((t, k) => {
    const c = cam(t, k), A = at(a, t), B = at(b, t); if (!A || !B) return c;
    const fwd = c.look.clone().sub(c.pos).normalize(), tan = Math.tan(c.fov * D2R / 2), stop = (n, f) => clamp((12 / tan) * (540 / tan) * Math.abs(1 / n - 1 / f) / (4000 * soft), min, max);
    const focusTargets = [a?.head ? a : A, b?.head ? b : B];
    const right = Math.abs(fwd.y) > .999 ? V3(1, 0, 0) : fwd.clone().cross(V3(0, 1, 0)).normalize(), upv = right.clone().cross(fwd);
    const seen = P => { const r = P.clone().sub(c.pos), z = r.dot(fwd); return z > .3 && Math.abs(r.dot(upv) / z) <= tan * edge && Math.abs(r.dot(right) / z) <= tan * aspect * edge; };
    const sA = seen(A), sB = seen(B);
    if (sA !== sB) {   // the face's front and back as the two: focused between them, each within `soft`
      const z = (sA ? A : B).clone().sub(c.pos).dot(fwd), n = Math.max(.3, z - depth / 2), f = z + depth / 2;
      return { ...c, lens: { fstop: +stop(n, f).toFixed(2), focus: c.pos.clone().addScaledVector(fwd, 2 / (1 / n + 1 / f)), focusTargets } };
    }
    const z1 = Math.max(.3, A.clone().sub(c.pos).dot(fwd)), z2 = Math.max(.3, B.clone().sub(c.pos).dot(fwd));
    const d = 2 / (1 / z1 + 1 / z2), fstop = stop(z1, z2);
    return { ...c, lens: { fstop: +fstop.toFixed(2), focus: c.pos.clone().addScaledVector(fwd, d), focusTargets } };
  }, cam?.whip ? { whip: cam.whip } : {});
}

// ------------------------------------------------------------------------------------------------- the cut list
const snap = (t, fps) => Math.round(t * fps) / fps;
/** A cut list from lengths: sequence(start, [{ len (seconds) | frames, ...shot }]) -> shots with `at`, on whole frames; .end */
export function sequence(start, parts, { fps = 30 } = {}) {
  let t = snap(start, fps); const out = [];
  for (const { len, frames, ...shot } of parts) { out.push({ ...shot, at: +t.toFixed(4) }); t = snap(t + (frames !== undefined ? frames / fps : len), fps); }
  out.end = +t.toFixed(4);
  return out;
}
/**
 * A flash montage (reference 54.03-55.23 s): each shot exactly `frames` frames (9), one action each that ENDS on the
 * cut, the subject on the other side of the frame and a different ground behind it each time. -> shots with `at`
 * and flash: true; .end. At least three in a run: one 0.3 s shot alone reads as a glitch.
 */
export function flashMontage(start, flashes, { frames = 9, fps = 30 } = {}) {
  if (flashes.length < 3) throw new Error('cineCamera.flashMontage: a montage is three flashes or more');
  return sequence(start, flashes.map(s => ({ ...s, frames, flash: true })), { fps });
}

/**
 * The reference's pace (cuts.txt: 35 shots in 56.8 s): median 1.2 s; 17% of the shots are holds of 2.4 s or more; the
 * longest single set-up is 3.83 s; the shortest shot outside the flash montage is 0.47 s; the montage is four shots of
 * 9 frames. A scene cut at this pace keeps: median 0.8-1.4 s, holds at most a quarter of the shots, no set-up over
 * 4 s, nothing under 0.4 s but a run of three or more flashes.
 */
export const TRAILER_PACE = { median: [.8, 1.4], hold: 2.4, holds: .25, max: 4, min: .4, flash: [.25, .35], run: 3 };
/**
 * (2026-11-27) THE PACE OF A SWORD FIGHT SEEN CLOSE (one pair, blow by blow), from the two sword-fight references:
 * herobrine-revenge 1:55-2:20, about 32 shots in 25 s, and herobrine-vs-steve 1:00-1:15, about 22 in 15 s. Inside the
 * fighting a shot is 8-25 frames (0.3-0.8 s) and holds ONE action; 8 frames is the least (shots of 8-11 frames are
 * common there and do not read as glitches, because each is one action); one wide of 1.5-2.5 s places everyone; a
 * hold over 1.5 s is for the entrance, the slow motion on the blow that decides and the man on the ground. It is two
 * to five times faster than the battle row of the guide's section 3 (1.5-2.5 s, measured on the pillager trailer): that
 * row is for a battle seen whole, this one for a pair seen close. paceOf(shots, { pace: FIGHT_PACE }).
 */
export const FIGHT_PACE = { median: [.3, .8], hold: 1.5, holds: .25, max: 2.5, min: 8 / 30 - 1e-3, flash: [.25, .35], run: 3 };
/** paceOf([{ at, end?, name }], { end }) -> { lengths, median, mean, holds (share), longest, problems: [{ kind: 'pace', t, what }] } */
export function paceOf(shots, { end = shots.end, pace = TRAILER_PACE } = {}) {
  const L = shots.map((s, i) => ({ name: s.name, at: s.at, len: +((s.end ?? shots[i + 1]?.at ?? end) - s.at).toFixed(3) }));
  const lens = L.map(s => s.len), med = median(lens), mean = lens.reduce((a, b) => a + b, 0) / (lens.length || 1), problems = [];
  const isFlash = l => l >= pace.flash[0] && l <= pace.flash[1];
  const holds = L.filter(s => s.len >= pace.hold).length / (L.length || 1);
  if (med > pace.median[1] || med < pace.median[0]) problems.push({ kind: 'pace', t: L[0]?.at ?? 0, what: `the shots' median is ${med.toFixed(2)} s (the reference: 1.2; want ${pace.median[0]}-${pace.median[1]})` });
  if (holds > pace.holds) problems.push({ kind: 'pace', t: L[0]?.at ?? 0, what: `${Math.round(holds * 100)}% of the shots are holds of ${pace.hold} s or more (the reference: 17%; at most ${pace.holds * 100}%)` });
  L.forEach((s, i) => {
    if (s.len > pace.max) problems.push({ kind: 'pace', t: s.at, what: `shot "${s.name}" runs ${s.len} s (the reference's longest set-up: 3.83 s; cut, or whip to a new set-up inside it and declare it)` });
    if (s.len < pace.min) {
      let a = i, b = i; while (a > 0 && isFlash(L[a - 1].len)) a--; while (b < L.length - 1 && isFlash(L[b + 1].len)) b++;
      if (!isFlash(s.len) || b - a + 1 < pace.run) problems.push({ kind: 'pace', t: s.at, what: `shot "${s.name}" runs ${s.len} s (under ${pace.min} s is a glitch unless it is one of ${pace.run} or more flashes of 9 frames)` });
    }
  });
  return { lengths: lens, median: med, mean: +mean.toFixed(3), holds: +holds.toFixed(3), longest: Math.max(0, ...lens), problems };
}

// ------------------------------------------------------------------------------------------------- shot kinds and their limits
/**
 * The reference's shots as kinds: what frameFor is given (size, height, tilt), and what the check holds a shot of
 * that kind to (ranges: [min, max]; facing: the least the face is turned to the lens, as a cosine: a close-up, a
 * two-shot and a hero are about a face). size: the subject's share of the visible picture's height, feet to head top;
 * lens: the lens's height above the subject's feet as a share of the subject's height; tilt: degrees of Dutch;
 * whole: the whole figure, weapon included, stays inside the picture; weapon: the share of a weapon kept in.
 */
export const SHOT_KINDS = {
  // shot 11 (24.73-25.27): helmet to chin 52% of the frame, tilt 10-13 degrees, from the chest looking up, push 8% a second, 16 frames
  closeUp: { ref: '11', size: 2.1, height: 'chest', tilt: 10, fov: 30, limits: { size: [1.5, 3.2], lens: [.35, .8], tilt: [6, 25], facing: .3 } },
  // shot 1 (0.67-4.5): a two-shot from under the chins, push 9% a second, a rack of 12 frames, level
  twoShot: { ref: '1', size: 1.6, height: 'waist', tilt: 0, fov: 34, limits: { size: [1.0, 3.2], lens: [.1, .8], tilt: [0, 6], facing: .3 } },
  // shot 16 (34.33-35.6): the body 1.2-1.45 frames high, cut at the thigh, helmet 12% down, from under the waist, the sword in the frame
  lowHero: { ref: '16', size: 1.2, height: 'knee', tilt: 5, fov: 46, weapon: 1 / 3, limits: { size: [.95, 1.6], lens: [0, .5], tilt: [0, 14], weapon: 1 / 3, facing: .3 } },
  // shot 7 (12.97-15.8): whole figures 67-68% of the height, the lens below the knee, level, a dolly of 11.6% of the width a second
  lineUp: { ref: '7', size: .67, height: 'shin', tilt: 0, fov: 36, whole: true, limits: { size: [.5, .8], lens: [0, .28], tilt: [0, 3], whole: true } },
  // shot 8 (15.8-19.6): from above the heads, the front rank cut at the thigh, level, a crane of 2.5% of the height a second
  crowdHold: { ref: '8', size: 1.0, height: 'over', tilt: 0, fov: 40, limits: { size: [.5, 1.6], lens: [1.05, 4], tilt: [0, 3] } },
  // shot 12 (25.4-28.9): runners 30-37% (60% close in), the lens at the knee, level in the wide, travelling with them
  travel: { ref: '12', size: .36, height: 'knee', tilt: 0, fov: 40, limits: { size: [.25, .7], lens: [0, .45], tilt: [0, 12] } },
  // shot 17 (35.6-36.67): at ground level, 10-12 degrees over, the runner grows to 86% of the height
  runAtLens: { ref: '17', size: .86, height: 'ground', tilt: 11, fov: 34, limits: { peak: [.75, 1.3], lens: [0, .25], tilt: [6, 25] } },
  // shot 19 (38.47-40.53): 46% in the air, 120% in the orbit, 40% with the whole weapon in at the top of the raise; 14 degrees unwinding to 0
  // (her face is to the lens through the leap and the landing, f1154-1168, she is in profile at the top of the raise, f1184-1192, and the
  //  lens is behind her only after the strike: before: the share of the frames before the contact with her face on the lens's side)
  blow: { ref: '19', size: .4, height: 'ground', tilt: 12, fov: 42, whole: true, limits: { lens: [0, .6], peakTilt: [8, 25], facing: -1, before: .6 } },
  // shots 31-34: heads 40-50% of the height, 9 frames
  // (a wide, a close-up, a medium, a close-up: 0.5, 2.1, 1.0, 1.8; each readable on its first frame)
  flash: { ref: '31-34', size: 1.7, height: 'chest', tilt: 6, fov: 34, limits: { size: [.4, 3.2] } },
  // shot 35 (55.23-57.47), the archer. Its close-up: bow fist a third of the picture's height, the arrow 44% of its width, one eye over
  // the arrow, level, the lens creeping in 15% a second; the release on the 11th frame at full draw, the cut 5 frames after it
  archerDraw: { ref: '35 (close-up)', size: 2.6, height: 'chest', tilt: 0, fov: 30, limits: { peak: [1.6, 4.2], tilt: [0, 6] } },
  // ... and its wide in slow motion: the archer 63% of the height growing to 72%, in the left third, the arrow in the picture on every frame
  arrowSlow: { ref: '35 (wide)', size: .62, height: 'chest', tilt: 0, fov: 30, limits: { tilt: [0, 6] } },
  // anything else: only the rules every shot keeps
  free: { ref: '', size: .75, height: 'waist', tilt: 0, fov: 40, limits: {} },
};
/** frameFor's options for a kind of shot: frameFor(fig, { ...shotKind('lowHero'), side: 'frontLeft' }). */
export function shotKind(name) { const k = SHOT_KINDS[name]; if (!k) throw new Error(`cineCamera: no shot kind "${name}"`); const { ref, limits, ...o } = k; return o; }

/**
 * The limits of film/scripts/check-film-camera.mjs, each the reference's number (CAMERA_SHOTS.md section 10):
 *   flow       every shot moves: the slowest camera measured (shot 8's crane) moves the picture 2.5% of its height a
 *              second at the subject; under 2% a shot is a still
 *   dead       frames in a row in which the picture moves under 0.5% a second (a move eased to rest at a cut)
 *   faceRun    frames in a row a subject's brows-to-chin may be outside the picture (2: a whip); crown: how much of a
 *              head may be past the picture in a shot that is not a close-up
 *   weapon     the share of a weapon kept inside the picture through a hold (a third); weaponRun: frames it may be less
 *   hidden     the share of the head that must be seen past the figure's own body and the others; hiddenRun: frames
 *   out        how far the whole figure may run past the picture in a shot that shows it whole
 *   facing     the least a subject's face is turned to the lens over a shot (the median; a cosine): -0.35 is the back of
 *              a head (check-film-framing.mjs's limit); a kind about a face asks for 0.3 (within 72 degrees of the lens)
 *   low        the share of a scene's shots filmed from below lowBelow (0.35) of the subject's height (the reference's low
 *              shots are at the ground, the shin or the knee: 0.05-0.3; "under the waist" let a lens at 0.5 count)
 *   dutch      ... with 8 degrees of tilt or more (reference: 6 of 35 at least); maxTilt: NOTES.md's 25 degrees
 *   whipFlow   a whip-in is smeared on its first frames (the picture moves more than its own height a second) and has
 *              settled whipSettle (14) frames after the cut (reference: 12)
 *   weaponTop  the share of a weapon inside the picture on the frames a plan's weaponAt: [from, to] names (the top of a
 *              raise: the reference's shot 16 has the whole sword in for the 12 frames it is up, the tip 3% under the edge)
 *   firstFacing / firstSeen   a shot of flashFrames (12) frames or fewer is read on its first frame: the face within 72
 *              degrees of the lens and 0.6 of the head seen (the reference's four flashes are each readable on frame 1)
 *   whipHead   a whip that lands ON something (plan.whipOn): a head this share of the picture's height on frame 1 or 2
 *   apart      two flashes side by side differ this much in size (the reference: a wide, a close-up, a medium, a close-up)
 *   slowRate   a slow motion's rate (the reference: 1/18 at first, 1/12 at the end; the limits leave a frame's rounding)
 *   drawHold / drawAfter   frames a release comes after its close-up begins (the reference: 10 at full draw) and before
 *              its cut (5)
 *   overHead   the lens's height, as a share of the striker's, that a blow's swing reaches after the contact (plan.over)
 */
export const CAMERA_LIMITS = { flow: .02, dead: .005, deadRun: 8, faceRun: 2, crown: .12, weapon: 1 / 3, weaponRun: 2, hidden: .5, hiddenRun: 4, out: .02, outRun: 2, facing: -.35, low: .4, lowBelow: .35, dutch: .15, dutchFrom: 8, maxTilt: 25, whipFlow: 1, whipSettle: 14,
  weaponTop: .95, flashFrames: 12, firstFacing: .3, firstSeen: .6, whipHead: .6, apart: .3, slowRate: [1 / 20, 1 / 11], drawHold: 8, drawAfter: 3, overHead: 1.3 };

const runOf = (frames, bad) => { let best = 0, run = 0, at = null, t0 = null; for (const f of frames) { if (bad(f)) { if (!run) t0 = f.t; run++; if (run > best) { best = run; at = t0; } } else run = 0; } return { n: best, t: at }; };
/**
 * One shot's frames as numbers: summarise([{ t, flow, speed, tilt, lens, size, faceIn, facing, headOut, headSeen, weapon, out }])
 * -> { flow (median, picture heights a second), tilt (median, degrees, unsigned), peakTilt, lens (median), size (median),
 *      peak (largest size), dead / faceOut / weaponOut / hidden / boxOut: { n frames in a row, t }, crown, first, settle }
 */
export function summarise(frames, L = CAMERA_LIMITS) {
  const num = k => frames.map(f => f[k]).filter(Number.isFinite);
  return {
    frames: frames.length, flow: median(num('flow')), speed: median(num('speed')), tilt: median(num('tilt').map(Math.abs)), peakTilt: Math.max(0, ...num('tilt').map(Math.abs)), lens: num('lens').length ? median(num('lens')) : NaN, size: median(num('size')), peak: Math.max(0, ...num('size')), facing: num('facing').length ? median(num('facing')) : NaN,
    dead: runOf(frames, f => Number.isFinite(f.flow) && f.flow < L.dead), faceOut: runOf(frames, f => f.faceIn === false), crown: Math.max(0, ...num('headOut')),
    weaponOut: runOf(frames, f => f.weapon !== null && f.weapon !== undefined && f.weapon < L.weapon - 1e-9), hidden: runOf(frames, f => f.headSeen !== null && f.headSeen !== undefined && f.headSeen < L.hidden), boxOut: runOf(frames, f => Number.isFinite(f.out) && f.out > L.out),
    weaponTop: runOf(frames, f => f.weaponTop !== null && f.weaponTop !== undefined && f.weaponTop < L.weaponTop - 1e-9), frame1: frames[0] ? { facing: frames[0].facing, headSeen: frames[0].headSeen, size: frames[0].size } : null,
    headIn2: Math.max(0, ...frames.slice(0, 2).map(f => f.headH).filter(Number.isFinite)),
    before: (pre => (pre.length ? pre.filter(f => f.facing > 0).length / pre.length : NaN))(frames.filter(f => f.pre && Number.isFinite(f.facing))), over: (post => (post.length ? Math.max(...post.map(f => f.lens)) : NaN))(frames.filter(f => f.post && Number.isFinite(f.lens))),
    first: frames.slice(0, 2).map(f => f.flow).filter(Number.isFinite), settle: (rest => frames.findIndex((f, i) => i > 0 && frames.slice(i, i + 3).every(g => !(g.flow > rest))))(Math.max(.5, 1.5 * median(frames.slice(frames.length >> 1).map(f => f.flow).filter(Number.isFinite)))), // (a shot that goes on travelling after its whip: settled is back at its own speed)
  };
}
/**
 * The faults of one shot from its summary: judgeShot(summary, { kind, subject, weapon?, whole?, whip?, back?, lets?: [] })
 * -> [{ kind, what }]. `kind` is a name of SHOT_KINDS (default 'free'); weapon: true asks for the weapon in the picture
 * (a kind may ask already); whole: true for the whole figure; whip: true for a shot that opens with a whip-in; back: the
 * subject is filmed from behind on purpose; lets: kinds of fault this shot is allowed (say why in the film);
 * subject: false for a shot with no figure to measure.
 */
export function judgeShot(s, plan = {}, L = CAMERA_LIMITS) {
  const kind = SHOT_KINDS[plan.kind ?? 'free'], lim = kind?.limits ?? {}, out = [], lets = new Set(plan.lets ?? []);
  if (!kind) return [{ kind: 'plan', what: `no shot kind "${plan.kind}"` }];
  const add = (k, what) => { if (!lets.has(k)) out.push({ kind: k, what }); }, pct = x => `${(x * 100).toFixed(1)}%`, within = (x, [a, b]) => x >= a - 1e-9 && x <= b + 1e-9;
  if (s.flow < L.flow) add('still', `a locked camera: the picture moves ${pct(s.flow)} of its height a second (the reference's slowest camera: 2.5%; push in, dolly or crane)`);
  else if (s.dead.n >= L.deadRun) add('dead', `${s.dead.n} frames in a row with the camera at rest from ${s.dead.t?.toFixed(2)} s (a move eased to a stop: drive it from t, not from the shot's eased k)`);
  if (s.peakTilt > L.maxTilt) add('tilt', `a Dutch tilt of ${s.peakTilt.toFixed(0)} degrees (the reference: 10-25)`);
  if (lim.tilt && !within(s.tilt, lim.tilt)) add('tilt', `${plan.kind}: a tilt of ${s.tilt.toFixed(1)} degrees (the reference's shot ${kind.ref}: ${lim.tilt[0]}-${lim.tilt[1]})`);
  if (lim.peakTilt && !within(s.peakTilt, lim.peakTilt)) add('tilt', `${plan.kind}: the tilt reaches ${s.peakTilt.toFixed(1)} degrees (the reference's shot ${kind.ref}: ${lim.peakTilt[0]}-${lim.peakTilt[1]})`);
  if (plan.subject !== false) {
    // a film's own range for a shot of any kind (a 'free' shot has no limits but these): size: [min, max], lens: [min, max]
    if (plan.size && !within(s.size, plan.size)) add('size', `the subject is ${pct(s.size)} of the picture's height (this shot's own range: ${pct(plan.size[0])}-${pct(plan.size[1])})`);
    if (plan.lens && Number.isFinite(s.lens) && !within(s.lens, plan.lens)) add('height', `the lens is at ${s.lens.toFixed(2)} of the subject's height (this shot's own range: ${plan.lens[0]}-${plan.lens[1]})`);
    if (lim.lens && Number.isFinite(s.lens) && !within(s.lens, lim.lens)) add('height', `${plan.kind}: the lens is at ${s.lens.toFixed(2)} of the subject's height (the reference's shot ${kind.ref}: ${lim.lens[0]}-${lim.lens[1]})`);
    if (lim.size && !within(s.size, lim.size)) add('size', `${plan.kind}: the subject is ${pct(s.size)} of the picture's height (the reference's shot ${kind.ref}: ${pct(lim.size[0])}-${pct(lim.size[1])})`);
    if (lim.peak && !within(s.peak, lim.peak)) add('size', `${plan.kind}: the subject reaches ${pct(s.peak)} of the picture's height (the reference's shot ${kind.ref}: ${pct(lim.peak[0])}-${pct(lim.peak[1])})`);
    if (s.faceOut.n > L.faceRun && !plan.back) add('face-out', `the subject's face is outside the picture for ${s.faceOut.n} frames from ${s.faceOut.t?.toFixed(2)} s (the letterbox counted)`);
    else if (s.crown > L.crown && s.size < 1.5 && !plan.back) add('crown', `the top of the subject's head runs ${pct(s.crown)} past the picture (headgear and the letterbox counted)`);
    if (!plan.back && Number.isFinite(s.facing) && s.facing < (lim.facing ?? L.facing)) add('face-away', `the subject's face is turned ${Math.round(Math.acos(Math.max(-1, Math.min(1, s.facing))) * 180 / Math.PI)} degrees from the lens${lim.facing !== undefined ? ` (${plan.kind}: a shot about a face, within 72 degrees)` : ' (the back of a head)'}; put the lens on the side it looks to (frameFor's side), or say back: true`);
    if ((plan.weapon ?? !!lim.weapon) && s.weaponOut.n > L.weaponRun) add('weapon-out', `less than a third of the subject's weapon is in the picture for ${s.weaponOut.n} frames from ${s.weaponOut.t?.toFixed(2)} s (the reference keeps hilt, guard and a third of the blade through a hold, the whole weapon as it arrives)`);
    if (plan.weaponAt && s.weaponTop?.n > 0) add('weapon-cut', `the weapon is cut by the frame for ${s.weaponTop.n} frames from ${s.weaponTop.t?.toFixed(2)} s, on the frames the shot is about it (the reference's shot 16: the whole sword inside for the 12 frames it is up, the tip 3% under the edge); frameFor(..., { weapon: 1 })`);
    if (!plan.back && s.frames <= L.flashFrames && s.frame1) { // a flash is read on its first frame
      if (Number.isFinite(s.frame1.facing) && s.frame1.facing < L.firstFacing) add('first-frame', `a shot of ${s.frames} frames opens with the face turned ${Math.round(Math.acos(Math.max(-1, Math.min(1, s.frame1.facing))) * 180 / Math.PI)} degrees from the lens (each of the reference's flashes is readable on its first frame: within 72 degrees)`);
      else if (s.frame1.headSeen !== null && s.frame1.headSeen !== undefined && s.frame1.headSeen < L.firstSeen) add('first-frame', `a shot of ${s.frames} frames opens with ${Math.round(s.frame1.headSeen * 100)}% of the head seen (an arm or a body is over it; want 60%)`);
    }
    if (!plan.back && plan.contact !== undefined && lim.before !== undefined && Number.isFinite(s.before) && s.before < lim.before) add('face-away', `${plan.kind}: her face is on the lens's side on ${Math.round(s.before * 100)}% of the frames before the contact (the reference's shot ${kind.ref}: her face through the leap and the landing, profile at the top of the raise, behind her only after the strike; want ${lim.before * 100}%): blowOrbit's side`);
    if (plan.over && Number.isFinite(s.over) && s.over < L.overHead) add('blow-low', `${plan.kind}: after the contact the lens is at most ${s.over.toFixed(2)} of her height (the reference goes over her head, 35-40 degrees down on the blade: ${L.overHead} and more); blowOrbit's swing and h1`);
    if (plan.whipOn && !(s.headIn2 >= L.whipHead)) add('whip-empty', `the whip-pan cut lands on a head ${pct(s.headIn2)} of the picture's height (the reference's lands on a face: 90%; want ${L.whipHead * 100}% on frame 1 or 2): whipIn's from`);
    if (!plan.back && s.hidden.n > L.hiddenRun) add('head-hidden', `the subject's head is hidden behind a body for ${s.hidden.n} frames from ${s.hidden.t?.toFixed(2)} s`);
    if ((plan.whole ?? !!lim.whole) && s.boxOut.n > L.outRun) add('box-out', `the figure runs past the picture for ${s.boxOut.n} frames from ${s.boxOut.t?.toFixed(2)} s (this shot shows it whole: weapon, cape and crest included)`);
  }
  if (plan.whip && !plan.whipOn) {
    if (!(Math.max(0, ...s.first) >= L.whipFlow)) add('whip', `a whip-in that is not smeared on its first frames (the picture moves ${pct(Math.max(0, ...s.first))} of its height a second; the reference: several times its height)`);
    if (s.settle < 0 || s.settle > L.whipSettle) add('whip', `the whip has not settled ${L.whipSettle} frames after the cut (the reference: 12)`);
  } else if (plan.whip && (s.settle < 0 || s.settle > L.whipSettle + 2)) add('whip', `the whip out of the face it lands on has not settled ${L.whipSettle + 2} frames after the cut (the reference: 1 on the face, 12 out)`);
  return out;
}
/** A scene's shots together: judgeFilm([{ name, at, end, summary }]) -> [{ kind, t, what }]: the pace, and how many
 *  shots are low and how many tilted (a scene of eye-level, level shots is what the reference never is). */
export function judgeFilm(shots, { pace = TRAILER_PACE, L = CAMERA_LIMITS, end } = {}) {
  const out = pace ? paceOf(shots, { end: end ?? shots.at(-1)?.end, pace }).problems : [];
  shots.forEach((s, i) => { // two flashes side by side at one size read as one picture twice
    const b = shots[i + 1]; if (!b || s.kind !== 'flash' || b.kind !== 'flash' || !(s.summary?.size > 0) || !(b.summary?.size > 0)) return;
    const r = Math.max(s.summary.size, b.summary.size) / Math.min(s.summary.size, b.summary.size) - 1;
    if (r < L.apart) out.push({ kind: 'montage', t: b.at, what: `flashes "${s.name}" and "${b.name}" are ${Math.round(r * 100)}% apart in size (${s.summary.size.toFixed(2)} and ${b.summary.size.toFixed(2)}; the reference's four: a wide, a close-up, a medium, a close-up: 0.5, 2.1, 1.0, 1.8; want ${L.apart * 100}% at least)` });
  });
  const withSubject = shots.filter(s => s.summary && Number.isFinite(s.summary.lens)), n = withSubject.length;
  if (n >= 4) {
    const low = withSubject.filter(s => s.summary.lens < L.lowBelow).length / n, dutch = shots.filter(s => s.summary && s.summary.tilt >= L.dutchFrom).length / shots.length;
    if (low < L.low) out.push({ kind: 'eye-level', t: shots[0].at, what: `${Math.round(low * 100)}% of the shots are filmed from below ${L.lowBelow} of the subject's height (the reference: 40% at least, from the ground, the shin or the knee)` });
    if (dutch < L.dutch) out.push({ kind: 'level', t: shots[0].at, what: `${Math.round(dutch * 100)}% of the shots have a Dutch tilt of ${L.dutchFrom} degrees or more (the reference: 17% at least)` });
  }
  return out;
}

/**
 * An arrow shot as the reference films one (shot 35), from its frames: judgeArrow({ name, release, slow: [from, to], hit, target },
 * frames: [{ t, shot, kind, i (frame of its shot), n (frames in its shot), arrow (in the picture: true / false / null when
 * not shown), target (in the picture), rate (the scene's rate) }]) -> [{ kind, t, shot, what }]. All times are film times.
 *   release     the release is inside a close-up (a shot of kind 'archerDraw'), at least drawHold (8) frames after it
 *               begins (the reference: 10 held at full draw) and drawAfter (3) frames before it ends (the reference: 5)
 *   arrow-out   through the slow motion the arrow is in the picture on every frame (the reference: 52 of 52)
 *   slow-rate   ... and the scene runs 11 to 20 times slower than the film (the reference: 18 at first, 12 at the end)
 *   target-out  what the arrow is going to is in the picture when it arrives, and on the 2 frames before
 */
export function judgeArrow(a, frames, { fps = 30, L = CAMERA_LIMITS } = {}) {
  const out = [], name = a.name ?? 'the arrow', add = (kind, f, what) => out.push({ kind, t: +(f?.t ?? a.release ?? 0).toFixed(2), shot: f?.shot ?? '(the film)', what: `${name}: ${what}` });
  if (!frames.length) return out;
  const at = t => frames.reduce((b, f) => (Math.abs(f.t - t) < Math.abs(b.t - t) ? f : b), frames[0]);
  if (a.release !== undefined) {
    const f = frames.findLast(g => g.t <= a.release + .5 / fps) ?? frames[0];
    if (f.kind !== 'archerDraw') add('release', f, `the release is in a shot of kind "${f.kind}" (the reference's is in the close-up on the bow hand, the arrow and the eye: kind archerDraw)`);
    else {
      if (f.i < L.drawHold) add('release', f, `the release comes ${f.i} frames into its close-up (the reference holds the full draw 10 frames first; want ${L.drawHold})`);
      if (f.n - 1 - f.i < L.drawAfter) add('release', f, `the close-up cuts ${f.n - 1 - f.i} frames after the release (the reference: 5: the arrow is seen to go; want ${L.drawAfter})`);
    }
  }
  if (a.slow) {
    const S = frames.filter(f => f.t >= a.slow[0] - 1e-6 && f.t < a.slow[1] - 1e-6);
    if (S.length < 30) add('slow-rate', S[0] ?? at(a.slow[0]), `the slow motion is ${S.length} frames long (the reference: 52-53; under 30 it is a stutter)`);
    const gone = S.filter(f => f.arrow !== true);
    if (gone.length) add('arrow-out', gone[0], `the arrow is out of the picture on ${gone.length} of the ${S.length} frames of the slow motion, first at ${gone[0].t.toFixed(2)} s (the reference: in the picture on every frame, with space ahead of it)`);
    const off = S.filter(f => Number.isFinite(f.rate) && (f.rate < L.slowRate[0] - 1e-9 || f.rate > L.slowRate[1] + 1e-9));
    if (off.length) add('slow-rate', off[0], `the scene runs at 1/${(1 / off[0].rate).toFixed(1)} of full speed at ${off[0].t.toFixed(2)} s (the reference's slow motion: 1/18 at first, 1/12 at the end; want 1/${Math.round(1 / L.slowRate[0])} to 1/${Math.round(1 / L.slowRate[1])})`);
  }
  if (a.hit !== undefined && a.target !== undefined) {
    const H = frames.filter(f => f.t >= a.hit - 2.5 / fps && f.t <= a.hit + 1.5 / fps), miss = H.filter(f => f.target !== true);
    if (!H.length || miss.length) add('target-out', miss[0] ?? at(a.hit), `what it was shot at is out of the picture ${H.length ? `on ${miss.length} of the ${H.length} frames round the hit` : 'at the hit'} (the arrow arrives on screen: the user's rule for this shot)`);
  }
  return out;
}

/** The share of the picture's WIDTH a subject's first head takes (its box cut to the picture): 0 when it is out. */
function headShown(c, S, letterbox = LETTERBOX, aspect = 16 / 9) {
  const ax = camAxes(c), vy = 1 - 2 * letterbox; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of S.figs[0].head) { const q = toScreen(c, p, aspect, ax); if (q.z <= .05) return 0; const x = (q.x + 1) / 2, y = (q.y / vy + 1) / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return Math.min(1, y1) > Math.max(0, y0) ? Math.max(0, Math.min(1, x1) - Math.max(0, x0)) : 0;
}

const _ray = new T.Raycaster();
/** The share of a figure's head a lens sees past the rest of its own body and past `others` (0: hidden; 1: clear). */
export function headSeen(camera, fig, others = []) {
  fig.updateWorldMatrix(true, true); camera.updateMatrixWorld(true);
  const eye = camera.getWorldPosition(new T.Vector3()), hh = fig.spec?.head?.size?.[1] ?? .6, under = o => { for (; o; o = o.parent) if (o === fig.head) return true; return false; };
  const blockers = [fig, ...others.filter(o => o !== fig && o?.isObject3D && shownIn(o))]; let seen = 0, n = 0; _ray.camera = camera;
  for (const [x, y] of [[0, .5], [-.3, .25], [.3, .25], [-.3, .75], [.3, .75]]) {
    const p = fig.head.localToWorld(V3(x * .5, y * hh, 0)), d = p.clone().sub(eye), len = d.length(); n++;
    _ray.set(eye, d.divideScalar(len)); _ray.near = .05; _ray.far = len + .6;
    const hit = _ray.intersectObjects(blockers, true).find(h => h.object.isMesh && shownIn(h.object));
    if (!hit || under(hit.object) || hit.distance > len + .3) seen++;
  }
  return seen / n;
}
/**
 * The side of a figure from which its face is clearest: bestSide(fig, options, { sides, poses, others }) -> { side, seen,
 * facing, all }. A face behind the figure's own arm (a two-handed wind-up, a shield arm, the hand that goes down in a
 * landing) is the commonest way a pose is lost to the lens, and which side is clear depends on the pose, not on a rule.
 * Each side of `sides` (names of SIDES or degrees) is tried with frameFor(fig, { ...options, side }) and scored by the
 * share of the head a lens there sees past the figure's own body and `others` (headSeen), the least over `poses`
 * (functions that put the scene in the poses that matter: the first frame of a flash, the frame of the blow; none: the
 * pose it is in now); a side whose lens is not within 72 degrees of the face (facing under 0.3) scores 0. The first of
 * the best is returned, so list the sides in the order you would choose them.
 */
export function bestSide(fig, options = {}, { sides = ['frontLeft', 'frontRight', -65, 65, 'front'], poses = [null], others = [] } = {}) {
  const cam = new T.PerspectiveCamera(40, 16 / 9, .05, 500), all = [];
  for (const side of sides) {
    let seen = 1, facing = 1;
    for (const pose of poses) {
      pose?.(); const c = frameFor(fig, { ...options, side });
      cam.fov = c.fov; cam.position.copy(c.pos); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const m = inPicture(c, fig); facing = Math.min(facing, m.facing ?? 1); seen = Math.min(seen, (m.facing ?? 1) >= .3 ? headSeen(cam, fig, others) : 0);
    }
    all.push({ side, seen, facing });
  }
  const best = all.reduce((a, b) => (b.seen > a.seen + 1e-9 ? b : a), all[0]);
  return { ...best, all };
}

/**
 * Measure a film's camera as drawn: auditCamera({ render: t => draw the frame at t, camera, shots: [{ name, at, end }],
 * plan: { [shot name]: { kind, subject: figure | [figures] | false, weapon, whole, wholeAt: [from, to], whip, back, lets } }, cast,
 * fps, from, to, pace }) -> { shots: [{ name, at, end, kind, summary, frames? }], problems: [{ kind, t, shot, what }] }.
 * Every frame of every shot is drawn; the lens is read from the camera itself (so a wrapper nobody declared is still
 * measured). flow: how far the picture moves from one frame to the next, at the subject or 8 m behind it (the larger),
 * in picture heights a second (the lens's travel, turn and zoom; not the subject's own motion). The first figure of `subject` is the one measured.
 */
export async function auditCamera({ render, camera, shots, plan = {}, cast = [], fps = 30, from = -Infinity, to = Infinity, pace = TRAILER_PACE, keepFrames = false, limits = CAMERA_LIMITS, letterbox = LETTERBOX, arrows = [] }) {
  const out = [], problems = [], aspect = 16 / 9, flown = arrows.map(() => []);
  for (const sh of shots) {
    if (sh.end <= from || sh.at >= to) continue;
    const p = plan[sh.name] ?? {}, subj = p.subject === false ? null : p.subject ?? null, first = subj ? (Array.isArray(subj) ? subj[0] : subj) : null;
    const n = Math.round((sh.end - sh.at) * fps), frames = []; let prev = null;
    for (let i = 0; i < n; i++) {
      const t = sh.at + (i + .001) / fps; await render(t);
      const c = poseOf(camera), f = { t: +t.toFixed(4), tilt: c.roll / D2R, flow: NaN, speed: NaN };
      const fwd = camAxes(c).fwd; let anchor = c.pos.clone().addScaledVector(fwd, 6);
      if (first && shownIn(first)) {
        const S = subjectPoints(first), m = inPicture(c, S, { letterbox, aspect });
        const wholeNow = !p.wholeAt || (t >= p.wholeAt[0] && t <= p.wholeAt[1]); // wholeAt: [from, to]: the stretch of the shot that shows the figure whole (the top of a raise in a wide)
        anchor = S.centre; Object.assign(f, { lens: (c.pos.y - S.ground) / S.height, size: m.size, faceIn: m.faceIn, facing: m.facing ?? NaN, headOut: m.headOut, weapon: m.weapon, out: wholeNow ? m.out : NaN, headSeen: isFigure(first) ? headSeen(camera, first, cast) : null,
          headH: m.head?.height ?? NaN, weaponTop: p.weaponAt && t >= p.weaponAt[0] - 1e-6 && t <= p.weaponAt[1] + 1e-6 ? m.weapon : null,
          pre: p.contact !== undefined && t < p.contact, post: p.contact !== undefined && t >= p.contact && t < p.contact + 8.5 / fps });
        // a second figure of the shot that the focus leaves (a rack focus): on the shot's last frame the sharp face is the larger
        if (p.soft && i === n - 1 && isFigure(p.soft) && shownIn(p.soft)) { const So = subjectPoints(p.soft), o = inPicture(c, So, { letterbox, aspect }); f.softHead = o.behind ? 1 : headShown(c, So, letterbox, aspect); f.sharpHead = headShown(c, S, letterbox, aspect); }
      }
      // every declared arrow, on every frame: where it is in the picture, the scene's rate, whether its target is in the picture
      arrows.forEach((a, j) => {
        const pt = a.pos?.(t), tg = a.target ? (a.target.isObject3D ? (a.target.head ?? a.target).getWorldPosition(new T.Vector3()) : a.target.isVector3 ? a.target : V3(...a.target)) : null;
        const on = q => { if (!q) return null; const sc = toScreen(c, q, aspect), vy = 1 - 2 * letterbox; return sc.z > .05 && Math.abs(sc.x) <= 1 && Math.abs(sc.y) <= vy; };
        flown[j].push({ t, shot: sh.name, kind: p.kind ?? 'free', i, n, arrow: on(pt?.isVector3 ? pt : pt ? V3(...pt) : null), target: on(tg), rate: a.rate ? a.rate(t) : NaN });
      });
      if (prev) { // the same world points through two lenses: how far the picture moved, and how much it grew, at the
        // subject and 8 m behind it (a crane or an arc that keeps its subject centred moves the ground behind it)
        // (a subject behind the lens says nothing about the picture: then a point 6 m in front of the last lens is read;
        //  when that is behind the new lens too, the lens has turned right round in a frame)
        const flowAt = p => { const a = toScreen(prev.c, p, aspect), b = toScreen(c, p, aspect); if (!(a.z > .05 && b.z > .05)) return null; const grow = Math.abs(Math.log((a.z * Math.tan(prev.c.fov * D2R / 2)) / (b.z * Math.tan(c.fov * D2R / 2)))); return (Math.hypot((b.x - a.x) * aspect, b.y - a.y) / 2 + grow / 2) * fps; };
        const seen = prev.anchors.map(flowAt).filter(x => x !== null);
        f.flow = seen.length ? Math.max(...seen) : flowAt(prev.ahead) ?? 9;
        f.speed = c.pos.distanceTo(prev.c.pos) * fps;
      }
      prev = { c, anchors: [anchor.clone(), anchor.clone().addScaledVector(fwd, 8)], ahead: c.pos.clone().addScaledVector(fwd, 6) }; frames.push(f);
    }
    if (frames.length > 1) { frames[0].flow = frames[1].flow; frames[0].speed = frames[1].speed; }
    const summary = summarise(frames, limits), last = frames.at(-1);
    for (const q of judgeShot(summary, { ...p, subject: first ? p.subject : false }, limits)) problems.push({ ...q, t: +sh.at.toFixed(2), shot: sh.name });
    if (last && last.softHead !== undefined && !(p.lets ?? []).includes('soft-larger') && (last.softHead > last.sharpHead + 1e-6 || last.softHead > .15)) problems.push({ kind: 'soft-larger', t: +sh.at.toFixed(2), shot: sh.name, what: `the shot ends with the face the focus left ${last.softHead > last.sharpHead ? `wider in the picture than the sharp one (${(last.softHead * 100).toFixed(0)}% of the picture's width against ${(last.sharpHead * 100).toFixed(0)}%)` : `${(last.softHead * 100).toFixed(0)}% of the picture's width`} (the reference's shot 1 pushes toward the one the focus goes to: his face 28% to 38%, hers a soft sliver 10% wide; want the sharp face the wider and the soft one under 15% of the width)` });
    out.push({ name: sh.name, at: sh.at, end: sh.end, kind: p.kind ?? 'free', summary, ...(keepFrames ? { frames } : {}) });
  }
  arrows.forEach((a, j) => { for (const q of judgeArrow(a, flown[j], { fps, L: limits })) if (q.t > from && q.t < to) problems.push(q); });
  if (from === -Infinity && to === Infinity) for (const q of judgeFilm(out, { pace, L: limits })) problems.push({ ...q, shot: '(the film)' });
  problems.sort((a, b) => a.t - b.t);
  return { shots: out, problems };
}
