import * as T from 'three';

// Clip 17's water kit (INVENTIONS I-41): small square drops of the game's drop blue (as clip 12's), thrown up at a point on the water's surface on the film's clock: the splashes at the hooves in the ford (a burst at every hoof that comes down in it, from the horse
// kit's own footfalls) and the emerald's splash; with the rings that spread from the emerald's splash (flat rings on the surface, pale blue, never white). Every frame is a function of the time alone (the drops of an event are hashed from its number), so the renderer may jump about.
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export function makeWater({ scene, surfaceY, max = 1600 }) {
  const events = [];                                              // { t, x, z, n, up, out, r, life, seed }
  const WET = new T.MeshBasicMaterial({ color: 0x5aa6e0, transparent: true, opacity: .9, depthWrite: false });   // the game's drop blue (src/waterSplashes.js 0xa9dfff), deeper so it never blooms white; unlit
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1.6, 1.6, 1.6), WET, max); mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh);
  const rings = [], ringMat = new T.MeshBasicMaterial({ color: 0xbcd8ee, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
  const ringGeo = new T.RingGeometry(.9, 1, 48); ringGeo.rotateX(-PI / 2);
  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3();
  let sorted = true, maxLife = 1;
  const api = {
    /** a burst at (x, z) at time t: n drops, up [m/s lo, hi], out [lo, hi], r (half-size) [lo, hi], life s */
    burst(t, x, z, { n = 7, up = [1.2, 2.6], out = [.3, 1.1], r = [.02, .036], life = .8 } = {}) { events.push({ t, x, z, n, up, out, r, life, seed: events.length + 1 }); sorted = false; maxLife = Math.max(maxLife, life); },
    ring(t, x, z, { size = 2.4, life = 1.8, count = 2 } = {}) { for (let i = 0; i < count; i++) { const m = new T.Mesh(ringGeo, ringMat.clone()); m.visible = false; m.renderOrder = 3; scene.add(m); rings.push({ t: t + i * .28, x, z, size: size * (1 - .25 * i), life, m }); } },
    update(t) {
      if (!sorted) { events.sort((a, b) => a.t - b.t); sorted = true; }
      let lo = 0, hi = events.length;                              // the first event not older than maxLife
      while (lo < hi) { const mid = (lo + hi) >> 1; if (events[mid].t < t - maxLife) lo = mid + 1; else hi = mid; }
      let k = 0;
      for (let i = lo; i < events.length && events[i].t <= t && k < max; i++) {
        const e = events[i], u = t - e.t; if (u > e.life) continue;
        for (let j = 0; j < e.n && k < max; j++) {
          const a = hash(e.seed, j) * PI * 2, sp = e.out[0] + (e.out[1] - e.out[0]) * hash(e.seed, j + 40), vy = e.up[0] + (e.up[1] - e.up[0]) * hash(e.seed, j + 80), r = e.r[0] + (e.r[1] - e.r[0]) * hash(e.seed, j + 120);
          const y = surfaceY + .03 + vy * u - 4.9 * u * u; if (y < surfaceY) continue;
          M.compose(P.set(e.x + Math.cos(a) * sp * u, y, e.z + Math.sin(a) * sp * u), Q.identity(), S.set(r, r * 1.25, r)); mesh.setMatrixAt(k++, M);
        }
      }
      mesh.count = k; mesh.instanceMatrix.needsUpdate = true;
      for (const g of rings) { const u = (t - g.t) / g.life, on = u > 0 && u < 1; g.m.visible = on; if (on) { g.m.position.set(g.x, surfaceY + .02, g.z); g.m.scale.setScalar(.15 + g.size * (1 - (1 - u) ** 2)); g.m.material.opacity = .45 * (1 - u) * Math.min(1, u * 8); } }
    },
  };
  return api;
}
const PI = Math.PI;
