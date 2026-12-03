// A1's small helpers (BUILD_TRIALS arm A1).
export const lerp3 = (ctx, a, b, k) => ctx.v(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
/** keyed lens: keys [[f, pos[x,h,z], look[x,h,z]]], h above GY; straight between keys */
export function keyed(ctx, keys, f) {
  let i = 0; while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
  const [f0, p0, l0] = keys[i], [f1, p1, l1] = keys[Math.min(i + 1, keys.length - 1)];
  const k = f1 === f0 ? 0 : Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
  const P = lerp3(ctx, p0, p1, k), L = lerp3(ctx, l0, l1, k); P.y += ctx.GY; L.y += ctx.GY; return { pos: P, look: L };
}
/** the left-arm keys of a pose */
export const leftArm = p => Object.fromEntries(Object.entries(p).filter(([k]) => /^(arm|elbow|wrist|shrug)L$/.test(k)));
export const easeOut = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 2;
