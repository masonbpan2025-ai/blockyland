// Fireballs and their explosions that read as fire, not as coloured balls (the user, episode 2: "the fireball blasting
// effect is really fake. I want some real fireball effect with good explosion and lighting effect").
//
// In flight: a white-hot core inside a soft flame glow, a long trail that cools from yellow through orange and red into
// rolling grey smoke, and a flickering light of its own that moves over the ground and the men under it.
// The blast: a blinding flash; a billowing fireball that swells, rises and darkens from yellow to deep red into a black
// smoke column; sparks flung out on ballistic arcs; clods of earth thrown up that tumble, land and stay; a ring of dust
// along the ground; a burst of warm light that dies away fast. A lightning strike gets the same, blue-white and smaller.
//
// Everything is a pure function of time (no state carried from frame to frame): a film can be scrubbed backward and
// every render of a frame is the same. Particles are camera-facing soft discs in two instanced layers (fire adds its
// light, smoke covers), one draw call each; the clods are lit boxes; a few point lights go to the brightest fire.
//   const magic = createFireMagic(scene, { ground: (x, z) => y });
//   magic.show({ balls: [{ from, to, t0, T, arc }], blasts: [{ t, at: [x, y, z], kind: 'bolt' }] }, t);  // each frame
//   magic.hide();
import * as T from 'three';

const VERT = `
attribute vec3 iPos; attribute float iSize; attribute vec4 iCol; attribute float iRot;
varying vec2 vUv; varying vec4 vCol; varying float vSeed;
void main() {
  vUv = uv; vCol = iCol; vSeed = iRot;
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
  float c = cos(iRot), s = sin(iRot);
  mv.xy += vec2(c * position.x - s * position.y, s * position.x + c * position.y) * iSize;
  gl_Position = projectionMatrix * mv;
}`;
// a soft round puff with a lumpy edge (the angle-noise keeps it from reading as a perfect disc)
const FRAG = soft => `
varying vec2 vUv; varying vec4 vCol; varying float vSeed;
void main() {
  vec2 q = vUv - .5; float d = length(q) * 2.;
  float ang = atan(q.y, q.x);
  float edge = 1. - ${soft ? '.22' : '.12'} * (sin(ang * 5. + vSeed * 7.) * .6 + sin(ang * 9. - vSeed * 13.) * .4);
  float a = 1. - smoothstep(${soft ? '.25' : '.05'} * edge, edge, d);
  a = pow(a, ${soft ? '1.3' : '1.8'});
  a *= step(.003, a); // (no discard: see cineCatapultOpusDust.js)
  gl_FragColor = vec4(vCol.rgb, vCol.a * a);
}`;

function layer(scene, cap, additive) {
  const base = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry();
  g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const A = { iPos: 3, iSize: 1, iCol: 4, iRot: 1 }, arr = {};
  for (const [k, n] of Object.entries(A)) { arr[k] = new Float32Array(cap * n); const at = new T.InstancedBufferAttribute(arr[k], n); at.setUsage(T.DynamicDrawUsage); g.setAttribute(k, at); }
  g.instanceCount = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG(!additive), transparent: true, depthWrite: false,
    blending: additive ? T.AdditiveBlending : T.NormalBlending }));
  m.frustumCulled = false; m.renderOrder = additive ? 11 : 10; scene.add(m);
  let n = 0;
  return {
    mesh: m, get n() { return n; },
    begin() { n = 0; },
    push(x, y, z, size, r, gr, b, a, rot) {
      if (n >= cap || a <= .003 || size <= 0) return;
      arr.iPos.set([x, y, z], n * 3); arr.iSize[n] = size; arr.iCol.set([r, gr, b, Math.min(1, a)], n * 4); arr.iRot[n] = rot; n++;
    },
    end() { g.instanceCount = n; for (const k of Object.keys(A)) { g.attributes[k].needsUpdate = true; g.attributes[k].addUpdateRange?.(0, n * A[k]); } },
  };
}

const h = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
// the colour of fire as it cools: white-yellow, yellow, orange, red, smoky dark red
const FIRE_RAMP = [[1, .96, .82], [1, .78, .32], [1, .48, .12], [.78, .2, .06], [.32, .1, .05]];
const fireCol = k => { const x = clamp(k) * (FIRE_RAMP.length - 1), i = Math.min(FIRE_RAMP.length - 2, Math.floor(x)), u = x - i; return FIRE_RAMP[i].map((c, j) => mix(c, FIRE_RAMP[i + 1][j], u)); };
const BOLT_RAMP = [[.92, .96, 1], [.62, .74, 1], [1, .62, .25], [.7, .2, .06]];
const boltCol = k => { const x = clamp(k) * (BOLT_RAMP.length - 1), i = Math.min(BOLT_RAMP.length - 2, Math.floor(x)), u = x - i; return BOLT_RAMP[i].map((c, j) => mix(c, BOLT_RAMP[i + 1][j], u)); };

/** Where a fireball is at time t (from, to, t0, T, arc): a lob, its highest point arc metres over the straight line. */
export function fireballAt(f, t) {
  const u = (t - f.t0) / f.T; if (u < 0 || u > 1) return null;
  const arc = f.arc ?? 4, y = 4 * arc * u * (1 - u);
  return [mix(f.from[0], f.to[0], u), mix(f.from[1], f.to[1], u) + y, mix(f.from[2], f.to[2], u)];
}

export function createFireMagic(scene, { ground = () => 0, lights = 3 } = {}) {
  const fire = layer(scene, 2400, true), smoke = layer(scene, 900, false);
  // clods of earth: lit boxes that tumble out of the crater and stay where they land
  const CLODS = 18, clodCap = 60 * CLODS;
  const clod = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: .95 }), clodCap);
  clod.frustumCulled = false; clod.count = 0; clod.castShadow = true; scene.add(clod);
  const CLOD_COL = [new T.Color(0x4a3524), new T.Color(0x3a2a1c), new T.Color(0x4f5a2a), new T.Color(0x2e2620)];
  const LIGHTS = Array.from({ length: lights }, () => { const l = new T.PointLight(0xff8a3a, 0, 22, 1.8); l.castShadow = false; scene.add(l); return l; });
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  const api = { fire: fire.mesh, smoke: smoke.mesh, clods: clod, lights: LIGHTS };

  function flight(f, t, cands) {
    const pos = fireballAt(f, t); if (!pos) return;
    const seed = f.seed ?? (f.t0 * 13.7 + f.from[0]);
    // the trail: where the ball was a moment ago, cooling and spreading as it ages, drifting up
    for (let k = 26; k >= 1; k--) {
      const age = k * .02, p = fireballAt(f, t - age) ?? f.from, j = .04 + age * 1.1;
      const c = fireCol(age / .55 + .15);
      fire.push(p[0] + (h(seed, k, 1) - .5) * j, p[1] + (h(seed, k, 2) - .5) * j + age * .9, p[2] + (h(seed, k, 3) - .5) * j,
        .45 + age * 2.4, c[0], c[1], c[2], .75 * (1 - age / .54), h(seed, k, 4) * 6.28 + t * 2);
    }
    for (let k = 1; k <= 12; k++) { // rolling smoke behind the flame
      const age = .12 + k * .07, p = fireballAt(f, t - age); if (!p) continue;
      const g = .035 + age * .05;
      smoke.push(p[0] + (h(seed, k, 5) - .5) * age, p[1] + age * 1.1, p[2] + (h(seed, k, 6) - .5) * age, .5 + age * 1.4, g, g * .95, g * .9, .5 * (1 - age / .98), h(seed, k, 7) * 6.28 + t * .6);
    }
    const flick = .85 + .15 * Math.sin(t * 41 + seed) * Math.sin(t * 23 + seed * 2);
    fire.push(pos[0], pos[1], pos[2], 1.9 * flick, 1, .5, .14, .55, t * 3 + seed);      // the flame glow
    fire.push(pos[0], pos[1], pos[2], 1.05 * flick, 1, .82, .4, .85, -t * 4 + seed);    // the flame
    fire.push(pos[0], pos[1], pos[2], .5, 1, .97, .86, 1, seed);                       // the white-hot core
    cands.push({ p: pos, i: 16 * flick, c: 0xff8a3a });
  }

  function blast(b, t, cands) {
    const age = t - b.t; if (age < 0) return;
    const [x, y, z] = b.at, bolt = b.kind === 'bolt', S = b.size ?? (bolt ? .75 : 1), seed = b.seed ?? (b.t * 7.31 + x);
    const col = bolt ? boltCol : fireCol;
    // the clods: thrown up and out, tumbling, landing on the ground and staying (all through the scene)
    for (let k = 0; k < CLODS; k++) {
      if (clod.count >= clodCap) break;
      const a = h(seed, k, 11) * 6.28, up = 3.2 + h(seed, k, 12) * 4.2, out = (1.6 + h(seed, k, 13) * 3.4) * S;
      const vx = Math.cos(a) * out, vz = Math.sin(a) * out, gy = ground(x + vx, z + vz);
      const tl = (up + Math.sqrt(up * up + 2 * 9.8 * Math.max(0, y - gy))) / 9.8; // when it comes down
      const u = Math.min(age, tl), px = x + vx * u, pz = z + vz * u, py = Math.max(gy, y + up * u - 4.9 * u * u);
      const sz = (.09 + h(seed, k, 14) * .2) * S, spin = h(seed, k, 15) * 14 - 7;
      _e.set(spin * u, spin * .7 * u, spin * .4 * u); _q.setFromEuler(_e); _p.set(px, py + sz * .5, pz); _s.setScalar(sz);
      _m.compose(_p, _q, _s); clod.setMatrixAt(clod.count, _m); clod.setColorAt(clod.count, CLOD_COL[k % CLOD_COL.length]); clod.count++;
    }
    if (age > 3.2) return;
    // the flash
    if (age < .22) { const k = age / .22; const c = bolt ? [.9, .95, 1] : [1, .97, .88]; fire.push(x, y + 1, z, (2.5 + 9 * Math.sqrt(k)) * S, c[0], c[1], c[2], (1 - k) ** 2, seed); }
    // the fireball: puffs flung up and out, swelling, rising and cooling to red, then gone into the smoke
    const P = bolt ? 12 : 28;
    for (let k = 0; k < P; k++) {
      const a = h(seed, k, 1) * 6.28, el = .15 + h(seed, k, 2) * 1.1, sp = (.6 + h(seed, k, 3) * .8) * S;
      const R = 2.6 * sp * (1 - Math.exp(-age * 5.5)), rise = age * (1.1 + h(seed, k, 4) * .9);
      const life = 1.05 + h(seed, k, 5) * .45, k2 = age / life; if (k2 >= 1) continue;
      const c = col(Math.min(1, age / .9 + .05));
      fire.push(x + Math.cos(a) * Math.cos(el) * R, y + .5 + Math.sin(el) * R * .9 + rise, z + Math.sin(a) * Math.cos(el) * R,
        (.75 + 1.9 * (1 - Math.exp(-age * 4))) * sp * (1 + .3 * h(seed, k, 6)), c[0], c[1], c[2], (1 - k2) ** 1.15 * .95, h(seed, k, 7) * 6.28 + age * 1.5);
    }
    // the smoke column: from the fireball's top, dark, rising, spreading, thinning
    const SM = bolt ? 10 : 22;
    for (let k = 0; k < SM; k++) {
      const s0 = .18 + h(seed, k, 21) * .35, as = age - s0; if (as <= 0) continue;
      const life = 2.4 + h(seed, k, 22) * .8, k2 = as / life; if (k2 >= 1) continue;
      const a = h(seed, k, 23) * 6.28, r = (.4 + as * .9) * S * h(seed, k, 24), g = mix(.025, .11, k2);
      smoke.push(x + Math.cos(a) * r + as * .3, y + 1.2 + as * (1.5 + h(seed, k, 25)) * S, z + Math.sin(a) * r,
        (.9 + as * 1.4) * S, g, g * .96, g * .92, .72 * Math.min(1, as * 5) * (1 - k2) ** 1.2, h(seed, k, 26) * 6.28 + as * .5);
    }
    // the dust ring along the ground
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * 6.28 + h(seed, k, 31) * .4, r = 3.8 * S * (1 - Math.exp(-age * 4)), k2 = age / 1.3; if (k2 >= 1) break;
      smoke.push(x + Math.cos(a) * r, ground(x, z) + .3, z + Math.sin(a) * r, (.7 + age * 1.2) * S, .14, .12, .095, .34 * (1 - k2), a);
    }
    // the sparks: flung out on ballistic arcs, cooling, gone when they come down
    for (let k = 0; k < (bolt ? 40 : 34); k++) {
      const a = h(seed, k, 41) * 6.28, up = 2.5 + h(seed, k, 42) * 6.5, out = 3 + h(seed, k, 43) * 7;
      const life = .7 + h(seed, k, 44) * .8; if (age > life) continue;
      const py = y + .4 + up * age - 4.9 * age * age; if (py < ground(x, z) - .1) continue;
      const c = col(.15 + age / life * .6);
      fire.push(x + Math.cos(a) * out * age, py, z + Math.sin(a) * out * age, .09 + .05 * (1 - age / life), c[0], c[1], c[2], 1 - age / life, a);
    }
    // the light: a burst that dies away
    const li = age < .04 ? age / .04 : Math.exp(-(age - .04) * 4.2);
    if (li > .02) cands.push({ p: [x, y + 1.6, z], i: (bolt ? 110 : 95) * li * S, c: bolt ? (age < .15 ? 0xc0d0ff : 0xff9a50) : 0xffa050 });
  }

  api.show = ({ balls = [], blasts = [] } = {}, t) => {
    fire.begin(); smoke.begin(); clod.count = 0;
    const cands = [];
    for (const f of balls) { flight(f, t, cands); if (t >= f.t0 + f.T) blast({ t: f.t0 + f.T, at: f.to, kind: 'fire', size: f.size, seed: f.seed }, t, cands); }
    for (const b of blasts) blast(b, t, cands);
    fire.end(); smoke.end();
    clod.instanceMatrix.needsUpdate = true; if (clod.instanceColor) clod.instanceColor.needsUpdate = true;
    cands.sort((a, b) => b.i - a.i);
    LIGHTS.forEach((l, k) => { const c = cands[k]; if (!c) { l.intensity = 0; return; } l.position.set(...c.p); l.intensity = c.i; l.color.setHex(c.c); });
    fire.mesh.visible = smoke.mesh.visible = true; clod.visible = clod.count > 0;
  };
  api.hide = () => { fire.begin(); fire.end(); smoke.begin(); smoke.end(); clod.count = 0; clod.visible = false; for (const l of LIGHTS) l.intensity = 0; };
  return api;
}
