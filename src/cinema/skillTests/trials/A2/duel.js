// A2's helper for R08-R10: one act of the closed sword-fight test played on the field (BENCH_ANNOTATED R08-R10).
import { createMoves } from '../../swordFightMoves.js';

/** duel(ctx, { q, r, ox, oz, th, offset, act5Step }) -> { MV, toField(w), cam(name, t), clock(s) } */
export function duel(ctx, { q, r, ox, oz, th, offset, act5Step = false }) {
  const { cast, GY } = ctx, c = Math.cos(th), s_ = Math.sin(th);
  let field = false;
  const nameOf = fig => (fig === cast[q] ? q : r);
  const toField = w => (field ? { ...w, x: ox + w.x * c + w.z * s_, z: oz - w.x * s_ + w.z * c, yaw: w.yaw + th } : w);
  const pose = (fig, w, t, k) => ctx.act(nameOf(fig), toField(w), t, k);
  const MV = createMoves({ balin: cast[q], raider: cast[r] }, { GY, pose, ...(act5Step ? { act5Step: true } : {}) });
  field = true;
  const fieldPt = p => ctx.v(ox + p.x * c + p.z * s_, p.y, oz - p.x * s_ + p.z * c);
  return {
    MV, offset, toField,
    clock: s => MV.warp.film(s - offset),
    cam(name, t) { const k = MV.cams[name](t - offset), o = { ...k }; delete o.lens; o.pos = fieldPt(k.pos); o.look = fieldPt(k.look); return o; },
  };
}
