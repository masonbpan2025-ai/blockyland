// A1b's helper for R08-R10: a pair of the close fights plays the closed sword-fight test's moves (swordFightMoves.js),
// solved at the test's own place, then moved to the field (BENCH_ANNOTATED.md R08-R10).
import { createMoves } from '../../swordFightMoves.js';

export function makeDuel(ctx, { q, r, X, Z, th, off, act5Step = false }) {
  const names = new Map([[ctx.cast[q], q], [ctx.cast[r], r]]), c = Math.cos(th), sn = Math.sin(th);
  const toField = (x, z) => [X + x * c + z * sn, Z - x * sn + z * c];
  let placed = false;
  const pose = (fig, w, t, k) => {
    const name = names.get(fig); if (!name) return;
    if (!placed) { ctx.act(name, w, t, k); return; }
    const [x, z] = toField(w.x, w.z);
    ctx.act(name, { ...w, x, z, yaw: (w.yaw ?? 0) + th }, t, k);
  };
  const MV = createMoves({ balin: ctx.cast[q], raider: ctx.cast[r] }, { GY: ctx.GY, pose, act5Step });
  placed = true;
  const camOf = name => t => { const k = MV.cams[name](t - off); const [px, pz] = toField(k.pos.x, k.pos.z), [lx, lz] = toField(k.look.x, k.look.z);
    return { pos: ctx.v(px, k.pos.y, pz), look: ctx.v(lx, k.look.y, lz), fov: k.fov ?? 40, roll: k.roll ?? 0 }; };
  return { MV, toField, camOf, film: s => MV.warp.film(s - off), off, th };
}
