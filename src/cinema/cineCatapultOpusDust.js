// Dust and smoke for a siege, each cloud a function of time (nothing is simulated, so any frame can be drawn first):
//   burst    the ball that grows out of a struck wall over 8 frames, hangs, and drifts down its face
//   trails   what falling masonry drags behind it
//   roll     the skirt that runs out along the ground from a landing
//   column   smoke that climbs from a fire
//   drift    dust that crosses a plain between the ranks
// Every puff is a camera-facing disc worn away by noise and lit from above, a part of one instanced draw call, sorted far
// to near. The cloud's own shape is in the shader; nothing here is a texture file.
//   const air = createAir(scene, { max: 1400 });  const src = [burst({...}), column({...})];
//   air.draw(t, camera, src, { sun, light, shade })
import * as T from 'three';
import { rngOf } from './cineCatapultOpusBreak.js';

const VERT = `
attribute vec4 aPos; attribute vec4 aTint; attribute vec4 aMisc; // place + radius; colour + opacity; turn, seed, wear, floor
varying vec2 vUv; varying vec4 vTint; varying vec3 vMisc; varying float vUp; varying float vDist;
void main() {
  vUv = position.xy * 2.0; vTint = aTint; vMisc = aMisc.xyz;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 w = aPos.xyz + (right * position.x + up * position.y) * 2.0 * aPos.w;
  vUp = (w.y - aMisc.w) / (aPos.w * .55 + .001); vec4 mv = viewMatrix * vec4(w, 1.0); vDist = -mv.z / max(.6, aPos.w * .9); gl_Position = projectionMatrix * mv;
  vFogDepth2 = -mv.z;
}`;
const FRAG = `
varying vec2 vUv; varying vec4 vTint; varying vec3 vMisc; varying float vUp; varying float vDist;
uniform vec3 uSun, uLight, uShade, fogColor; uniform float fogNear, fogFar;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float r = length(vUv); // (no discard here: with Vulkan it drew a dotted white outline round the puffs. A clear pixel changes nothing: blended, no depth written)
  float c = cos(vMisc.x), s = sin(vMisc.x); vec2 q = mat2(c, -s, s, c) * vUv, o = vec2(vMisc.y * 37., vMisc.y * 17.);
  float n = n2(q * 2.1 + o) * .5 + n2(q * 4.6 + o * 1.7) * .3 + n2(q * 9.5 + o * 2.3) * .2;
  float body = 1. - smoothstep(.18, 1., r + (n - .5) * 1.15 * (0.6 + vMisc.z));
  float a = body * smoothstep(vMisc.z * .62, vMisc.z * .62 + .34, n + body * .35) * vTint.a * smoothstep(-.05, 1., vUp) * smoothstep(.25, 1.3, vDist);
  a *= step(r, 1.) * step(.004, a);
  vec3 N = normalize(vec3(vUv * .85 + (n - .5) * .9, .75)); float lit = clamp(dot(N, uSun) * .5 + .5, 0., 1.); lit = lit * (.62 + .5 * n);
  vec3 col = vTint.rgb * mix(uShade, uLight, lit);
  col = mix(col, fogColor, smoothstep(fogNear, fogFar, vFogDepth2));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createAir(scene, { max = 1400 } = {}) {
  const g = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.instanceCount = 0;
  const A = ['aPos', 'aTint', 'aMisc'].map(k => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; });
  const mat = new T.ShaderMaterial({ vertexShader: 'varying float vFogDepth2;\n' + VERT, fragmentShader: 'varying float vFogDepth2;\n' + FRAG, transparent: true, depthWrite: false,
    uniforms: { uSun: { value: new T.Vector3(.4, .8, .3) }, uLight: { value: new T.Color(1, 1, 1) }, uShade: { value: new T.Color(.4, .4, .45) }, fogColor: { value: new T.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 } } });
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'dust and smoke'; mesh.castShadow = false; scene.add(mesh);
  const buf = [], fr = new T.Frustum(), pm = new T.Matrix4(), sph = new T.Sphere(), dir = new T.Vector3();
  mesh.onBeforeRender = () => { if (scene.fog) { mat.uniforms.fogColor.value.copy(scene.fog.color); mat.uniforms.fogNear.value = scene.fog.near; mat.uniforms.fogFar.value = scene.fog.far; } };
  return { mesh, mat, count: 0, draw(t, camera, sources, { sun, light, shade } = {}) {
    buf.length = 0; camera.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); camera.getWorldDirection(dir);
    if (sun) mat.uniforms.uSun.value.copy(sun).transformDirection(camera.matrixWorldInverse); if (light) mat.uniforms.uLight.value.copy(light); if (shade) mat.uniforms.uShade.value.copy(shade);
    const c = camera.position, emit = (x, y, z, r, R, G, B, a, turn, seed, wear, floor) => { if (a < .008) return; sph.center.set(x, y, z); sph.radius = r; if (!fr.intersectsSphere(sph)) return; buf.push([x, y, z, r, R, G, B, a, turn, seed, wear, floor, (x - c.x) * dir.x + (y - c.y) * dir.y + (z - c.z) * dir.z]); };
    for (const s of sources) s(t, emit);
    buf.sort((a, b) => b[12] - a[12]); const n = Math.min(max, buf.length), off = buf.length - n; // (over the count, the farthest go)
    for (let i = 0; i < n; i++) { const b = buf[i + off]; A[0].array.set([b[0], b[1], b[2], b[3]], i * 4); A[1].array.set([b[4], b[5], b[6], b[7]], i * 4); A[2].array.set([b[8], b[9], b[10], b[11]], i * 4); }
    for (const a of A) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * 4); a.needsUpdate = true; } g.instanceCount = n; mesh.visible = n > 0; this.count = buf.length;
  } };
}

const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const col = c => { const k = new T.Color(c); return [k.r, k.g, k.b]; };

/** The ball of dust out of a struck wall: `size` metres across after `grow` seconds, thinning over `life`, sinking down the face. out: the wall's normal. */
export function burst({ t: t0, at, out = [0, 0, 1], size = 9, grow = .33, life = 5, n = 60, color = '#e9e4da', seed = 1, floor = 3, alpha = .85, sink = .55, wind = [.5, .1, 0] }) {
  const r = rngOf(seed), K = col(color), P = Array.from({ length: n }, (_, i) => { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); let d = [s * Math.cos(a), u, s * Math.sin(a)]; const k = d[0] * out[0] + d[1] * out[1] + d[2] * out[2]; if (k < 0) d = d.map((v, j) => v - 1.7 * k * out[j]);
    return { d, far: Math.cbrt(.08 + .92 * r()), r: .5 + .7 * r(), seed: r(), turn: r() * 6.28, spin: (r() - .5) * .5, late: r() < .35 ? r() * .5 : 0, dark: .8 + .25 * r(), life: life * (.45 + .7 * r()), i }; });
  return (t, emit) => { if (t < t0 || t > t0 + life * 1.4) return; for (const p of P) { const d = t - t0 - p.late; if (d < 0 || d > p.life) continue; const g = 1 - Math.exp(-d / (grow * .42)), slow = 1 + .16 * Math.sqrt(d), R = size * .5 * p.far * g * slow, k = d / p.life;
    emit(at[0] + p.d[0] * R + wind[0] * d, Math.max(floor + .4, at[1] + p.d[1] * R * .9 - sink * d * d * .5 + wind[1] * d), at[2] + p.d[2] * R + wind[2] * d, size * (.1 + .17 * g + .05 * d) * p.r, K[0] * p.dark, K[1] * p.dark, K[2] * p.dark, alpha * S(0, .05, d + .02) * (1 - S(.25, 1, k)) * (.5 + .5 * p.r), p.turn + p.spin * d, p.seed, .18 + .62 * k, floor); } };
}
/** What falling masonry drags behind it: puffs shed along the track of each of the heavier pieces. */
export function trails(brk, { every = .07, size = 1.5, life = 1.7, color = '#ddd7cb', alpha = .5, seed = 5, heaviest = 22, floor = 3 } = {}) {
  const r = rngOf(seed), K = col(color), P = [], Q = [0, 0, 0, 1], a = [0, 0, 0], b = [0, 0, 0];
  for (const { i, b: B } of brk.bodies.map((B, i) => ({ i, b: B })).sort((x, y) => y.b.mass - x.b.mass).slice(0, heaviest)) for (let s = brk.t + B.t0 + .1 + r() * every; s < brk.t + 4; s += every * (.7 + .6 * r())) {
    brk.pose(i, s, a, Q); brk.pose(i, s + .03, b, Q); const v = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .03; if (v < 2.5) continue;
    P.push({ t: s, p: [...a], v: [(b[0] - a[0]) / .03 * .16, (b[1] - a[1]) / .03 * .16, (b[2] - a[2]) / .03 * .16], r: size * (.6 + .7 * r()) * Math.min(1.7, .7 + .25 * Math.cbrt(B.mass)), seed: r(), turn: r() * 6.28, life: life * (.6 + .7 * r()), k: Math.min(1, v / 9) }); }
  P.sort((x, y) => x.t - y.t);
  return (t, emit) => { for (const p of P) { if (p.t > t) break; const d = t - p.t; if (d > p.life) continue; const k = d / p.life, e = (1 - Math.exp(-2.5 * d)) / 2.5; emit(p.p[0] + p.v[0] * e, p.p[1] + p.v[1] * e, p.p[2] + p.v[2] * e, p.r * (.45 + .9 * Math.sqrt(k)), K[0], K[1], K[2], alpha * p.k * S(0, .08, d + .02) * (1 - S(.2, 1, k)), p.turn, p.seed, .25 + .6 * k, floor); } };
}
/** The skirt that runs out along the ground from what lands: from a break's landings, or one given place. */
export function roll({ t: t0, at, reach = 7, life = 2.8, n = 26, size = 2.2, color = '#e6e0d4', alpha = .7, seed = 7, floor = 3, toward = null, speed = 1 }) {
  const r = rngOf(seed), K = col(color), P = Array.from({ length: n }, () => { let a = r() * 6.283; if (toward && r() < .6) a = Math.atan2(toward[1], toward[0]) + (r() - .5) * 1.7; return { a, far: .35 + .65 * r(), h: r(), r: .6 + .7 * r(), seed: r(), turn: r() * 6.28, life: life * (.6 + .6 * r()), late: r() * .12 }; });
  return (t, emit) => { if (t < t0 || t > t0 + life * 1.4) return; for (const p of P) { const d = t - t0 - p.late; if (d < 0 || d > p.life) continue; const k = d / p.life, R = reach * p.far * (1 - Math.exp(-3.1 * speed * d)); emit(at[0] + Math.cos(p.a) * R, floor + .35 + (size * .35 + p.h * size * .9) * (.35 + .65 * S(0, .7, d)) + .25 * d, at[2] + Math.sin(p.a) * R, size * p.r * (.45 + .75 * Math.sqrt(k)), K[0], K[1], K[2], alpha * S(0, .07, d + .02) * (1 - S(.3, 1, k)), p.turn + .3 * d, p.seed, .15 + .6 * k, floor); } };
}
/** Smoke that climbs from a fire and leans with the wind: a steady column, the same at any time but for its drift. */
export function column({ at, h = 46, r0 = 1.4, r1 = 9, n = 34, rise = 3.2, wind = [.9, .2], color = '#3a3634', alpha = .5, seed = 9, floor = -99 }) {
  const r = rngOf(seed), K = col(color), T0 = h / rise, P = Array.from({ length: n }, (_, i) => ({ o: (i + r() * .7) / n, dx: r() - .5, dz: r() - .5, r: .75 + .5 * r(), seed: r(), turn: r() * 6.28, k: .8 + .35 * r() }));
  return (t, emit) => { for (const p of P) { const k = ((t / T0 + p.o) % 1 + 1) % 1, y = h * k, R = r0 + (r1 - r0) * Math.pow(k, .8), lean = h * .5 * k * k; emit(at[0] + wind[0] * lean + p.dx * R * .9, at[1] + y, at[2] + wind[1] * lean + p.dz * R * .9, R * p.r, K[0] * p.k, K[1] * p.k, K[2] * p.k, alpha * S(0, .06, k) * (1 - S(.45, 1, k)), p.turn + k * 1.4, p.seed, .15 + .5 * k, floor); } };
}
/** Dust that crosses a stretch of ground: box [x0, z0, x1, z1], drifting with `wind` (m/s) and wrapping at its ends. */
export function drift({ box: [x0, z0, x1, z1], n = 60, size = [7, 15], wind = [2.2, -.4], color = '#b9a78c', alpha = .2, seed = 13, floor = 3, high = 3 }) {
  const r = rngOf(seed), K = col(color), W = x1 - x0, D = z1 - z0, P = Array.from({ length: n }, () => ({ x: r(), z: r(), y: r() * r(), r: size[0] + (size[1] - size[0]) * r(), seed: r(), turn: r() * 6.28, a: .5 + .5 * r(), b: r() * 6.28 }));
  return (t, emit) => { for (const p of P) { const u = (((p.x + wind[0] * t / W) % 1) + 1) % 1, w = (((p.z + wind[1] * t / D) % 1) + 1) % 1, edge = S(0, .12, u) * (1 - S(.88, 1, u)) * S(0, .1, w) * (1 - S(.9, 1, w)); emit(x0 + W * u, floor + p.r * .28 + high * p.y, z0 + D * w, p.r, K[0], K[1], K[2], alpha * p.a * edge * (.75 + .25 * Math.sin(t * .5 + p.b)), p.turn + t * .03, p.seed, .45, floor); } };
}
