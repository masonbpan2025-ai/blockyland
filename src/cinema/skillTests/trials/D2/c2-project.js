// c2-project.js · where a world point lands in the picture of a lens (BUILD_TRIALS fix 1, R12).
// x, y from -1 to 1, y up; the visible picture is |y| <= 0.894. Use the shot's base lens (before any impactCam wrap).
export function project(ctx, cam, p) {
  const f = cam.look.clone().sub(cam.pos).normalize(), r = new ctx.T.Vector3().crossVectors(f, ctx.v(0, 1, 0)).normalize();
  const u = new ctx.T.Vector3().crossVectors(r, f), d = p.clone().sub(cam.pos), z = d.dot(f), th = Math.tan(cam.fov * Math.PI / 360);
  return [d.dot(r) / (z * th * 16 / 9), d.dot(u) / (z * th)];
}
