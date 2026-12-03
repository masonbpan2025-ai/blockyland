// A0's small helpers for its shot modules (lens keys, straight between them).
/** Keyed lens: keys [[f, [x, y, z] pos, [x, y, z] look]], straight between keys; y given as height above GY. */
export function keyed(ctx, keys) {
  return f => {
    let i = 0; while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1] ?? a, k = b[0] === a[0] ? 0 : ctx.clamp((f - a[0]) / (b[0] - a[0]));
    const L = (p, q) => ctx.v(ctx.lerp(p[0], q[0], k), ctx.GY + ctx.lerp(p[1], q[1], k), ctx.lerp(p[2], q[2], k));
    return { pos: L(a[1], b[1]), look: L(a[2], b[2]) };
  };
}
/** Straight from p0 to p1 over frames 0..n ([x, h, z] with h above GY). */
export function line(ctx, p0, p1, n, f) { const k = ctx.clamp(f / n); return ctx.v(ctx.lerp(p0[0], p1[0], k), ctx.GY + ctx.lerp(p0[1], p1[1], k), ctx.lerp(p0[2], p1[2], k)); }
/** The left arm keys of a pose. */
export const leftArm = p => Object.fromEntries(Object.entries(p).filter(([k]) => /L$/.test(k) && /^(arm|elbow|wrist|shrug|fore)/.test(k)));
export const rightArm = p => Object.fromEntries(Object.entries(p).filter(([k]) => /R$/.test(k) && /^(arm|elbow|wrist|shrug|fore)/.test(k)));
/** A walk of `steps` steps (no slide): the mark moves by D = [dx, dz] (world m) over k 0..1 and each foot in turn is
 *  lifted and set down D further on, the other planted. q must carry footL/footR (a stance pose). */
export function stepped(ctx, fig, q, mark, D, k, steps = 2) {
  if (!q.footL || !q.footR || k <= 0) return { q, mark };
  const U = (fig.height ?? 2) * (fig.baseScale ?? 1), yaw = mark.yaw, fw = [-Math.sin(yaw), -Math.cos(yaw)], rt = [Math.cos(yaw), -Math.sin(yaw)];
  const kk = Math.min(1, k), m = [D[0] * kk, D[1] * kk], loc = d => [(d[0] * rt[0] + d[1] * rt[1]) / U, (d[0] * fw[0] + d[1] * fw[1]) / U];
  const out = { ...q }; let first = 'footR';
  { const b = loc(D); if (b[1] < 0) first = (q.footL[1] < q.footR[1]) ? 'footL' : 'footR'; else first = (q.footL[1] > q.footR[1]) ? 'footL' : 'footR'; }
  const feet = [first, first === 'footL' ? 'footR' : 'footL'];
  for (const [i, key] of feet.entries()) {
    // foot i moves on steps i, i+2, ...: its share of D at k
    let share = 0, lift = 0;
    for (let n = i; n < steps; n += 2) { const a = n / steps, b = (n + 1) / steps, u = ctx.clamp((kk - a) / (b - a)); share += u * (1 / Math.ceil((steps - i) / 2)); if (u > 0 && u < 1) lift = Math.sin(Math.PI * u); }
    const fd = [D[0] * share, D[1] * share], rel = loc([fd[0] - m[0], fd[1] - m[1]]);
    out[key] = [q[key][0] + rel[0], q[key][1] + rel[1], (q[key][2] ?? 0) + .035 * lift];
  }
  return { q: out, mark: { ...mark, x: mark.x + m[0], z: mark.z + m[1] } };
}
/** A unit [dx, dz] for a bearing (degrees clockwise from north). */
export const dirOf = b => [Math.sin(b * Math.PI / 180), -Math.cos(b * Math.PI / 180)];
/** Something let go by a fist: in setup, after st is final; returns pose(s) to call every frame. */
export function dropProp(ctx, st, prop, fAt, sAt, dir, far = .45) {
  ctx.posedAt(fAt, st); prop.updateMatrixWorld(true);
  const from = { pos: prop.getWorldPosition(ctx.v(0, 0, 0)), quat: prop.getWorldQuaternion(new ctx.T.Quaternion()) }, sc = prop.getWorldScale(ctx.v(1, 1, 1));
  const path = ctx.A.dropPath({ from, at: sAt, ground: ctx.GY, dir, frames: 8, far });
  const clone = prop.clone(true); clone.visible = false; clone.scale.copy(sc); clone.traverse(o => { o.userData = { ...o.userData, compact: false }; }); ctx.scene.add(clone);
  return s => { const p = path(s); prop.visible = !p; clone.visible = !!p; if (p) { clone.position.copy(p.pos); clone.quaternion.copy(p.quat); } };
}
