// A fallen body rests on its ground (B-38, the scout's SUNK and FLOAT; the user, 2026-12-15: "this kind of issue should never happen").
// The BODY_ACTING test's own work-rounds, copied (src/cinema/skillTests/bodyActingBasics.js 38, 268-269): `lain`, the arms along
// the body of a man lying on his face (FACE_ARMS) and the legs straight on his back (the library's bent knee puts a heel 12 cm in
// the ground); `grounded`, what is still under the ground lifts him. For the riding kit's falls (cineRide unseat, finishFall) the
// arms stay folded in on his chest while he rolls over (unseat's own TUCK), so the arm under him is not driven into the ground.
// lowestBody measures the rig's boxes as the scout does (cineInto.js bodiesSunk: pelvis, chest, head, thighs, shins, arms).
import * as T from 'three';

export const FACE_ARMS = { armL: [-.22, -.3], elbowL: .08, armR: [-.22, .3], elbowR: .08, twist: 0 };
const TUCK = { armL: [.45, -.25], elbowL: 1.5, armR: [.55, .22], elbowR: 1.4 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
/** b laid over a by k (0-1), key by key; arrays (an arm's two angles) element by element. */
export function over(a, b, k) {
  if (k <= 0) return a; const o = { ...a };
  for (const [key, v] of Object.entries(b)) { const x = a[key]; o[key] = Array.isArray(v) ? v.map((y, i) => lerp(Array.isArray(x) ? x[i] ?? 0 : 0, y, k)) : lerp(typeof x === 'number' ? x : 0, v, k); }
  return o;
}
/** A pose of the riding kit's fall (unseat's fall(t)) laid as a body rests: the arms folded in while he rolls, along his body when he
 *  comes to lie on his face, the legs straight when on his back (both in 6 frames from when he lies). */
export function laidFall(q, t, fps = 30) {
  const f = q?._fall; if (!f || q.airborne) return q;
  const rolls = Math.abs(f.roll) > 1e-3 || q.roll;
  if (t < f.rest) return rolls ? over(q, TUCK, clamp((t - f.land) * fps / 3)) : q;
  const face = Math.cos(f.roll) < 0, k = clamp((t - f.rest) * fps / 6), from = rolls ? over(q, TUCK, 1 - k) : q;
  return over(from, face ? { ...FACE_ARMS, kneeL: Math.max(q.kneeL ?? 0, .34), kneeR: Math.max(q.kneeR ?? 0, .26) } : { kneeL: 0, kneeR: 0 }, k);
}
/** The keys of a man fallen on his back (AR.fallBackward, the acting kit's falls) as he comes to lie: his legs straight (lain). */
export function laidBack(keys, k) { return over(keys, { kneeL: 0, kneeR: 0 }, clamp(k)); }

const _v = new T.Vector3();
function boxes(fig) {
  if (fig.userData.__restBoxes) return fig.userData.__restBoxes;
  const sp = fig.spec, To = sp.torso, L = sp.leg, Ar = sp.arm, w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35);
  const P = [[fig.torso, [-w, 0, -d], [w, waist, d], 'pelvis'], [fig.chest, [-w, 0, -d], [w, To.size[1] - waist, d], 'chest']];
  if (fig.skull?.geometry) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push([fig.skull, g.boundingBox.min.toArray(), g.boundingBox.max.toArray(), 'head']); }
  const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5);
  for (const k of ['L', 'R']) {
    P.push([fig['leg' + k], [-lw, -up, -ld], [lw, 0, ld], 'leg' + k], [fig['shin' + k], [-lw, -(L.size[1] - up), -ld], [lw, 0, ld], 'shin' + k]);
    if (Ar?.size) { const aw = Ar.size[0] / 2, ad = Ar.size[2] / 2, aup = Ar.size[1] * (Ar.joint ?? .5); P.push([fig['arm' + k], [-aw, -aup, -ad], [aw, 0, ad], 'arm' + k], [fig['fore' + k], [-aw, -(Ar.size[1] - aup), -ad], [aw, 0, ad], 'fore' + k]); }
  }
  return (fig.userData.__restBoxes = P.filter(p => p[0]?.isObject3D));
}
/** The lowest corner of the body (world y) and where it is, against the ground there: under > 0 is under its top. only: the
 *  boxes to measure (a Set of 'pelvis', 'chest', 'head', 'legL', 'shinL', 'armL', 'foreL', ...); head: what the head may lie
 *  under the ground the trunk lies on (headIn). */
export function lowestBody(fig, groundAt, { only = null, head = 0 } = {}) {
  fig.updateMatrixWorld(true); let worst = -Infinity, at = null;
  for (const [o, a, b, name] of boxes(fig)) { if (only && !only.has(name)) continue; const allow = name === 'head' ? head : 0;
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]); o.localToWorld(_v);
      const u = groundAt(_v.x, _v.z) - _v.y - allow; if (u > worst) { worst = u; at = [_v.x, _v.y, _v.z]; } } }
  return { under: worst, at };
}
/** The trunk's up (1 standing, 0 flat), from the chest's matrix as the scout reads it. */
export function trunkUp(fig) { fig.updateMatrixWorld(true); const e = (fig.chest ?? fig.torso).matrixWorld.elements; return e[5] / Math.hypot(e[4], e[5], e[6]); }
/** What the rig's own lie puts a head under the ground its trunk lies on (cineInto bodiesSunk: half of what the head is deeper
 *  than the trunk, by the figure's scale): the scout allows it, and counts a head resting on the ground as that much over it. */
export function headIn(fig) { const sp = fig.spec; return Math.max(0, ((sp?.head?.size?.[2] ?? 0) - (sp?.torso?.size?.[2] ?? 0)) / 2) * (fig.scale?.x || 1); }
/** How far a riding kit's fall has come to lie (0 until unseat's rest, 1 six frames after it): restOn's lying. */
export function lyingBy(q, t, fps = 30) { const f = q?._fall; return f?.lying ? clamp((t - f.rest) * fps / 6) : 0; }
const TRUNK = new Set(['pelvis', 'chest']), IDQ = new T.Quaternion();
const LIMBS = [['armL', 'foreL'], ['armR', 'foreR'], ['legL', 'shinL'], ['legR', 'shinR']];
/** A limb still under the ground the trunk lies on is set toward the rig's rest (along the body, in the plane of the trunk's
 *  side), as little as clears it (to 1 cm under): BODY_ACTING `lain`, the arms along the body, the legs straight. */
function foldUnder(fig, groundAt) {
  for (const chain of LIMBS) {
    const only = new Set(chain), objs = chain.map(n => fig[n]).filter(o => o?.isObject3D); if (!objs.length) continue;
    if (lowestBody(fig, groundAt, { only }).under <= .015) continue;
    const q0 = objs.map(o => o.quaternion.clone()), setK = k => { objs.forEach((o, i) => o.quaternion.copy(q0[i]).slerp(IDQ, k)); fig.updateMatrixWorld(true); };
    let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; setK(m); if (lowestBody(fig, groundAt, { only }).under <= .01) hi = m; else lo = m; }
    setK(hi);
  }
}
/** grounded: a fallen body with any part under its ground (world groundAt(x, z), the top of the block there) is lifted by it,
 *  less 8 mm (a pose presses a box a little into what it lies on); the head of a body tipped past 60 degrees may lie what the
 *  rig's lie puts under (headIn), as the scout allows. A body that comes to lie (lying, 0-1: how far it has come) has its TRUNK
 *  let down onto its ground (5 mm in: within 1 cm, the BODY_ACTING test's `grounded`), never held up by its lowest limb or its
 *  head; a limb then still under is set along the body (foldUnder).
 *  (B-39, the sweep's FLOAT, 2026-12-16: lifting by the lowest corner of all, the head's included, held a body on its back
 *  9-14 cm over the ground on the back of its head, as the scout counts a resting head.) */
export function restOn(fig, groundAt, { lying = 0 } = {}) {
  const k = clamp(+lying || 0), flat = trunkUp(fig) < .5, hIn = flat ? headIn(fig) : 0, y0 = fig.position.y;
  const lift = () => { const { under } = lowestBody(fig, groundAt, { head: hIn }); if (under > .012) { fig.position.y += under - .008; fig.updateMatrixWorld(true); } };
  lift();
  if (k > 0 && flat) {
    const want = lowestBody(fig, groundAt, { only: TRUNK }).under - .005;   // (> 0: the trunk is in its ground; < 0: over it)
    if (want < 0) { fig.position.y += want * k; fig.updateMatrixWorld(true); }
    foldUnder(fig, groundAt); lift();
  }
  return fig.position.y - y0;
}
/** A body a fight kit has put down (posed by the kit, not by keys here): once his trunk lies more than 60 degrees from upright,
 *  his knees go straight as he comes flat (lain, on the rig's shins) and what is still under the ground lifts him (grounded).
 *  Returns the trunk's up (1 standing, 0 flat). */
export function layDown(fig, groundAt) {
  fig.updateMatrixWorld(true); const e = (fig.chest ?? fig.torso).matrixWorld.elements, up = e[5] / Math.hypot(e[4], e[5], e[6]);
  if (up >= .5) return up;
  const k = clamp((.5 - up) / .35); for (const s of [fig.shinL, fig.shinR]) if (s) s.rotation.x *= 1 - k;
  restOn(fig, groundAt, { lying: clamp((.5 - up) / .2) }); return up;
}
/** Points over the rig's boxes (n per edge), world: for how near two bodies lie (cloudGap). */
export function bodyPoints(fig, n = 3) {
  fig.updateMatrixWorld(true); const out = [];
  for (const [o, a, b] of boxes(fig)) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    _v.set(lerp(a[0], b[0], i / (n - 1)), lerp(a[1], b[1], j / (n - 1)), lerp(a[2], b[2], k / (n - 1))); o.localToWorld(_v); out.push([_v.x, _v.y, _v.z]); }
  return out;
}
/** The least distance between two clouds of points (m). */
export function cloudGap(P, Q) { let d = Infinity; for (const p of P) for (const q of Q) { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (e < d) d = e; } return Math.sqrt(d); }
