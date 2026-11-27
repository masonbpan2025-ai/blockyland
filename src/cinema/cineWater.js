// Water that reads as water in a film: a surface that moves (small waves, light glancing off them, rings spreading
// from where something broke it, foam), and splashes made of water (drops thrown up that fall back and are gone, a
// crown of spray, foam on the surface). Never debris: a chip of the debris simulation (cineBake.js) bounces on the
// pool's floor and lies there, which is a body falling into broken glass, not into water.
//
//   const { water } = meshWorld(stage, { water: true });            // claudeStage.js: the water blocks' material
//   const sea = animateWater(water, { surfaceAt });                   // the surface moves; sea.ripple(x, z, t, amp)
//   const sp = createSplashes(scene, [{ t, at: [x, z], size }], { surfaceAt, ripples: sea });
//   each frame: sea.setTime(t); sp.update(t);
//
// Everything is a function of the film's time, so any frame renders the same on its own (the renderer jumps about).
import * as T from 'three';

const MAX_RIPPLES = 8;

/** The top of the water at (x, z), from the world's blocks: a source block's surface is 8/9 of the way up. */
export function waterSurfaceAt(world, water) {
  return (x, z, yHint) => {
    const bx = Math.floor(x), bz = Math.floor(z); let y = Math.floor(yHint);
    for (let k = 0; k < 6 && world.getVoxel(bx, y, bz) !== water; k++) y--; // from above the surface down into it
    if (world.getVoxel(bx, y, bz) !== water) return null;
    while (world.getVoxel(bx, y + 1, bz) === water) y++;
    return y + 8 / 9;
  };
}

/**
 * Turns the water material into moving water: waves made of a few long swells and short chop, each fragment's normal
 * taken from them (the sun glints, the sky shows on the slopes), and rings that spread from points the film names,
 * with foam on their crests. Returns { setTime(t, extra), ripple(x, z, t0, amp) }; extra: more rings for this frame
 * only ([{ x, z, t0, amp }], a wake round someone wading).
 */
export function animateWater(material, { chop = 1 } = {}) {
  if (!material) return { setTime() {}, ripple() {}, rings: [] };
  const uni = { uTime: { value: 0 }, uRip: { value: Array.from({ length: MAX_RIPPLES }, () => new T.Vector4()) }, uChop: { value: chop } };
  const rings = [];
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying float vWUp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWUp = normalize(mat3(modelMatrix) * objectNormal).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vWPos; varying float vWUp;
uniform float uTime; uniform float uChop; uniform vec4 uRip[${MAX_RIPPLES}];
float wH(vec2 p) {
  float t = uTime;
  float h = uChop * (.022 * sin(dot(p, vec2(1.9, .7)) + t * 1.6) + .017 * sin(dot(p, vec2(-.8, 2.3)) - t * 1.9)
          + .009 * sin(dot(p, vec2(3.7, -2.9)) + t * 2.7) + .005 * sin(dot(p, vec2(-5.3, -4.1)) + t * 3.4));
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRip[i]; float age = t - r.z;
    if (r.w <= 0. || age < 0. || age > 4.5) continue;
    float d = length(p - r.xy), R = .25 + age * 1.5, w = .22 + age * .12;
    h += r.w * .08 * exp(-age * .8) * exp(-pow((d - R) / w, 2.)) * sin((d - R) * 13.);   // the ring running out
    h += r.w * .05 * exp(-age * 2.2) * exp(-d * d * 1.5) * sin(d * 22. - t * 14.);       // the churn where it went in
  }
  return h;
}
float wFoam(vec2 p) {
  float f = 0., t = uTime;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRip[i]; float age = t - r.z;
    if (r.w <= 0. || age < 0. || age > 4.5) continue;
    float d = length(p - r.xy), R = .25 + age * 1.5;
    f += r.w * .45 * exp(-age * 1.1) * exp(-pow((d - R) / .14, 2.));
    f += r.w * .7 * exp(-age * 1.4) * exp(-d * d * 1.1) * (.6 + .4 * sin(d * 31. + p.x * 17. - t * 6.));
  }
  return clamp(f, 0., .85);
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (vWUp > .5) {
  vec2 q = vWPos.xz; float e = .03, h0 = wH(q);
  vec3 nW = normalize(vec3(-(wH(q + vec2(e, 0.)) - h0) / e, 1., -(wH(q + vec2(0., e)) - h0) / e));
  normal = normalize((viewMatrix * vec4(nW, 0.)).xyz);
  float tilt = clamp(1. - nW.y, 0., 1.);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .86, 1.), clamp(tilt * 7., 0., .5)); // the sky on the slopes
  float fo = wFoam(q);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .97, 1.), fo); diffuseColor.a = mix(diffuseColor.a, 1., fo * .8);
}`);
  };
  material.customProgramCacheKey = () => 'cineWater';
  material.needsUpdate = true;
  return {
    rings,
    ripple(x, z, t0, amp = 1) { rings.push({ x, z, t0, amp }); },
    setTime(t, extra = []) {
      uni.uTime.value = t;
      // the rings alive now, the youngest first, as many as the shader holds
      const live = [...rings, ...extra].filter(r => t >= r.t0 && t - r.t0 < 4.5).sort((a, b) => b.t0 - a.t0).slice(0, MAX_RIPPLES);
      uni.uRip.value.forEach((v, i) => { const r = live[i]; if (r) v.set(r.x, r.z, r.t0, r.amp); else v.set(0, 0, 0, 0); });
    },
  };
}

/**
 * Splashes: events [{ t, at: [x, z] (or [x, y, z]: y only helps find the surface), size (1 a person falling in) }].
 * Each throws drops up (they fly, stretch along their path, and vanish when they fall back through the surface),
 * raises a crown of spray that rises and collapses, and starts a ring with foam on the surface (ripples: what animateWater returned). Returns { update(t), group }.
 */
export function createSplashes(scene, events, { surfaceAt, ripples = null, seed = 9 } = {}) {
  let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const group = new T.Group(); group.name = 'splashes'; scene.add(group);
  const dropMat = new T.MeshStandardMaterial({ color: 0xd6ecfa, roughness: .02, metalness: 0, transparent: true, opacity: .55, depthWrite: false });
  const sprayMat = new T.MeshStandardMaterial({ color: 0xf2f9ff, roughness: .3, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
  const G = 9.8, list = [];
  for (const e of events) {
    const size = e.size ?? 1, [x, z] = e.at.length === 3 ? [e.at[0], e.at[2]] : e.at;
    const y = surfaceAt(x, z, e.at.length === 3 ? e.at[1] + 1 : 100);
    if (y == null) { console.warn('createSplashes: no water at', x, z); continue; }
    const n = Math.round(90 * size), drops = [];
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, out = (.4 + rnd() * 1.6) * Math.sqrt(size), up = (2 + rnd() * 3.6) * Math.sqrt(size);
      const r0 = .15 + rnd() * .35 * size;
      drops.push({ x0: x + Math.cos(a) * r0, z0: z + Math.sin(a) * r0, vx: Math.cos(a) * out, vz: Math.sin(a) * out, vy: up, delay: rnd() * .18, r: (.018 + rnd() * .034) * Math.sqrt(size) });
    }
    const mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), dropMat, n); mesh.castShadow = false; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh);
    const crown = new T.Mesh(new T.CylinderGeometry(1, .7, 1, 28, 1, true), sprayMat.clone()); crown.visible = false; crown.castShadow = false; group.add(crown);
    list.push({ t: e.t, x, z, y, size, drops, mesh, crown });
    ripples?.ripple(x, z, e.t, Math.min(1.6, size));
  }
  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0), V = new T.Vector3();
  return {
    group, splashes: list.map(sp => ({ t: sp.t, x: sp.x, z: sp.z, y: sp.y, size: sp.size })),
    update(t) {
      for (const sp of list) {
        const age = t - sp.t;
        // drops: up and out, then down; gone the moment they fall back below the water
        let k = 0;
        if (age >= 0 && age < 2) for (const d of sp.drops) {
          const u = age - d.delay; if (u < 0) continue;
          const py = sp.y + d.vy * u - G * u * u / 2; if (py < sp.y - .02) continue;
          P.set(d.x0 + d.vx * u, py, d.z0 + d.vz * u); V.set(d.vx, d.vy - G * u, d.vz);
          const v = V.length(); Q.setFromUnitVectors(UP, V.normalize()); S.set(d.r, d.r * (1 + v * .25), d.r);
          sp.mesh.setMatrixAt(k++, M.compose(P, Q, S));
        }
        sp.mesh.count = k; sp.mesh.instanceMatrix.needsUpdate = true;
        // the crown: a wall of spray that rises round the hole and falls back
        const cu = age / (.75 * Math.sqrt(sp.size));
        sp.crown.visible = cu > 0 && cu < 1;
        if (sp.crown.visible) {
          const h = .9 * sp.size * Math.sin(Math.PI * Math.min(1, cu * 1.15)), r = (.3 + .7 * Math.sqrt(cu)) * sp.size * .8;
          sp.crown.scale.set(r, Math.max(.01, h), r); sp.crown.position.set(sp.x, sp.y + h / 2 - .02, sp.z); sp.crown.material.opacity = .55 * (1 - cu);
        }
      }
    },
  };
}
