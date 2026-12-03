// A0: the closed sword-fight test's moves played on the field (BENCH_ANNOTATED.md R08-R10: createMoves at the test's own
// place while it solves, then every pose moved to the field by one turn and one offset).
import { createMoves } from '../../swordFightMoves.js';

export function makeDuel(ctx, { q, r, X0, Z0, th, act5Step = false, warm = null }) {
  const Q = ctx.cast[q], Rf = ctx.cast[r], c = Math.cos(th), s = Math.sin(th);
  const toField = w => ({ ...w, x: X0 + w.x * c + w.z * s, z: Z0 - w.x * s + w.z * c, yaw: (w.yaw ?? 0) + th });
  const P = { ready: false, off: {} };
  const pose = (fig, w, t, k) => { const name = fig === Q ? q : r; let ww = P.ready ? toField(w) : w; const o = P.ready && P.off[name]; if (o) ww = { ...ww, x: ww.x + o[0], z: ww.z + o[1] }; ctx.act(name, ww, t, k); };
  const MV = createMoves({ balin: Q, raider: Rf }, { GY: ctx.GY, pose, act5Step });
  // (the stands are solved lazily, on the first frames played: play the shot's span once at the test's own place first)
  if (warm) for (let tt = warm.from - .5; tt <= warm.to + .05; tt += 1 / 60) MV.direct[warm.scene](MV.warp.film(tt));
  P.ready = true;
  const V = p => ctx.v(X0 + p.x * c + p.z * s, p.y, Z0 - p.x * s + p.z * c);
  /** One of the test's lenses moved to the field, its own lens dropped (the harness gives the few's). */
  const lens = (cam, tt) => { const k = cam(tt); return { pos: V(k.pos), look: V(k.look), fov: k.fov ?? 40, roll: k.roll ?? 0 }; };
  /** A direction [dx, dz] of the test's turned onto the field. */
  const dir = d => [d[0] * c + d[1] * s, -d[0] * s + d[1] * c];
  return { MV, lens, dir, toField, Q, R: Rf, off: P.off };
}
