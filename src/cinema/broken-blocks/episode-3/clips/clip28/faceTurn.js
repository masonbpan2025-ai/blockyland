// A head turned to the lens, as FACIAL_ACTING S9/S3c turn a head with the expression: the test's lens stands in front of the face (the speaker's
// head to the lens, the listener's a little less). turnHead(fig, camPos, share): blends the figure's head toward "face to the lens, level" (the body's
// lean and the kneel's head roll are taken out); `share` 1 = fully facing the lens. Called after the face is applied, so the expression stays.
import * as T from 'three';
const UP = new T.Vector3(0, 1, 0), M = new T.Matrix4(), ZERO = new T.Vector3();
export function turnHead(fig, camPos, share, down = .12) {
  const h = fig?.head; if (!h || !h.parent || !fig.visible || share <= 0) return;
  fig.updateMatrixWorld(true);
  const hp = h.getWorldPosition(new T.Vector3()), fwd = camPos.clone().sub(hp); fwd.y = 0; fwd.normalize(); fwd.y = -down; fwd.normalize();
  M.lookAt(ZERO, fwd, UP);                                        // -z (a face's front) toward the lens
  const qd = new T.Quaternion().setFromRotationMatrix(M), qp = h.parent.getWorldQuaternion(new T.Quaternion()).invert();
  h.quaternion.slerp(qp.multiply(qd), share);
  h.updateMatrixWorld(true);
}
