// A power aura in the manner of the super-powered cartoons: flames that hug the body's outline and lick upward with
// pointed tips (white-hot at the root, the aura's colour at the edges), lightning that crackles round the body in short
// jagged bolts and flickers on and off, and sparks rising through it. It belongs to the actor (a child of it), so it
// leans, flies and lies with them.
//
// The flames are camera-facing tongues set in a ring round the body: the ones at the edges of the silhouette show as
// the flame outline, the ones in front only add a glow over the body, the ones behind are hidden by it (the aura
// does not write depth). Colours are brighter than white so the cinematic renderer's bloom makes them glow.
import * as T from 'three';

const VERT = /* glsl */`
  uniform float uTime, uPhase, uFlare, uRadius;
  uniform vec3 uRing;
  varying vec2 vUv;
  varying float vFront;
  void main() {
    vUv = uv;
    // a tongue faces the camera but keeps the actor's up (it leans and lies with them)
    vec4 base = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec3 up = (modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    float s = length(up); up /= s;
    vec3 right = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
    // a tongue between the camera and the body only veils the face: fade it, so the outline burns and the body shows
    vec4 centre = modelViewMatrix * vec4(-uRing.x, 0.0, -uRing.z, 1.0);
    vFront = smoothstep(0.0, uRadius * .8, base.z - centre.z);
    float lick = sin(uv.y * 5.0 - uTime * 11.0 + uPhase) * .12 * uv.y * uv.y;
    float tall = 1.0 + .18 * sin(uTime * 13.0 + uPhase * 2.3) + .35 * uFlare;
    vec3 p = base.xyz + right * (position.x + lick) * s + up * position.y * tall * s;
    gl_Position = projectionMatrix * vec4(p, 1.0);
  }`;
const FRAG = /* glsl */`
  uniform vec3 uColor, uCore;
  uniform float uTime, uPhase, uAlpha;
  varying vec2 vUv;
  varying float vFront;
  void main() {
    float y = vUv.y, x = abs(vUv.x - .5) * 2.0;
    // a flame: wide at the root, narrowing to a sharp tip, its edge flickering
    float edge = (1.0 - pow(y, .8)) * (.85 + .15 * sin(y * 17.0 - uTime * 23.0 + uPhase));
    float shape = smoothstep(edge, edge * .45, x);
    float fade = smoothstep(0.0, .1, y) * (1.0 - smoothstep(.7, 1.0, y));
    vec3 col = mix(uCore, uColor, clamp(x * 2.6 + y * 1.4, 0.0, 1.0)); // a thin white-hot core, the rest the aura's colour
    gl_FragColor = vec4(col * shape * fade * uAlpha * (1.0 - .85 * vFront), 1.0);
  }`;

/**
 * @param {T.Object3D} actor
 * @param {{ color?: number, lightning?: number|null, height?: number, radius?: number, seed?: number }} [o]
 *   color: the flames' colour; lightning: the bolts' colour (null for none); height: the body's height (m, before the
 *   actor's scale); radius: of the ring the flames stand on
 * @returns {T.Group & { userData: { update: (t: number, flare?: number) => void } }}
 *   update(t, flare): animate to film time t; flare 0..1 makes it blaze (a power-up, a beam)
 */
export function powerAura(actor, { color = 0xffc83a, lightning = 0x7fe8ff, height = 2.2, radius = .55, seed = 1 } = {}) {
  const g = new T.Group(); actor.add(g);
  let r = seed * 9301 + 49297; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const hot = c => new T.Color(c).multiplyScalar(1.5), core = new T.Color(1.9, 1.8, 1.5);
  // flames: an inner ring of short bright tongues and an outer ring of tall sharp ones
  const tongues = [];
  for (const [n, rr, hh, ww, a] of [[12, radius * .75, height * .85, .42, .34], [14, radius * 1.05, height * 1.25, .5, .24]]) {
    for (let i = 0; i < n; i++) {
      const h = hh * (.75 + rnd() * .5), w = ww * (.8 + rnd() * .4) * height / 2.2;
      const geo = new T.PlaneGeometry(w, h, 1, 8); geo.translate(0, h / 2, 0);
      const mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        uniforms: { uTime: { value: 0 }, uPhase: { value: rnd() * 40 }, uFlare: { value: 0 }, uRadius: { value: rr }, uRing: { value: new T.Vector3() }, uColor: { value: hot(color) }, uCore: { value: core }, uAlpha: { value: a } } });
      const m = new T.Mesh(geo, mat), ang = i / n * Math.PI * 2 + rnd() * .3;
      m.position.set(Math.cos(ang) * rr, height * (rnd() * .18 - .05), Math.sin(ang) * rr); m.frustumCulled = false; m.renderOrder = 5;
      mat.uniforms.uRing.value.copy(m.position);
      g.add(m); tongues.push(m);
    }
  }
  // lightning: a few bolts of thin glowing segments, re-drawn every few frames
  const SEG = 7, bolts = [];
  if (lightning !== null) {
    const boltMat = new T.MeshBasicMaterial({ color: new T.Color(lightning).multiplyScalar(5), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const box = new T.BoxGeometry(1, 1, 1);
    for (let b = 0; b < 5; b++) bolts.push(Array.from({ length: SEG }, () => { const m = new T.Mesh(box, boltMat); m.frustumCulled = false; g.add(m); return m; }));
  }
  // sparks rising through the flames
  const N = 36, sparkGeo = new T.BufferGeometry(), pos = new Float32Array(N * 3), sp = Array.from({ length: N }, () => [rnd() * Math.PI * 2, rnd(), .6 + rnd() * .8]);
  sparkGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const sparks = new T.Points(sparkGeo, new T.PointsMaterial({ color: new T.Color(color).multiplyScalar(2), size: .06, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  sparks.frustumCulled = false; g.add(sparks);
  // a light on the ground and the body
  const light = new T.PointLight(color, 0, radius * 12, 2); light.position.set(0, height * .5, 0); g.add(light);

  const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
  g.userData.update = (t, flare = 0) => {
    for (const m of tongues) { m.material.uniforms.uTime.value = t; m.material.uniforms.uFlare.value = flare; }
    // bolts: a new shape every 0.07 s; each bolt shows in about half the slices, so they crackle
    const slice = Math.floor(t / .07);
    bolts.forEach((segs, b) => {
      let q = (slice * 7919 + b * 104729 + seed * 31337) % 2147483647; const rq = () => (q = (q * 16807) % 2147483647) / 2147483647;
      const on = rq() < .55 + .35 * flare;
      const ang = rq() * Math.PI * 2, y0 = height * (.15 + rq() * .7), len = height * (.35 + rq() * .35) * (1 + flare * .5), up = rq() < .5 ? 1 : -1;
      A.set(Math.cos(ang) * radius * .95, y0, Math.sin(ang) * radius * .95);
      for (const m of segs) {
        m.visible = on; if (!on) continue;
        D.set((rq() - .5) * .5, up * (.6 + rq() * .4), (rq() - .5) * .5).normalize().multiplyScalar(len / SEG);
        B.copy(A).add(D);
        m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Z, D.clone().normalize()); m.scale.set(.045, .045, D.length());
        A.copy(B);
      }
    });
    for (let i = 0; i < N; i++) {
      const [a, o, v] = sp[i], k = (o + t * v * .5) % 1;
      pos[i * 3] = Math.cos(a + k) * radius * (.6 + .5 * k); pos[i * 3 + 1] = k * height * 1.35; pos[i * 3 + 2] = Math.sin(a + k) * radius * (.6 + .5 * k);
    }
    sparkGeo.attributes.position.needsUpdate = true;
    light.intensity = (3 + 1.5 * Math.sin(t * 31 + seed)) * (1 + 1.2 * flare);
  };
  g.userData.update(0);
  return g;
}
