// Sorin's book turned on his raised fist (clip 2's hero shot, I-14; clip 3's flash of it imports the same): the game's book stands with its long axis up and
// its thin axis to the lens, eased in over 0.35 s from 0.2 s after the arm goes up. Moved here from clip02.js (2026-12-19) so the two clips turn it by one
// set of steps; clip 2's numbers unchanged.
//   const raiseBook = makeRaiseBook({ book, fist: () => world Vector3 of the fist, cam: () => the lens's position, raise: the time the arm goes up });
//   raiseBook(t)   (after the figure is posed at t)
import * as T from 'three';
export function makeRaiseBook({ book, fist, cam, raise }) {
  let Q0 = null, P0 = null;
  return t => {
    if (!book) return; Q0 ??= book.quaternion.clone(); P0 ??= book.position.clone(); book.quaternion.copy(Q0); book.position.copy(P0); book.updateMatrixWorld(true);
    const k = Math.min(1, Math.max(0, (t - (raise + .2)) / .35)); if (k <= 0) return;
    const up = new T.Vector3(0, 1, 0), toCam = cam().clone().sub(fist()); toCam.y = 0; toCam.normalize();
    // the book's own frame: long axis -> up; thin axis -> toward the lens (probe5: the game's book is .06 thick on its x, .22 long on its y from the grip
    // at its origin, .245 broad on its z)
    const L = new T.Vector3(0, 1, 0), N = new T.Vector3(1, 0, 0), B = new T.Vector3().crossVectors(N, L);
    const m0 = new T.Matrix4().makeBasis(N, L, B), m1 = new T.Matrix4().makeBasis(toCam, up, new T.Vector3().crossVectors(toCam, up));
    const q = new T.Quaternion().setFromRotationMatrix(m1.multiply(m0.invert()));   // (the world rotation taking the book's own basis to the standing one)
    const target = book.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q);
    book.quaternion.slerpQuaternions(Q0.clone(), target, k); book.updateMatrixWorld(true);
  };
}
