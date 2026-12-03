// BUILD_TRIALS harness v2: sparks where two blades meet, chips where a blade meets a board: a flash and short bright streaks
// thrown out from the meeting. Taken from arm B3 (its sparks.js, gate G3; the judges met R08-1 on it), with `colors`, `speed`
// and `flash` options added for the chips. The harness finds every meeting of a close shot itself (film.js, contactsOf).
import * as T from 'three';

/** The closest points of segments a0-a1 and b0-b1: { pa, pb, gap, u, w } (u, w: along each, 0..1). */
export function closestOnSegments(a0, a1, b0, b1) {
  const d1 = a1.clone().sub(a0), d2 = b1.clone().sub(b0), r = a0.clone().sub(b0);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b;
  const cl = x => Math.min(1, Math.max(0, x));
  let u = den > 1e-12 ? cl((b * f - c * e) / den) : 0, w = (b * u + f) / e;
  if (w < 0) { w = 0; u = cl(-c / a); } else if (w > 1) { w = 1; u = cl((b - c) / a); }
  const pa = a0.clone().addScaledVector(d1, u), pb = b0.clone().addScaledVector(d2, w);
  return { pa, pb, gap: pa.distanceTo(pb), u, w };
}

/** A seeded random in [0, 1). */
const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/**
 * createSparks(scene, { at, s0, axis, toward, n, seed }) -> { update(s), sparks, flash }.
 * at: the crossing (Vector3); s0: the clash (battle s); axis: the hemisphere's middle (unit); toward: the unit vector to the
 * lens, added at 0.4 to every spark's way. Each spark: 2.5-5 m/s, gravity, 3-5 frames of life, stretched x3-4 along its
 * way. The flash: a small white-hot sphere on the clash's frame and the next. Everything hidden outside [s0 - lead, s0 + 0.2].
 * lead: how long before s0 the sparks are already out (so the clash's own frame shows them leaving, not a dot).
 */
export function createSparks(scene, { at, s0, axis, toward, n = 18, seed = 7, lead = .4 / 30, fps = 30, colors = [0xffffff, 0xfff2a8, 0xffca66], speed: sp = [2.5, 2.5], size: sz = [.02, .015], flash: withFlash = true } = {}) {
  const R = rng(seed), cols = colors;
  const mats = cols.map(color => new T.MeshBasicMaterial({ color, toneMapped: false }));
  const ax = axis.clone().normalize(), up = new T.Vector3(0, 1, 0);
  const e1 = new T.Vector3().crossVectors(Math.abs(ax.y) > .9 ? new T.Vector3(1, 0, 0) : up, ax).normalize(), e2 = new T.Vector3().crossVectors(ax, e1);
  const sparks = [];
  for (let i = 0; i < n; i++) {
    const size = sz[0] + sz[1] * R(), geo = new T.BoxGeometry(size, size, size);
    const m = new T.Mesh(geo, mats[i % 3]); m.name = 'spark'; m.visible = false; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
    m.userData.compact = false; scene.add(m);
    // a direction in the hemisphere round the axis (cosine-weighted: most near the middle, some to the side)
    const ph = 2 * Math.PI * R(), ct = Math.sqrt(R()), stt = Math.sqrt(1 - ct * ct);
    const dir = ax.clone().multiplyScalar(ct).addScaledVector(e1, stt * Math.cos(ph)).addScaledVector(e2, stt * Math.sin(ph));
    dir.addScaledVector(toward, .4).normalize();
    const speed = sp[0] + sp[1] * R(), life = (3 + 2 * R()) / fps, stretch = 3 + R();
    sparks.push({ m, v: dir.multiplyScalar(speed), life, stretch, birth: s0 - lead * R() });
  }
  const flash = new T.Mesh(new T.SphereGeometry(.06, 12, 8), new T.MeshBasicMaterial({ color: 0xfffbe8, toneMapped: false }));
  flash.name = 'spark flash'; flash.visible = false; flash.castShadow = false; flash.frustumCulled = false; flash.position.copy(at); flash.userData.compact = false; scene.add(flash);
  const Z = new T.Vector3(0, 0, 1), vel = new T.Vector3(), G = 9.8, eps = 1e-4;
  function update(s) {
    const on = s >= s0 - lead - eps && s <= s0 + .2;
    // the flash: the clash's frame and the next (a little smaller on the second)
    const fl = withFlash && on && s >= s0 - eps && s < s0 + 2 / fps - eps;
    flash.visible = fl; if (fl) { flash.scale.setScalar(s < s0 + 1 / fps - eps ? 1 : .6); flash.updateMatrixWorld(true); }
    for (const p of sparks) {
      const age = s - p.birth, live = on && age >= -eps && age < p.life;
      p.m.visible = live; if (!live) continue;
      const a = Math.max(0, age);
      p.m.position.copy(at).addScaledVector(p.v, a); p.m.position.y -= .5 * G * a * a;
      vel.copy(p.v); vel.y -= G * a;
      p.m.quaternion.setFromUnitVectors(Z, vel.clone().normalize());
      // a streak: long while fast, shorter as it dies
      const k = 1 - .5 * (a / p.life);
      p.m.scale.set(k, k, p.stretch * k);
      p.m.updateMatrixWorld(true);
    }
  }
  return { update, sparks, flash };
}
