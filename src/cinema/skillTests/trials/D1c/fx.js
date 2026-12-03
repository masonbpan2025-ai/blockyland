// A small spark burst where two blades (or a blade and a board) meet: a Points cloud, additive, gone in a third of a second.
// sparks(ctx, { at, t0, n, life, speed, color }) -> t => (moves the cloud to scene time t)
export function sparks(ctx, { at, t0, n = 14, life = .32, speed = 1.6, color = 0xffe2a8 }) {
  const T = ctx.T;
  const geo = new T.BufferGeometry();
  const pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * .7, e = (i % 5) / 5 * 1.1 + .15, v = speed * (.5 + (i % 7) / 9);
    vel.push([Math.cos(a) * v * .8, Math.sin(e) * v, Math.sin(a) * v * .8]);
    pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const mat = new T.PointsMaterial({ color, size: .07, transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.userData.compact = false; pts.visible = false;
  ctx.scene.add(pts);
  return t => {
    const u = t - t0;
    if (u < 0 || u > life) { pts.visible = false; return; }
    pts.visible = true;
    const p = geo.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const v = vel[i], k = u;
      p[i * 3] = at.x + v[0] * k;
      p[i * 3 + 1] = at.y + v[1] * k - 4.9 * k * k;
      p[i * 3 + 2] = at.z + v[2] * k;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - u / life) ** .7;
  };
}
