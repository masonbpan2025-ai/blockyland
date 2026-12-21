// A staff held in the fist at its middle (the cast's staff: 37 cm of shaft below the fist) must not lie along the forearm: with the
// arm raised and the staff on its line (`blade: 'arm'`, or the camera-shots witch's staff up) the lower 37 cm run inside the forearm
// (check-film-grips: "passes into the forearm 9 cm", clips 13 and 14). The magic test turns the staff in the hand for its poses;
// this does it for a film's poses, every frame, after the figure is posed: when the staff's line is within PHI of the forearm's
// line it is turned about the fist, toward `lean` (world direction; default: the way the figure faces if the forearm is upright,
// else toward the body), until it makes the angle PHI with the forearm. A staff already at a wider angle is not touched, and the
// turn grows continuously from 0 as the staff comes onto the line, so nothing pops.
import * as T from 'three';

const PHI = .6;   // rad (34 degrees): the lower end 21 cm off the forearm's line, a hand's breadth clear of the arm
const _a = new T.Vector3(), _s = new T.Vector3(), _d = new T.Vector3(), _e = new T.Vector3(), _t = new T.Vector3(), _q = new T.Quaternion(), _p = new T.Quaternion();

/** Turn `fig.props.staff` (held in `side`'s hand, 'L' or 'R') off the forearm's line, if it lies near it. Call after the pose. Returns the turn applied, rad. */
export function staffClear(fig, { side = null, lean = null, phi = PHI } = {}) {
  const staff = fig.props?.staff; if (!staff || !staff.visible) return 0;
  const hand = staff.parent === fig.handR ? 'R' : 'L', sd = side ?? hand, fore = fig['fore' + sd], hd = fig['hand' + sd];
  if (!fore || !hd) return 0;
  fig.updateMatrixWorld(true);
  hd.getWorldPosition(_a).sub(fore.getWorldPosition(_t)); if (_a.lengthSq() < 1e-8) return 0; _a.normalize();   // the forearm, elbow to fist
  staff.getWorldQuaternion(_q); _s.set(0, 1, 0).applyQuaternion(_q).normalize();                                // the staff, butt to head
  const dot = _s.dot(_a), u = _t.copy(_a).multiplyScalar(Math.sign(dot) || 1), th = Math.acos(Math.min(1, Math.abs(dot)));
  if (th >= phi - 1e-4) return 0;
  // where to lean it: the way she faces for an upright forearm, toward the body's middle for one that lies forward
  fig.getWorldQuaternion(_p);
  const fwd = _d.set(0, 0, -1).applyQuaternion(_p), inward = _e.set(sd === 'L' ? 1 : -1, 0, 0).applyQuaternion(_p);
  const want = lean ? new T.Vector3(...(lean.toArray ? lean.toArray() : lean)).normalize() : (Math.abs(u.y) > .7 ? fwd.clone() : inward.clone().addScaledVector(fwd, .3).normalize());
  want.addScaledVector(u, -want.dot(u)); if (want.lengthSq() < 1e-6) want.copy(fwd); want.normalize();
  // s' = s + k * want, the smallest k that makes the angle to the forearm's line PHI (steps of .02: continuous in th)
  let best = _s.clone(), ok = false;
  for (let k = 0; k <= 3; k += .02) { const n = _s.clone().addScaledVector(want, k).normalize(); best = n; if (Math.acos(Math.min(1, Math.abs(n.dot(u)))) >= phi) { ok = true; break; } }
  void ok;
  const turn = new T.Quaternion().setFromUnitVectors(_s, best), world = turn.multiply(_q);
  const parentQ = staff.parent.getWorldQuaternion(new T.Quaternion()).invert();
  staff.quaternion.copy(parentQ.multiply(world)); staff.updateMatrixWorld(true);
  return Math.acos(Math.min(1, _s.dot(best)));
}
