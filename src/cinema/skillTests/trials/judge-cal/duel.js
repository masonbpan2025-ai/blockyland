// BUILD_TRIALS arm B1: a pair of the closed sword test (swordFightMoves.js) moved onto the field. Used by R08, R09, R10.
// createMoves solves its stands and contacts at the test's own origin WHILE it runs (through the pose callback), so the
// callback poses at the test's place during createMoves and on the field after it (x', z' turned by th and moved).
import { createMoves } from '../../swordFightMoves.js';

export function makeDuel(ctx, { q, r, x0, z0, th, off, act5Step = false }) {
  const names = new Map([[ctx.cast[q], q], [ctx.cast[r], r]]), c = Math.cos(th), sn = Math.sin(th);
  const X = (x, z) => [x0 + x * c + z * sn, z0 - x * sn + z * c];
  let field = false;
  const pose = (fig, w, t, k) => {
    const n = names.get(fig);
    if (!field) return ctx.act(n, w, t, k);                       // the test's own place, while createMoves solves
    const [x, z] = X(w.x, w.z);
    ctx.act(n, { ...w, x, z, yaw: w.yaw + th }, t + off, k);      // the field, on the battle's clock
  };
  const MV = createMoves({ balin: ctx.cast[q], raider: ctx.cast[r] }, { GY: ctx.GY, pose, act5Step });
  field = true;
  const camOf = (cam, tt) => { const { lens, ...k } = cam(tt); const [px, pz] = X(k.pos.x, k.pos.z), [lx, lz] = X(k.look.x, k.look.z);
    return { ...k, pos: ctx.v(px, k.pos.y, pz), look: ctx.v(lx, k.look.y, lz) }; };
  return { MV, X, camOf };
}
