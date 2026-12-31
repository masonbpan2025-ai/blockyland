// The shock of a blow in the air (the body-fight skill test, tag opus; the user's note 1 of 2026-12-22: "when powerful punch or
// kick on the opponent happens, add some shock wave type of effect and body shaking"). A pressure ring that leaves the contact,
// thin and pale with a darker trough behind it, and a few short streaks of driven air. It is air, not power: no glow of its own
// (its light is the light it is given), gone in a quarter of a second at most, and spent before a face can be hidden by it.
//   shockAt(e, t)            where a shock is in its life: { u, radius, alpha }, or null (pure: tests/cineBodyFightOpus.test.js)
//   createShocks(scene, o)   -> { add(e), update(t, shot), group }   a small pool of quads, a function of the time alone
//   e: { t, at: [x, y, z], way: [x, y, z] (the way the blow goes), grade, width (metres when it is spent), life (s), air (0-1),
//        lens: [x, y, z] (it turns part of the way to it), shot (drawn in this shot only), flat (it hugs a floor or a wall) }
import * as T from 'three';

const ease = u => 1 - (1 - u) ** 2.4;
export function shockAt(e, t) {
  const age = t - e.t; if (age < -1e-6 || age >= e.life || !(e.width > 0)) return null;
  const u = Math.max(0, age) / e.life;
  return { u, radius: e.width / 2 * (.24 + .76 * ease(u)), alpha: e.air * Math.min(1, .55 + u * 5) * (1 - u) ** .8 };
}

const VERT = `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `
varying vec2 vP; uniform float uU, uAlpha, uSeed, uCells, uGrade; uniform vec3 uLight, uDark;
float h1(float n) { return fract(sin(n * 127.1 + uSeed * 31.7) * 43758.5453); }
float vn(float a, float k) { float x = a * k, i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(mod(i, k) + k), h1(mod(i + 1.0, k) + k), f); }
void main() {
  vec2 p = (floor(vP * uCells) + 0.5) / uCells;               // (drawn in the world's own small squares)
  float r = length(p), a = atan(p.y, p.x) / 6.2831853 + 0.5;
  float R = 0.80 - 0.05 * vn(a, 9.0), w = mix(0.135, 0.075, uU);  // the ring sits at the quad's 0.8; the quad itself grows
  float d = r - R, crest = exp(-pow(d / (d > 0.0 ? w * 0.45 : w), 2.0)), trough = exp(-pow((d + w * 2.1) / (w * 1.1), 2.0));
  float broken = 0.45 + 0.55 * smoothstep(0.18, 0.62, vn(a, 14.0));
  float n = 26.0 + 10.0 * uGrade, s = floor(a * n), on = step(1.0 - 0.13 * uGrade, h1(s + 3.0)), c = abs(fract(a * n) - 0.5) * 2.0, len = 0.10 + 0.16 * h1(s + 9.0);
  float streak = on * (1.0 - smoothstep(0.35, 0.8, c)) * smoothstep(R - 0.34, R - 0.08, r) * (1.0 - smoothstep(R + len * 0.5, R + len, r));
  float inner = (1.0 - smoothstep(0.0, R, r)) * 0.10 * (1.0 - uU);
  float light = max(crest * broken, streak * 0.72) + inner, dark = trough * 0.42 * broken, A = clamp(light + dark, 0.0, 1.0) * uAlpha;
  A *= step(0.02, A); // (no discard: see cineCatapultOpusDust.js)
  gl_FragColor = vec4(mix(uDark, uLight, light / max(1e-4, light + dark)), A);
}`;

export function createShocks(scene, { pool = 5, light = 0xe9e6da, level = 1, dark = 0x26282a, cell = .028 } = {}) {
  const list = [], group = new T.Group(); group.name = 'shock waves'; scene.add(group);
  const quads = Array.from({ length: pool }, (_, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uU: { value: 0 }, uAlpha: { value: 0 }, uSeed: { value: 0 }, uCells: { value: 24 }, uGrade: { value: 2 }, uLight: { value: new T.Color(light).multiplyScalar(level) }, uDark: { value: new T.Color(dark).multiplyScalar(level) } } }));
    m.visible = false; m.frustumCulled = false; m.renderOrder = 6; m.name = `shock ${i}`; m.userData.compact = false; group.add(m); return m;
  });
  const n = new T.Vector3(), z = new T.Vector3(0, 0, 1), way = new T.Vector3(), eye = new T.Vector3(), at = new T.Vector3();
  return {
    group, list,
    add(e) { list.push({ seed: list.length + 1, air: 1, life: .2, ...e }); list.sort((a, b) => a.t - b.t); },
    update(t, shot) {
      let k = 0; for (const m of quads) m.visible = false;
      for (const e of list) {
        if (k >= pool) break; if (e.shot !== undefined && shot !== undefined && e.shot !== shot) continue; const s = shockAt(e, t); if (!s) continue;
        const m = quads[k++], u = m.material.uniforms; at.fromArray(e.at); way.fromArray(e.way ?? [0, 0, 1]); if (way.lengthSq() < 1e-6) way.set(0, 0, 1); way.normalize();
        n.copy(way); if (!e.flat && e.lens) { eye.fromArray(e.lens).sub(at).normalize(); if (n.dot(eye) < 0) n.negate(); n.multiplyScalar(.75).add(eye).normalize(); at.addScaledVector(eye, .1); }
        at.addScaledVector(way, s.radius * (e.flat ? 0 : .3)); // (it travels on the way the blow went)
        m.position.copy(at); m.quaternion.setFromUnitVectors(z, n); m.scale.setScalar(s.radius / .8);
        u.uU.value = s.u; u.uAlpha.value = s.alpha; u.uSeed.value = e.seed; u.uGrade.value = e.grade ?? 2; u.uCells.value = Math.max(10, s.radius / .8 / cell); m.visible = true;
      }
    },
  };
}
