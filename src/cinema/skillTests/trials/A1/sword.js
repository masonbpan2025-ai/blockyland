// A1: the close fights (R08-R10) play the closed sword-fight test's acts by its own moves, moved to the field
// (BENCH_ANNOTATED.md R08-R10: solve at the test's origin, then x' = X0 + x cos th + z sin th, z' = Z0 - x sin th + z cos th, yaw' = yaw + th).
import { createMoves } from '../../swordFightMoves.js';

export function swordSetup(ctx, { q, r, X0, Z0, th, act5Step = false }) {
  const st = { field: false, X0, Z0, th };
  const nameOf = new Map([[ctx.cast[q], q], [ctx.cast[r], r]]);
  const c = Math.cos(th), s = Math.sin(th);
  st.toField = (x, z) => [X0 + x * c + z * s, Z0 - x * s + z * c];
  const pose = (fig, w, t, k) => {
    const name = nameOf.get(fig); if (!name) return;
    if (!st.field) { ctx.act(name, w, t, k); return; }
    const [x, z] = st.toField(w.x, w.z);
    ctx.act(name, { ...w, x, z, yaw: (w.yaw ?? 0) + th }, t, k);
  };
  st.MV = createMoves({ balin: ctx.cast[q], raider: ctx.cast[r] }, { GY: ctx.GY, pose, ...(act5Step ? { act5Step: true } : {}) });
  st.field = true;
  st.cam = (name, tt) => {
    const k = st.MV.cams[name](tt), P = k.pos, L = k.look;
    const [px, pz] = st.toField(P.x, P.z), [lx, lz] = st.toField(L.x, L.z);
    return { pos: ctx.v(px, P.y, pz), look: ctx.v(lx, L.y, lz), fov: k.fov ?? 40, roll: k.roll ?? 0 };
  };
  return st;
}
