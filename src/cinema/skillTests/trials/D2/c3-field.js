// Arm D2, crew-3: the closed sword-fight test's own moves (swordFightMoves.js, createMoves), played on the field.
// createMoves solves its stands and contacts at the test's own origin WHILE it runs, so the pose callback leaves the two
// figures there until it returns; after that every pose and every lens is moved to the field by a turn and a place.
//   fieldMoves(ctx, { q, r, X0, Z0, th, act5Step }) -> { MV, camOf, dirOf }
//     q, r     the cast names of Balin (right-handed, board on the left) and the raider (sword in the left hand)
//     X0, Z0   where the test's origin stands on the field
//     th       the turn, radians counter-clockwise seen from above (the test's +x goes to bearing 90 - th degrees)
import { createMoves } from '../../swordFightMoves.js';

/** Where a world point lands in the picture (x, y in -1..1 of the frame, y up; the visible picture is |y| <= .894) for the
 * lens `cam` this frame. (BUILD_TRIALS fix orders, "Seeing where a point lands in the picture".) */
export function project(ctx, cam, p) {
  const f = cam.look.clone().sub(cam.pos).normalize(), r = new ctx.T.Vector3().crossVectors(f, ctx.v(0, 1, 0)).normalize();
  const u = new ctx.T.Vector3().crossVectors(r, f), d = p.clone().sub(cam.pos), z = d.dot(f), th = Math.tan(cam.fov * Math.PI / 360);
  return [d.dot(r) / (z * th * 16 / 9), d.dot(u) / (z * th)];
}

export function fieldMoves(ctx, { q, r, X0, Z0, th, act5Step = false }) {
  const c = Math.cos(th), sn = Math.sin(th);
  const toX = (x, z) => X0 + x * c + z * sn, toZ = (x, z) => Z0 - x * sn + z * c;
  let onField = false;
  const nameOf = fig => (fig === ctx.cast[q] ? q : r);
  const pose = (fig, w, t, k) => ctx.act(nameOf(fig), onField ? { ...w, x: toX(w.x, w.z), z: toZ(w.x, w.z), yaw: w.yaw + th } : w, t, k);
  const MV = createMoves({ balin: ctx.cast[q], raider: ctx.cast[r] }, { GY: ctx.GY, pose, act5Step });
  onField = true;
  // its lens, dropped (the harness gives the few's own): only the key fields are carried over
  const camOf = cam0 => ({
    pos: ctx.v(toX(cam0.pos.x, cam0.pos.z), cam0.pos.y, toZ(cam0.pos.x, cam0.pos.z)),
    look: ctx.v(toX(cam0.look.x, cam0.look.z), cam0.look.y, toZ(cam0.look.x, cam0.look.z)),
    fov: cam0.fov,
    roll: cam0.roll ?? 0,
  });
  return { MV, camOf, dirOf: ([dx, dz]) => [dx * c + dz * sn, -dx * sn + dz * c] };
}
