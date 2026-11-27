// How each figure sits in the frame (CAMERA_SHOTS.md, FACIAL_ACTING.md): where the top of its head (a crown, a hat or a
// helm included) falls on the frame, how big the head is, and whether the face is turned toward the lens or away.
// Episode 2's critics found, round after round, a crown or a witch's hat cut off by the top of the frame and a speaker
// filmed from behind for a whole line ("the back of his white head dead-centre"), and no check saw either.
import * as T from 'three';

const _box = new T.Box3(), _c = new T.Vector3(), _top = new T.Vector3(), _bot = new T.Vector3(), _fwd = new T.Vector3(), _to = new T.Vector3();

/**
 * For every visible figure with a head: { name, inFrame, top, bottom, x, height, facing }. top and bottom are the
 * head's top and bottom (headgear included) in normalised device coordinates (-1 bottom .. 1 top of the frame), x the
 * head's centre across the frame, height the head's height as a share of the frame's, and facing the cosine between the
 * face's forward direction and the direction to the lens (1: straight at it, -1: the back of the head).
 */
export function framing(camera, figures) {
  camera.updateMatrixWorld(true);
  const out = [];
  for (const a of figures) {
    if (!a?.visible || !a.head) continue;
    let shown = true; for (let p = a; p; p = p.parent) if (p.visible === false) { shown = false; break; }
    if (!shown) continue;
    a.updateMatrixWorld(true);
    _box.setFromObject(a.head, true);
    if (_box.isEmpty()) continue;
    _box.getCenter(_c);
    _top.set(_c.x, _box.max.y, _c.z); _bot.set(_c.x, _box.min.y, _c.z);
    const cz = _c.clone().applyMatrix4(camera.matrixWorldInverse).z;
    if (cz > -.05) continue; // behind the lens
    const pt = _top.clone().project(camera), pb = _bot.clone().project(camera), pc = _c.clone().project(camera);
    // the face looks along the head's -z (BoxGeometry's front face)
    // (a face turned up or down, someone lying on his back or face, has no back to the lens: facing 0)
    a.head.getWorldDirection(_fwd).multiplyScalar(-1); const upright = Math.abs(_fwd.y) < .7; _fwd.y = 0; _fwd.normalize();
    _to.copy(camera.position).sub(_c); _to.y = 0; _to.normalize();
    out.push({
      name: a.name, x: pc.x, top: pt.y, bottom: pb.y, height: (pt.y - pb.y) / 2,
      // some of the head shows: across the frame, and its bottom below the top edge and its top above the bottom edge
      inFrame: Math.abs(pc.x) <= 1 && pb.y < 1 && pt.y > -1, facing: upright ? _fwd.dot(_to) : 0,
    });
  }
  return out;
}

/** The problems with one figure in one frame: a head cut by the top edge, or the back of the head to the lens. */
// topEdge: the films' letterbox bar is 38 px of 720 (claudeDirector.js BAR), so the picture ends at 1 - 2 × 38 / 720 = 0.894
export function framingFaults(f, { topEdge = .89, closeHead = .08, back = -.35 } = {}) {
  const faults = [];
  if (!f.inFrame) return faults;
  // a head big enough to read whose top (crown, hat) runs past the frame's top edge (the film's title bar sits there)
  if (f.height >= closeHead && f.top > topEdge && f.bottom < topEdge) faults.push('cut');
  if (f.facing < back) faults.push('back');
  return faults;
}
