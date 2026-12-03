// Arm D2, fix 1, crew-1: where a world point lands in a shot's frame (HARNESS_API.md section 2's lens; the order's tool).
/** A part's world position on the frame just posed (its own matrices brought up to date first). */
export function worldOf(ctx, obj) {
  obj.updateWorldMatrix(true, false);
  return obj.getWorldPosition(ctx.v(0, 0, 0));
}
/**
 * project(ctx, cam, p) -> [x, y] in -1..1, y up (the visible picture is |y| <= 0.894), for a lens { pos, look, fov }.
 * cam is the shot's base lens for that frame (before impactCam / fightWhip / fewLens change its `lens`).
 */
export function project(ctx, cam, p) {
  const f = cam.look.clone().sub(cam.pos).normalize(), r = new ctx.T.Vector3().crossVectors(f, ctx.v(0, 1, 0)).normalize();
  const u = new ctx.T.Vector3().crossVectors(r, f), d = p.clone().sub(cam.pos), z = d.dot(f), th = Math.tan(cam.fov * Math.PI / 360);
  if (!(z > .05)) return [NaN, NaN];
  return [d.dot(r) / (z * th * 16 / 9), d.dot(u) / (z * th)];
}
