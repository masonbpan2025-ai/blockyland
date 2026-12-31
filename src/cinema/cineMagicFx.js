// Magic inside a battle, as one grammar (film/guides/MAGIC_VFX.md): a wind-up on the body, a release frame, a body in
// flight with a trail that fits its speed, light cast on the caster and the ground, an arrival and what it leaves.
// Every number of timing and colour is measured on the reference trailer frame by frame
// (outputs/skill-tests/magic-vfx/round-02/REFERENCE.md; PI = outputs/references/pillager-invasion, 30 fps):
//   glowing arrows   PI 33.17-34.30 and 55.2-57.5: the arrow glows while it is aimed; the eyes come up 2-3 frames
//                    before the release; a star at the bow on the release frame; a streak 13% of the frame for 3
//                    frames; a train of pixel-stars behind it in flight; sparks that hang 18 frames; IN what it hits
//   a staff          PI 46.0-47.17: two turns of the body in 24 frames, the lit crystal drawn as an arc every 6-8
//                    frames, then a burst of 60-80 thin rays to 40-45% of the frame's height in 3 frames, held 5
//   a bolt           this film's own (the story's "lightning into the northern ranks"; the reference has none): the
//                    burst's colours and its 2-3 frames to full size, a white channel, a flash on the ground and the
//                    figures for 2 frames, a second stroke, an afterglow, a scorch that stays
//   fire             PI 50.00-51.67, colours measured on every frame: white for 3 frames, saturated opaque yellow from
//                    4 to 12, a cap on a stem by 9-10, orange from 12, dark smoke from 15, a column that stands a
//                    second and more; the light on what is near it +7-10% and warm for frames 1-8
// What a blast does to men is the fight reference's (FR 10:04.1): thrown away from it as BODIES (cineSwordFight's
// knockdown: an arc, a landing, a slide, lying still), knocked down at its edge, nobody beyond its reach.
//
// Cheap on purpose (Theater Mode: 700 draws a frame, a frame of nothing is already 21-25 ms on the review laptop): every
// effect of the film is drawn by SEVEN meshes whatever their number (glow, fire, smoke, glowing strips, opaque strokes, clods, scars), the scene is
// never drawn a second time, and four point lights (a fixed pool, so no shader is recompiled when an effect starts) light
// what is near the brightest effects. Each effect has a `source`, the object a shot's look declares
// (look: { name: 'natural', sources: fx.sourcesIn(from, to) }): the look knows where the light is and adds no lamp of
// its own (its `light` is a light: cineLook's sceneSource reads it as lit).
//
//   const fx = createMagicFx(scene, { ground: (x, z) => y });
//   fx.fire({ t: 12.4, at: [x, y, z], from: [x, y, z], flight: .9, size: 1, show: 1 }); // lands at t; thrown flight s before (show: drawn bigger, same reach)
//   fx.bolt({ t: 20.1, at: [x, y, z] });
//   For a lens within a few metres of an effect (opt-in; left out, an effect is drawn as it always was; CAMERA_SHOTS.md section 21):
//     fx.fire({ ..., ball: .5 })   the fire IN FLIGHT drawn that size (default: size x show): beside it at 3 m it is a ball with a trail, not a glare
//     fx.fire({ ..., cast: .3 }), fx.bolt({ ..., cast: .5 })   the share of its light it casts (1: 45 cd, made for men 6 m off; 1.5 m from a face it is a white-out)
//     fx.bolt({ ..., flash: .3 })  how strong its flash's two glow discs are drawn (1: from 4 m they fill the frame and hide the bolt)
//   fx.staff({ t0, burst, crystal: s => Vector3 });                                // the lit crystal's place at time s
//   fx.arrows({ shots: [{ release, flight: flightArc(...), hit, eyes: [mesh], bow: s => Vector3, stuck: () => seat }] });
//   fx.update(t, camera);                                                          // every frame, after the bodies are posed
//   fx.sourcesIn(from, to) -> the sources a shot from..to declares; fx.effects -> what auditMagicFx reads
// Everything is a pure function of the film's time: a frame is the same however it is reached.
import * as T from 'three';

export const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const h = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const arr = p => (Array.isArray(p) ? p : [p.x, p.y, p.z]);

// ================================================================== the reference, as data
/** Fire, by frames from the flash (PI 1500-1540, the right half of the frame; REFERENCE.md section 4). sRGB 0-255. */
export const FIRE_RAMP = [
  [0, [252, 252, 212]], [2, [253, 253, 211]], [3, [252, 253, 165]], [5, [252, 251, 101]], [7, [253, 225, 85]], [11, [252, 207, 83]],
  [12, [252, 191, 83]], [13, [250, 167, 80]], [14, [240, 149, 78]], [16, [205, 112, 62]], [20, [170, 92, 58]], [40, [150, 96, 70]],
];
/** The fire's stages in frames from the flash (PI 1500-1540): what a viewer names on each. */
export const FIRE_FRAMES = { flash: [0, 3], billow: [4, 8], cap: [9, 11], orange: [12, 14], smoke: [15, 19], column: [20, 45], gone: 75 };
/** Smoke's colour (PI 1515-1523: dark grey-blue between the curls). */
export const SMOKE_RGB = [58, 60, 70];
/** The glow of Chu's magic (PI 1709 and 1013, the brightest quarter of each crop). */
export const GLOW = { eye: [254, 92, 166], spark: [227, 57, 242], bolt: [150, 120, 255], burst: [255, 180, 231], core: [255, 244, 252] };
/** A glowing shot, in frames (PI 1005-1029). */
export const ARROW_GLOW = { aim: 16, eyes: 3, star: 2, streak: 3, streakShare: .13, sparks: 18, train: 9, after: 6, next: [3, 7] };
/** The staff (PI 1380-1415). */
export const STAFF = { twirl: 24, turns: 2, arc: [6, 8], burst: 8, grow: 3, rays: 72, reach: .42 };
/** The bolt (this film's own, in the burst's terms). */
export const BOLT = { pre: 4, strokes: [0, 3], flash: 2, glow: 9, scorch: 1.4 };
/** How far a blast reaches, per unit of size: thrown inside `thrown`, knocked down inside `knocked` (metres). */
export const BLAST_REACH = { thrown: 2.6, knocked: 4.2 };
/** The kit's own draw calls: seven meshes for every effect of a film; never the scene drawn again. */
export const FX_BUDGET = { draws: 7, redraws: 0, frame: 700, lights: 4 };

/** The fire's colour on frame f from the flash (fractional): sRGB 0-255, from the measured ramp. */
export function fireColour(f, ramp = FIRE_RAMP) {
  if (f <= ramp[0][0]) return [...ramp[0][1]];
  for (let i = 1; i < ramp.length; i++) if (f <= ramp[i][0]) { const [f0, c0] = ramp[i - 1], [f1, c1] = ramp[i], k = (f - f0) / (f1 - f0); return c0.map((c, j) => mix(c, c1[j], k)); }
  return [...ramp.at(-1)[1]];
}
/** What a viewer would call frame f of a fire: 'before' | 'flash' | 'billow' | 'cap' | 'orange' | 'smoke' | 'column' | 'gone'. */
export function fireStage(f) {
  if (f < 0) return 'before';
  for (const k of ['flash', 'billow', 'cap', 'orange', 'smoke', 'column']) if (f < FIRE_FRAMES[k][1] + 1) return k;
  return f < FIRE_FRAMES.gone ? 'column' : 'gone';
}
/** How bright a blast's light is on frame f (0..1): up on frame 0, full for frames 1-5, gone by 9 (PI 1501-1509: the
 *  ground +10% at frame 4, back at 9); then the column's weak glow (0.12) to its end. */
export function blastLight(f) {
  if (f < 0) return 0;
  if (f < 1) return .4 + .6 * f;
  if (f <= 5) return 1;
  if (f < 9) return mix(1, .12, (f - 5) / 4);
  return f < FIRE_FRAMES.column[1] ? .12 : Math.max(0, .12 * (1 - (f - FIRE_FRAMES.column[1]) / 25));
}
/** A bolt's light on frame f from the first stroke: the two strokes and their flashes, then a short afterglow. */
export function boltLight(f) {
  if (f < -BOLT.pre) return 0;
  if (f < 0) return .08 * (1 + Math.sin(f * 9)) / 2;            // the sky flickers before it
  const s = BOLT.strokes.find(s0 => f >= s0 && f < s0 + BOLT.flash);
  if (s !== undefined) return s === 0 ? 1 : .75;
  if (f < BOLT.strokes[1]) return .15;                           // dark between the strokes
  return f < BOLT.glow ? .3 * (1 - (f - BOLT.strokes[1] - BOLT.flash) / (BOLT.glow - BOLT.strokes[1] - BOLT.flash)) : 0;
}

/**
 * What a blast does to a man standing at `man` ({ x, z }) when it goes off at `blast` ({ at: [x, y, z], size }):
 * null beyond its reach; { kind: 'knocked', dir, dist, d } at its edge (down where he is, a step or two away from it);
 * { kind: 'thrown', dir, dist, apex, air, d } inside it (an arc away from it, higher and further the nearer he was).
 * dir: the unit way from the blast to him on the ground (a man on its centre goes the way `seed` says).
 */
export function blastThrow(blast, man, { seed = 1 } = {}) {
  const [bx, , bz] = arr(blast.at), S = blast.size ?? 1, dx = man.x - bx, dz = man.z - bz, d = Math.hypot(dx, dz);
  const R1 = BLAST_REACH.thrown * S, R2 = BLAST_REACH.knocked * S;
  if (d >= R2) return null;
  const a = h(seed, 7) * 2 * Math.PI, dir = d > .05 ? [dx / d, dz / d] : [Math.cos(a), Math.sin(a)];
  if (d >= R1) return { kind: 'knocked', dir, dist: .4 + .8 * (1 - (d - R1) / (R2 - R1)), d };
  const k = 1 - d / R1;                                           // 1 on the centre, 0 at the edge of the thrown ring
  return { kind: 'thrown', dir, dist: (1.6 + 2.6 * k) * Math.sqrt(S), apex: .35 + .75 * k, air: Math.round(8 + 6 * k), d };
}

/**
 * Where a thrown fire is at time s: fireFlight(spec, s) -> [x, y, z]. spec: what fx.fire() takes ({ t, at, from, flight,
 * arc = 3, size = 1, show = 1 }): it leaves `from` at t - flight, lands at `at` (0.6 of its drawn size above the ground)
 * at t, on a lob `arc` metres high. The path the kit draws it on: a lens that travels with a fireball reads it here
 * (CAMERA_SHOTS.md section 21, "follow what flies").
 */
export function fireFlight(e, s) {
  const [x, y0, z] = arr(e.at), S = (e.size ?? 1) * (e.show ?? 1), A = arr(e.from), u = clamp((s - (e.t - e.flight)) / e.flight);
  return [mix(A[0], x, u), mix(A[1], y0 + .6 * S, u) + 4 * (e.arc ?? 3) * u * (1 - u), mix(A[2], z, u)];
}

/** The ray lengths of a burst on frame f from its start (each 0..1 of its reach; every ray a different length on every frame, PI 1408-1414). */
export function burstRays(f, { n = STAFF.rays, seed = 1, grow = STAFF.grow } = {}) {
  if (f < 0) return [];
  const reach = f < grow ? [.35, .6, 1][Math.floor(f)] * (1 + (f % 1) * .3) : 1, frame = Math.floor(f);
  return Array.from({ length: n }, (_, i) => clamp(reach * (.35 + .65 * h(seed, i, frame + 1) ** .7), 0, 1));
}
/** The twirl's body turn (radians) at s seconds from its start: two full turns in 24 frames, easing in and out. */
export const twirlTurn = (s, { frames = STAFF.twirl, turns = STAFF.turns, fps = FPS } = {}) => { const k = clamp(s * fps / frames); return turns * 2 * Math.PI * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2); };

/**
 * A bolt's path from the sky to the ground: a jagged channel of `segs` pieces whose lateral steps are random but fixed
 * by seed, the last within 0.3 m of the strike, with two or three short branches. -> { main: [[x, y, z]...], branches: [[...], ...] }
 */
export function boltPath(top, at, { segs = 14, seed = 1, jag = .9 } = {}) {
  const A = arr(top), B = arr(at), main = [];
  for (let i = 0; i <= segs; i++) {
    const k = i / segs, s = i === 0 || i === segs ? 0 : jag * (1 - .7 * k) * (h(seed, i, 1) - .5) * 2;
    main.push([mix(A[0], B[0], k) + s, mix(A[1], B[1], k) + (i && i < segs ? (h(seed, i, 2) - .5) * .4 : 0), mix(A[2], B[2], k) + jag * (1 - .7 * k) * (h(seed, i, 3) - .5) * 2 * (i && i < segs ? 1 : 0)]);
  }
  const branches = [];
  for (let b = 0; b < 3; b++) {
    const i0 = 3 + Math.floor(h(seed, b, 4) * (segs - 6)), p = main[i0], out = [p];
    const dir = [h(seed, b, 5) - .5, -.6 - h(seed, b, 6) * .4, h(seed, b, 7) - .5];
    for (let j = 1; j <= 4; j++) { const q = out[j - 1]; out.push([q[0] + dir[0] * 1.6 + (h(seed, b, j) - .5) * .5, q[1] + dir[1] * 1.6, q[2] + dir[2] * 1.6 + (h(seed, j, b) - .5) * .5]); }
    branches.push(out);
  }
  return { main, branches };
}

/** A glowing shot's beats (seconds) from its release: when the eyes come up, the star, the streak, the sparks. */
export function arrowBeats(release, { fps = FPS } = {}) {
  const F = 1 / fps;
  return { aim: release - ARROW_GLOW.aim * F, eyes: release - ARROW_GLOW.eyes * F, release, star: release + ARROW_GLOW.star * F, streak: release + ARROW_GLOW.streak * F, sparks: release + ARROW_GLOW.sparks * F };
}

// ================================================================== light through the film's finish (cineRender.js)
// The finish is exposure, three.js's ACES fit, sRGB. An effect's colour is given as the sRGB the reference shows and
// turned into the linear value that comes out as that colour at exposure 0.6 (the effect's shader divides by the
// shot's exposure, so a fire is the same yellow under every look).
const IN = [[.59719, .35458, .04823], [.07600, .90834, .01566], [.02840, .13383, .83777]];
const OUT = [[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]];
const mul = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
function inv3(M) {
  const [[a, b, c], [d, e, f], [g, hh, i]] = M, A = e * i - f * hh, B = -(d * i - f * g), C = d * hh - e * g, det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * hh) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * hh - b * g) / det, (a * e - b * d) / det]];
}
const IN_1 = inv3(IN), OUT_1 = inv3(OUT);
const fit = x => (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .4329510) + .238081);
function unfit(u) { const a = u * .983729 - 1, b = u * .4329510 - .0245786, c = u * .238081 + .000090537; if (Math.abs(a) < 1e-9) return -c / b; const D = b * b - 4 * a * c; return Math.max(0, (-b - Math.sqrt(Math.max(0, D))) / (2 * a)); }
const toLinear = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const toSrgb = c => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
/** What the film's finish makes of a linear colour at exposure 0.6: sRGB 0-255. */
export const finishOf = lin => mul(OUT, mul(IN, lin).map(fit)).map(c => toSrgb(clamp(c, 0, 1)));
/** The linear colour (at exposure 0.6) that comes out of the finish as the sRGB colour `srgb` (0-255), as near as it can. */
export function linearFor(srgb) {
  const u = mul(OUT_1, srgb.map(toLinear)).map(x => clamp(x, 0, 1.0164));
  return mul(IN_1, u.map(unfit));  // (a saturated yellow needs a little negative blue going in: ACES desaturates bright colours, and the effects write to a float target)
}

// ================================================================== drawing: seven meshes for every effect (glow, fire, smoke, glowing strips, opaque strokes, clods, scars)
const VERT = `
attribute vec3 iPos; attribute float iSize; attribute vec4 iCol; attribute float iRot; attribute float iShape;
varying vec2 vUv; varying vec4 vCol; varying float vSeed; varying float vShape;
void main() {
  vUv = uv; vCol = iCol; vSeed = iRot; vShape = iShape;
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
  float c = cos(iRot), s = sin(iRot);
  mv.xy += vec2(c * position.x - s * position.y, s * position.x + c * position.y) * iSize;
  gl_Position = projectionMatrix * mv;
}`;
// iShape 0: a soft round puff with a lumpy edge; 1: a hard square (a pixel-star, a spark); 2: an opaque puff with a firm edge (the fire's billow)
const FRAG = `
uniform float expo;
varying vec2 vUv; varying vec4 vCol; varying float vSeed; varying float vShape;
void main() {
  vec2 q = vUv - .5; float a;
  if (vShape > .5 && vShape < 1.5) { a = step(max(abs(q.x), abs(q.y)), .5); }
  else {
    float d = length(q) * 2., ang = atan(q.y, q.x);
    float edge = 1. - (vShape > 1.5 ? .1 : .2) * (sin(ang * 5. + vSeed * 7.) * .6 + sin(ang * 9. - vSeed * 13.) * .4);
    a = 1. - smoothstep((vShape > 1.5 ? .72 : .2) * edge, edge, d);
    if (vShape < .5) a = pow(a, 1.4);
  }
  a *= vCol.a; a *= step(.004, a); // (no discard: see cineCatapultOpusDust.js)
  gl_FragColor = vec4(vCol.rgb * expo, a);
}`;
function layer(scene, cap, { additive = false, order = 10, name }) {
  const base = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry();
  g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const A = { iPos: 3, iSize: 1, iCol: 4, iRot: 1, iShape: 1 }, buf = {};
  for (const [k, n] of Object.entries(A)) { buf[k] = new Float32Array(cap * n); const at = new T.InstancedBufferAttribute(buf[k], n); at.setUsage(T.DynamicDrawUsage); g.setAttribute(k, at); }
  g.instanceCount = 0;
  const mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { expo: { value: 1 } }, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending });
  const m = new T.Mesh(g, mat); m.name = name; m.frustumCulled = false; m.renderOrder = order; m.userData.noFrame = true; m.userData.compact = false; scene.add(m);
  m.onBeforeRender = r => { mat.uniforms.expo.value = .6 / Math.max(.05, r.toneMappingExposure || 1); };
  let items = [];
  return {
    mesh: m, get n() { return g.instanceCount; },
    begin() { items = []; },
    /** c: a LINEAR colour (linearFor), multiplied by k; shape 0 soft, 1 square, 2 firm */
    push(p, size, c, alpha, rot = 0, shape = 0, k = 1) { if (alpha > .004 && size > 0 && items.length < cap) items.push([p[0], p[1], p[2], size, c[0] * k, c[1] * k, c[2] * k, Math.min(1, alpha), rot, shape]); },
    end(camera) {
      if (!additive && camera) { const cp = camera.position; items.sort((a, b) => ((b[0] - cp.x) ** 2 + (b[1] - cp.y) ** 2 + (b[2] - cp.z) ** 2) - ((a[0] - cp.x) ** 2 + (a[1] - cp.y) ** 2 + (a[2] - cp.z) ** 2)); }
      items.forEach((it, i) => { buf.iPos.set(it.slice(0, 3), i * 3); buf.iSize[i] = it[3]; buf.iCol.set(it.slice(4, 8), i * 4); buf.iRot[i] = it[8]; buf.iShape[i] = it[9]; });
      g.instanceCount = items.length; for (const k of Object.keys(A)) { g.attributes[k].needsUpdate = true; g.attributes[k].clearUpdateRanges?.(); g.attributes[k].addUpdateRange?.(0, items.length * A[k]); }
      m.visible = items.length > 0;
    },
  };
}
// thin camera-facing strips (a bolt's channel, a crescent, a streak, a burst's rays): one additive mesh for all of them, and one
// opaque one (round 02: on a bright overcast sky an additive pink ray adds up to white; the reference's rays are pink lines on its sky)
const RIB_VERT = `attribute vec4 col; attribute float across; varying vec4 vCol; varying float vAcross; void main() { vCol = col; vAcross = across; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const RIB_FRAG = `uniform float expo; varying vec4 vCol; varying float vAcross; void main() { float a = vCol.a * (1. - smoothstep(.35, 1., abs(vAcross))); a *= step(.004, a); gl_FragColor = vec4(vCol.rgb * expo, a); }`;
function ribbons(scene, cap = 4000, { additive = true, name = 'magic ribbons', order = 12 } = {}) {
  const g = new T.BufferGeometry(), pos = new Float32Array(cap * 4 * 3), col = new Float32Array(cap * 4 * 4), across = new Float32Array(cap * 4), idx = new Uint32Array(cap * 6);
  for (let i = 0; i < cap; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('across', new T.BufferAttribute(across, 1).setUsage(T.DynamicDrawUsage)); g.setIndex(new T.BufferAttribute(idx, 1));
  const mat = new T.ShaderMaterial({ vertexShader: RIB_VERT, fragmentShader: RIB_FRAG, uniforms: { expo: { value: 1 } }, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide });
  const m = new T.Mesh(g, mat); m.name = name; m.frustumCulled = false; m.renderOrder = order; m.userData.noFrame = true; m.userData.compact = false; scene.add(m);
  m.onBeforeRender = r => { mat.uniforms.expo.value = .6 / Math.max(.05, r.toneMappingExposure || 1); };
  let n = 0, cam = V(0, 0, 0);
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _d = V(0, 0, 0), _e = V(0, 0, 0), _s = V(0, 0, 0);
  return {
    mesh: m, get n() { return n; },
    begin(camera) { n = 0; if (camera) cam.copy(camera.position); },
    /** a strip from a to b, w0 wide at a and w1 at b, colours c0 / c1 (linear, with alpha) */
    seg(a, b, w0, w1, c0, c1 = c0) {
      if (n >= cap) return; _a.set(...arr(a)); _b.set(...arr(b)); _d.subVectors(_b, _a); if (_d.lengthSq() < 1e-8) return;
      _e.addVectors(_a, _b).multiplyScalar(.5).sub(cam).multiplyScalar(-1); _s.crossVectors(_d, _e).normalize(); if (!isFinite(_s.x)) return;
      const o = n * 4;
      pos.set([_a.x + _s.x * w0 / 2, _a.y + _s.y * w0 / 2, _a.z + _s.z * w0 / 2, _a.x - _s.x * w0 / 2, _a.y - _s.y * w0 / 2, _a.z - _s.z * w0 / 2, _b.x + _s.x * w1 / 2, _b.y + _s.y * w1 / 2, _b.z + _s.z * w1 / 2, _b.x - _s.x * w1 / 2, _b.y - _s.y * w1 / 2, _b.z - _s.z * w1 / 2], o * 3);
      col.set([...c0, ...c0, ...c1, ...c1], o * 4); across.set([1, -1, 1, -1], o); n++;
    },
    end() { g.setDrawRange(0, n * 6); for (const k of ['position', 'col', 'across']) g.attributes[k].needsUpdate = true; m.visible = n > 0; },
  };
}

// (an additive glow never takes light away: its colour is kept at or over zero; the opaque fire may go under zero, see linearFor)
const lin = srgb => linearFor(srgb).map(x => Math.max(0, x)), linFire = srgb => linearFor(srgb);
const withA = (c, a, k = 1) => [c[0] * k, c[1] * k, c[2] * k, a];

/**
 * The kit. createMagicFx(scene, { ground, lights, fault }) -> fx (see the head of this file). fault: one way of breaking
 * the effects on purpose, for the check's mutants ('grey-fire': the fire starts orange; 'redraw': an effect that says it
 * draws the scene again; 'no-light': the effects light nothing; 'dark-arrow': the arrows lose their glow).
 */
export function createMagicFx(scene, { ground = () => 0, lights = FX_BUDGET.lights, fault = null, debris = true } = {}) {
  const glow = layer(scene, 6000, { additive: true, order: 13, name: 'magic glow' });
  const fire = layer(scene, 1500, { additive: false, order: 11, name: 'magic fire' });
  const smoke = layer(scene, 1500, { additive: false, order: 12, name: 'magic smoke' });
  const rib = ribbons(scene), ink = ribbons(scene, 2000, { additive: false, name: 'magic strokes', order: 12.5 });
  // the clods a blast throws (they tumble, land and stay) and the scars it leaves: lit boxes, one mesh each for the whole film
  const CLODS = 22, clods = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: .95 }), 60 * CLODS);
  clods.name = 'magic clods'; clods.frustumCulled = false; clods.count = 0; clods.castShadow = true; clods.receiveShadow = true; clods.userData.noFrame = true; scene.add(clods);
  const SCAR_PIECES = 26, scars = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 1 }), 40 * SCAR_PIECES);
  scars.name = 'magic scars'; scars.frustumCulled = false; scars.count = 0; scars.receiveShadow = true; scars.userData.noFrame = true; scene.add(scars);
  const POOL = Array.from({ length: lights }, (_, i) => { const l = new T.PointLight(0xffa040, 0, 26, 2); l.name = `magic light ${i}`; l.castShadow = false; scene.add(l); return l; });
  const effects = [], _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = V(0, 0, 0), _s = V(1, 1, 1), _c = new T.Color();
  const CLOD_COL = [0x3a2a1c, 0x4a3524, 0x2e2620, 0x4f5a2a].map(c => new T.Color(c)), SCAR_COL = [0x1d1814, 0x2a211b, 0x15110e, 0x332a20].map(c => new T.Color(c));
  const C = {
    white: lin([255, 252, 236]), core: lin(GLOW.core), eye: lin(GLOW.eye), spark: lin(GLOW.spark), burst: lin(GLOW.burst), bolt: lin(GLOW.bolt),
    smoke: lin(SMOKE_RGB), ember: lin([255, 170, 90]), steam: lin([200, 205, 212]),
    rayIn: linFire([255, 214, 242]), rayOut: linFire([238, 72, 196]), arc: linFire(GLOW.spark), boltCore: linFire([250, 246, 255]), boltEdge: linFire([176, 140, 255]),
  };
  const RAMP = fault === 'grey-fire' ? FIRE_RAMP.map(([f, c]) => [f, f < 12 ? [240, 149, 78] : c]) : FIRE_RAMP;
  // FIRE_GAIN: the billow's colours under the finish's shoulder (round 02: at full value its red and green both reached 254 on the
// bundle's frames, a lemon-lime, not the reference's (253, 225, 85); at 0.8 the magic check still read (255, 255, 166) on frame 5;
// the white flash's frames keep their full value)
const FIRE_GAIN = .55;   // (round 03: .62 left fire A at 255, 255, 154 on frame 5 seen from 13 m at dusk; B, smaller, passed)
  const fireLin = (f, ramp = RAMP) => linFire(fireColour(f, ramp).map(x => Math.min(254, x))).map(v => v * (f < 3 ? 1 : f < 4 ? 1 - (1 - FIRE_GAIN) * (f - 3) : FIRE_GAIN)), fireGlow = (f, ramp = RAMP) => lin(fireColour(f, ramp));
  const add = (kind, spec) => {
    const e = { kind, id: spec.id ?? `${kind} ${effects.length + 1}`, ...spec, source: { kind: kind === 'bolt' || kind === 'staff' || kind === 'arrows' ? 'lamp' : 'fire', at: V(...(spec.at ? arr(spec.at) : [0, 0, 0])), light: { isLight: true, intensity: 0, distance: 26, color: new T.Color(kind === 'fire' ? 0xffa040 : 0xc878ff) }, effect: null } };
    e.source.effect = e; e.redraws = fault === 'redraw' ? 1 : 0; effects.push(e); return e;
  };

  // ---------------------------------------------------------------- fire: a fireball's flight and its blast
  function drawFire(e, t, cands) {
    const R_ = e.ramp ?? RAMP, fLin = f => fireLin(f, R_), fGlow = f => fireGlow(f, R_);   // (opt-in: e.ramp, this fire's own colours by frame)
    // S: how big it is drawn (size x show); its reach and its light are its size's (show: a fire the lens is far from may be drawn bigger)
    const S0 = e.size ?? 1, S = S0 * (e.show ?? 1), [x, y0, z] = arr(e.at), f = (t - e.t) * FPS, seed = e.seed ?? (e.t * 7.31 + x);
    // in flight: a white-hot core in a yellow flame, a trail that cools to orange and red into grey smoke; it lights what it passes
    const CAST = e.cast ?? 1;   // (opt-in: the share of its light it casts)
    if (e.from && f < 0 && t >= e.t - e.flight) {
      const at = s => fireFlight(e, s);   // (the same lob as before, now a function a lens can read too)
      const p = at(t), SB = e.ball === undefined ? S : S0 * e.ball;   // (opt-in: the fire in flight at its own drawn size)
      for (let k = 18; k >= 1; k--) { const age = k * .022, q = at(t - age), j = .05 + age * .9, c = fLin(6 + age * 30); fire.push([q[0] + (h(seed, k, 1) - .5) * j, q[1] + (h(seed, k, 2) - .5) * j + age * .6, q[2] + (h(seed, k, 3) - .5) * j], (.32 + age * 1.8) * SB, c, .85 * (1 - age / .42), h(seed, k) * 6.3, 0); }
      for (let k = 1; k <= 7; k++) { const age = .1 + k * .06, q = at(t - age); smoke.push([q[0], q[1] + age * .8, q[2]], (.35 + age) * SB, C.smoke, .45 * (1 - age / .55), h(seed, k, 9) * 6.3, 0); }
      glow.push(p, 1.4 * SB, fGlow(5), .7, t * 3, 0, 1.4); glow.push(p, .55 * SB, C.white, 1, 0, 0, 3);
      cands.push({ e, p, i: 12 * S0 * CAST, c: 0xffa040 });
      e.source.at.set(...p); e.source.light.intensity = 12 * S0 * CAST;
      return;
    }
    if (f < 0) { e.source.light.intensity = 0; return; }
    const lightK = fault === 'no-light' ? 0 : blastLight(f);
    // (light levels worked from the reference: +7-10% on the ground 5-8 m off at frame 4, the runner's near side strongly yellow at 2-3 m;
    //  against the film's daylight of about 3 (sun 1.9, sky 1.45) a blast of size 1 is 45 candela at its peak: +40% at 6 m on what faces it)
    e.source.at.set(x, y0 + 1.5 * S, z); e.source.light.intensity = 45 * S0 * lightK * CAST;
    if (lightK > .01) cands.push({ e, p: [x, y0 + 1.5 * S, z], i: 45 * S0 * lightK * CAST, c: f < 3 ? 0xfff0c8 : 0xffa848 });
    // the flash: white over the frame's side for 3-4 frames (bloom takes it further)
    // (round 02, measured on the bundle's frames: a flash held to frame 4 under Theater Mode's bloom kept the billow white-yellow, (255, 254, 193)
    //  on frame 5 against the reference's (252, 251, 101): it is gone by frame 3 now)
    if (f < 3) { const k = f / 3; glow.push([x, y0 + 1.2 * S, z], (5 + 6 * Math.sqrt(k)) * S, C.white, e.flashHold ? Math.max(.92, (1 - k) ** 2) : (1 - k) ** 2, seed, 0, 3);   /* (opt-in: e.flashHold, the white held through the burst's three frames) */ glow.push([x, y0 + .9 * S, z], 2.6 * S, C.white, 1 - k * .85, seed + 1, 0, 5); }
    // the billow (opaque, flat, firm-edged): a dome that swells to its full size by frame 5, lifts from 7 into a cap on a stem
    const lift = Math.max(0, f - 6) * .16 * S + Math.max(0, f - 14) * .05 * S, grow = 1 - Math.exp(-(f + .5) / 2.2), P = 26;
    if (f < 30) for (let k = 0; k < P; k++) {
      const a = h(seed, k, 1) * 6.283, el = .1 + h(seed, k, 2) * 1.25, inner = el > .8 || h(seed, k, 8) < .25;
      const capped = smooth(7, 13, f), r = 1.85 * S * grow * (mix(1, inner ? .55 : 1.12, capped)) * (.75 + .3 * h(seed, k, 3));
      const py = y0 + .35 * S + Math.sin(el) * r * .95 + lift * (.6 + .5 * Math.sin(el)) + capped * 1.2 * S;
      // (round 02, measured on the dusk bundle: puffs up to 2 frames 'younger' than the blast kept its blue at 219-156 on frames 4-7 against
      //  the reference's 165-101; each puff is now within a frame of the blast's own age)
      const life = f + .5 - 1.0 * h(seed, k, 4) * (inner ? 0 : 1), c = fLin(inner ? life * .95 : life);
      const dark = smooth(15, 24, f) * (inner ? .55 : 1);
      const fade = f < 18 ? 1 : 1 - smooth(18, 30, f) * (inner ? .7 : 1);
      fire.push([x + Math.cos(a) * Math.cos(el) * r, py, z + Math.sin(a) * Math.cos(el) * r], (1.05 + .5 * h(seed, k, 5)) * S * (.7 + .3 * grow) * (1 + .25 * capped), c.map(v => v * (1 - .8 * dark)), fade, h(seed, k, 6) * 6.3 + f * .02, 2);
    }
    // the stem under the cap, then the column that stands: clean orange, pale at its core, a second and more (fx.fire({ stem: 22 }): one column, not a stack of balls)
    if (f >= 7) {
      const stand = 1 - smooth(45, FIRE_FRAMES.gone, f), top = Math.min(1.2 * S + lift + 1.2 * S, 7 * S), steps = e.stem ?? 9;   // (opt-in, stem: how many puffs make it; at 9 there is sky between them)
      for (let k = 0; k < steps; k++) {
        const u = k / (steps - 1), py = y0 + .2 + u * top, r = (.5 - .18 * u + .25 * (u > .85 ? (u - .85) * 6 : 0)) * S * (f < 18 ? 1 : .8);
        const c = fLin(f < 18 ? 9 + u * 4 : 13 + u * 3).map(v => v * (f > 40 ? .7 + .3 * (1 - smooth(40, 70, f)) : 1));
        fire.push([x + (h(seed, k, 11) - .5) * .12 * S, py, z + (h(seed, k, 12) - .5) * .12 * S], r * 2.2, c, stand * (f < 45 ? 1 : .8), h(seed, k, 13) * 6.3 + f * .03, 2);
        if (f > 12) glow.push([x, py, z], r * 1.3, fGlow(10), .35 * stand, k, 0, 1.6);
      }
    }
    // dark grey-blue smoke between the curls from frame 15, a veil that drifts and thins
    if (f >= 14) {
      const as = (f - 14) / FPS;
      for (let k = 0; k < 18; k++) {
        const s0 = h(seed, k, 21) * .25, a2 = as - s0; if (a2 <= 0) continue;
        const life = 2.6 + h(seed, k, 22), k2 = a2 / life; if (k2 >= 1) continue;
        const a = h(seed, k, 23) * 6.283, r = (.9 + a2 * .8) * S * (.5 + .6 * h(seed, k, 24));
        smoke.push([x + Math.cos(a) * r + a2 * .5, y0 + 2.2 * S + lift * .8 + a2 * (1.2 + h(seed, k, 25)) * S, z + Math.sin(a) * r], (1.3 + a2 * 1.6) * S, C.smoke, .88 * Math.min(1, a2 * 6) * (1 - k2) ** 1.3, h(seed, k, 26) * 6.3 + a2 * .4, 0);
      }
    }
    // the ground glows under it for 6-8 frames (PI 1500-1508)
    if (f < 7) glow.push([x, y0 + .15, z], 4.2 * S, fGlow(5), .3 * (1 - f / 7), seed, 0, 1.1);
    // embers and sparks thrown up (the reference has none in its shot; this blast lands among men)
    for (let k = 0; k < 24; k++) {
      const age = f / FPS, life = .6 + h(seed, k, 44) * .7; if (age > life) continue;
      const a = h(seed, k, 41) * 6.283, up = 3 + h(seed, k, 42) * 6, out = 2.5 + h(seed, k, 43) * 5, py = y0 + .5 + up * age - 4.9 * age * age; if (py < ground(x, z)) continue;
      glow.push([x + Math.cos(a) * out * age, py, z + Math.sin(a) * out * age], .09, C.ember, 1 - age / life, a, 1, 2);
    }
  }

  // ---------------------------------------------------------------- the bolt from the sky
  function drawBolt(e, t, cands) {
    const f = (t - e.t) * FPS, [x, y0, z] = arr(e.at), top = e.top ?? [x + 3, y0 + 40, z - 2], seed = e.seed ?? 3, L = fault === 'no-light' ? 0 : boltLight(f);
    const CAST = e.cast ?? 1, FLASH = e.flash ?? 1;   // (opt-in: the share of its light it casts; how strong its flash's glow is drawn)
    e.source.at.set(x, y0 + 3, z); e.source.light.intensity = 45 * L * CAST; e.source.light.color.setHex(0xd8c8ff);
    if (L > .01) cands.push({ e, p: [x, y0 + 3, z], i: 45 * L * CAST, c: 0xd8c8ff });
    if (f < -BOLT.pre || f > 40) return;
    if (f < 0) { glow.push(top, 14, C.bolt, .2 * (1 + Math.sin(f * 9)) / 2, seed, 0, 1); return; }
    const stroke = BOLT.strokes.find(s0 => f >= s0 && f < s0 + BOLT.flash);
    const P = boltPath(top, e.at, { seed: seed + (stroke ? 7 : 0) + (e.crackle ? Math.floor(f / e.crackle) * 31 : 0) }), on = stroke !== undefined,   /* (opt-in: e.crackle, frames of its clock between new channels: in slow motion one channel stood frozen) */ after = f >= BOLT.strokes[1] + BOLT.flash && f < BOLT.glow;
    if (on || after) {
      const k = on ? 1 : .35 * (1 - (f - BOLT.strokes[1] - BOLT.flash) / (BOLT.glow - BOLT.strokes[1] - BOLT.flash));
      const line = (pts, w) => { for (let i = 1; i < pts.length; i++) { rib.seg(pts[i - 1], pts[i], w * 3, w * 3, withA(C.bolt, .35 * k, 1.5)); ink.seg(pts[i - 1], pts[i], w * 1.6, w * 1.6, [...C.boltEdge, .9 * k]); ink.seg(pts[i - 1], pts[i], w * .8, w * .8, [...C.boltCore, k]); rib.seg(pts[i - 1], pts[i], w * .5, w * .5, withA(C.core, k, 3)); } };
      line(P.main, .14); if (on) for (const b of P.branches) line(b, .06);
    }
    if (on) { glow.push([x, y0 + 2, z], 6, C.core, .22 * FLASH, seed, 0, 1.4); glow.push([x, y0 + 1, z], 2, C.core, .7 * FLASH, seed, 0, 3); }             // the flash over the ranks (2 frames): white-violet, the burst's own
    // the strike's star of rays on the ground (PI 52.9: a power arrives as a burst)
    if (f < 7) { const rays = burstRays(f * 1.5, { n: 40, seed }); rays.forEach((r, i) => { const a = i / rays.length * 6.283 + h(seed, i) * .2, el = .1 + h(seed, i, 2) * 1.1, R = 3.2 * r; const tip = [x + Math.cos(a) * Math.cos(el) * R, y0 + .3 + Math.sin(el) * R, z + Math.sin(a) * Math.cos(el) * R]; ink.seg([x, y0 + .3, z], tip, .07, .01, [...C.rayIn, .9 * (1 - f / 7)], [...C.rayOut, .5 * (1 - f / 7)]); }); glow.push([x, y0 + .4, z], 1.4, C.core, 1 - f / 7, 0, 0, 3); }
    // smoke and embers where it struck
    for (let k = 0; k < 10; k++) { const a2 = (f - 2) / FPS - h(seed, k) * .2; if (a2 <= 0 || a2 > 1.8) continue; smoke.push([x + (h(seed, k, 3) - .5) * 1.4, y0 + .4 + a2 * 1.2, z + (h(seed, k, 4) - .5) * 1.4], .8 + a2, C.smoke, .6 * (1 - a2 / 1.8), k, 0); }
  }

  // ---------------------------------------------------------------- the staff: its crystal's arc, its burst
  function drawStaff(e, t, cands) {
    const s = t - e.t0, fb = (t - e.burst) * FPS, glowOn = s >= -.3 && fb < STAFF.burst + 10;
    if (!glowOn) { e.source.light.intensity = 0; return; }
    const p = arr(e.crystal(t)); e.source.at.set(...p);
    const L = fault === 'no-light' ? 0 : fb >= 0 ? (fb < STAFF.burst ? 1 : Math.max(0, 1 - (fb - STAFF.burst) / 8)) : .25;
    e.source.light.intensity = 25 * L; e.source.light.color.setHex(0xff70d0);
    if (L > .01) cands.push({ e, p, i: 25 * L, c: 0xff70d0 });
    glow.push(p, fb >= 0 ? .9 : .45, C.spark, .9, t * 4, 0, 2); glow.push(p, .2, C.core, 1, 0, 0, 4);
    // the arc: the crystal's path over the last 3 frames, wide and soft round a white core (PI 1395-1403)
    if (fb < 0 && s >= 0) {
      const n = 8, pts = Array.from({ length: n + 1 }, (_, i) => arr(e.crystal(t - (n - i) * 3 / n / FPS)));
      for (let i = 1; i <= n; i++) { const k = i / n; rib.seg(pts[i - 1], pts[i], .5 * (k - .12), .5 * k, withA(C.spark, .5 * (k - .12), 2), withA(C.spark, .5 * k, 2)); ink.seg(pts[i - 1], pts[i], .26 * Math.max(0, k - .1), .26 * k, [...C.arc, .85 * Math.max(0, k - .1)], [...C.arc, .85 * k]); rib.seg(pts[i - 1], pts[i], .08 * k, .1 * k, withA(C.core, .9 * k, 4)); }
    }
    // the burst: 60-80 thin rays out to its reach in 3 frames, every ray a new length each frame, held to the cut
    if (fb >= 0 && fb < STAFF.burst + 6) {
      const reach = (e.reach ?? 3.2) * (fb < STAFF.burst ? 1 : 1 - (fb - STAFF.burst) / 6), rays = burstRays(fb, { seed: e.seed ?? 5 });
      rays.forEach((r, i) => { const a = i / rays.length * 6.283 + h(5, i) * .15, b = (h(6, i) - .5) * 2.4, d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], R = reach * r;
        const tip = [p[0] + d[0] * R, p[1] + d[1] * R, p[2] + d[2] * R]; ink.seg(p, tip, .05, .012, [...C.rayIn, .95], [...C.rayOut, .8]); rib.seg(p, [p[0] + d[0] * R * .6, p[1] + d[1] * R * .6, p[2] + d[2] * R * .6], .012, .004, withA(C.burst, .8, 1.6), withA(C.burst, 0, 1)); });
      glow.push(p, .65 * Math.min(1, (fb + 1) / 2), C.core, .95, 0, 0, 3); glow.push(p, reach * .8, C.spark, .1, 0, 0, 1.2);
    }
  }

  // ---------------------------------------------------------------- the shamans' arrows: eyes, star, streak, train, sparks, arrival
  function drawArrows(e, t, cands) {
    let lit = 0;
    for (const [i, sh] of e.shots.entries()) {
      const B = arrowBeats(sh.release), F = 1 / FPS, seed = (e.seed ?? 11) + i * 13;
      // the eyes: dim while he aims, up 3 frames before the release, bright after (PI 1009-1012)
      const eye = fault === 'dark-arrow' ? 0 : t < B.aim ? .35 : t < B.eyes ? .45 : .45 + .55 * smooth(B.eyes, B.release, t);
      for (const m of sh.eyes ?? []) { if (m.material) { m.material.emissiveIntensity = (sh.eyeK ?? 2.2) * eye; } }
      if (fault === 'dark-arrow') continue;
      const bow = sh.bow ? arr(sh.bow(t)) : null;
      // the star at the bow (2 frames) and the sparks that hang (18 frames), drifting down and out
      if (bow && t >= sh.release && t < B.star) { const st_ = e.star ?? 1; glow.push(bow, .55 * st_, C.core, 1, i, 1, 4); glow.push(bow, 1.2 * st_, C.spark, .8, i, 0, 2.5); lit = Math.max(lit, 1); }   // (opt-in: e.star, the release star's size)
      if (bow && t >= sh.release && t < B.sparks + 8 * F) for (let k = 0; k < 14; k++) { const age = t - sh.release - h(seed, k) * 3 * F; if (age < 0) continue; const life = ARROW_GLOW.sparks * F * (.7 + .6 * h(seed, k, 2)); if (age > life) continue;
        const a = h(seed, k, 3) * 6.283, out = .25 + .5 * h(seed, k, 4); glow.push([bow[0] + Math.cos(a) * out * age * 3, bow[1] + (h(seed, k, 5) - .3) * .6 * age * 3 - .5 * age * age, bow[2] + Math.sin(a) * out * age * 3], .05 + .04 * h(seed, k, 6), C.spark, 1 - age / life, a, 1, 3); }
      if (!sh.flight) continue;
      const fl = sh.flight, hit = fl.hit ?? fl.release + fl.time;
      // in flight: a train of pixel-stars from it back toward the bow, a streak for its first 3 frames
      if (t >= fl.release && t < hit) {
        const s = fl.at(t), p = s.pos;
        glow.push([p.x, p.y, p.z], .45, C.spark, .7, i, 0, 3);
        for (let k = 1; k <= ARROW_GLOW.train; k++) { const q = fl.at(t - k * .012).pos; glow.push([q.x + (h(seed, k, 7) - .5) * .12, q.y + (h(seed, k, 8) - .5) * .12, q.z + (h(seed, k, 9) - .5) * .12], .07 * (1 - k / (ARROW_GLOW.train + 2)), C.spark, 1 - k / (ARROW_GLOW.train + 1), k, 1, 3); }
        if (t < B.streak) { const q = fl.at(Math.max(fl.release, t - F)).pos; rib.seg([q.x, q.y, q.z], [p.x, p.y, p.z], .03, .07, withA(C.spark, .3, 2), withA(C.core, .9, 4)); }
        lit = Math.max(lit, .4);
      }
      // the arrival: a puff of the same sparks where it went in, the shaft's glow dying over 6 frames
      if (t >= hit && t < hit + 14 * F) { const q = fl.at(hit).pos, age = t - hit; for (let k = 0; k < 10; k++) { const a = h(seed, k, 11) * 6.283, b = h(seed, k, 12) * 2 - .5; glow.push([q.x + Math.cos(a) * age * 2.2, q.y + b * age * 1.6, q.z + Math.sin(a) * age * 2.2], .05, C.spark, 1 - age / (14 * F), a, 1, 3); } if (age < 3 * F) glow.push([q.x, q.y, q.z], .5, C.core, 1 - age / (3 * F), 0, 0, 3); }
      // (the arrow's own glow is cineArchery's: makeWarArrow({ glow }) shares one material among every arrow of its kind, so it is not faded here)
    }
    e.source.light.intensity = fault === 'no-light' ? 0 : 6 * lit;
  }

  // ---------------------------------------------------------------- what is left burning, and how the rain puts it out
  function drawBurn(e, t, cands) {
    const R_ = e.ramp ?? RAMP;   // (opt-in: this burn's own colours, as a fire's e.ramp: a green fire leaves a green burn)
    const S = e.size ?? 1, [x, y0, z] = arr(e.at), seed = e.seed ?? 17;
    if (t < e.from || t > e.until + 3) { e.source.light.intensity = 0; return; }
    const out = smooth(e.until - 1.4, e.until, t), grow = smooth(e.from, e.from + .5, t), k = grow * (1 - out);
    for (let i = 0; i < 9; i++) {
      const a = h(seed, i) * 6.283, r = .55 * S * h(seed, i, 2), fl = .5 + .5 * Math.sin(t * (9 + 5 * h(seed, i, 3)) + i * 2.1), life = (t * (1.8 + h(seed, i, 4)) + h(seed, i, 5)) % 1;
      const py = y0 + .15 + life * (.9 + .5 * fl) * S * k;
      fire.push([x + Math.cos(a) * r, py, z + Math.sin(a) * r], (.32 + .3 * fl) * S * k * (1 - life * .6), fireLin(9 + 5 * life, R_), k * (1 - life * .8), a + t, 0);
    }
    if (k > .02) glow.push([x, y0 + .4 * S, z], 1.6 * S * k, fireGlow(10, R_), .45 * k, seed, 0, 1.3);
    // the steam: white-grey, rising as the flames go down under the rain (the story: "the witches' fire hissed out in the rain")
    if (t > e.until - 1.4) for (let i = 0; i < 12; i++) { const a2 = t - (e.until - 1.4) - h(seed, i, 6) * 1.2; if (a2 <= 0 || a2 > 3) continue; smoke.push([x + (h(seed, i, 7) - .5) * 1.2 * S, y0 + .3 + a2 * 1.1, z + (h(seed, i, 8) - .5) * 1.2 * S], (.6 + a2 * .7) * S, C.steam, .5 * (1 - a2 / 3), i + a2 * .3, 0); }
    const L = fault === 'no-light' ? 0 : 10 * S * k; e.source.at.set(x, y0 + .8, z); e.source.light.intensity = L; if (L > .01) cands.push({ e, p: [x, y0 + .8, z], i: L, c: e.ramp ? 0x6aff70 : 0xff9a40 });
  }

  // ---------------------------------------------------------------- what stays: clods and scars
  function drawLeft(e, t) {
    if (e.kind !== 'fire' && e.kind !== 'bolt') return;
    if (t < e.t) return;
    const [x, y, z] = arr(e.at), S = e.kind === 'bolt' ? .55 : (e.size ?? 1), seed = e.seed ?? (e.t * 7.31 + x), age = t - e.t;
    if (debris && e.debris !== false) for (let k = 0; k < CLODS && clods.count < clods.instanceMatrix.count; k++) {
      const a = h(seed, k, 31) * 6.283, up = 3 + h(seed, k, 32) * 4, out = (1.4 + h(seed, k, 33) * 3.2) * S, vx = Math.cos(a) * out, vz = Math.sin(a) * out, gy = ground(x + vx, z + vz);
      const tl = (up + Math.sqrt(up * up + 2 * 9.8 * Math.max(0, y - gy))) / 9.8, u = Math.min(age, tl), sz = (.1 + h(seed, k, 34) * .18) * S, spin = h(seed, k, 35) * 14 - 7;
      _e.set(spin * u, spin * .7 * u, spin * .4 * u); _q.setFromEuler(_e); _p.set(x + vx * u, Math.max(gy, y + up * u - 4.9 * u * u) + sz * .45, z + vz * u); _s.setScalar(sz);
      _m.compose(_p, _q, _s); clods.setMatrixAt(clods.count, _m); clods.setColorAt(clods.count, CLOD_COL[k % CLOD_COL.length]); clods.count++;
    }
    if (age < 2 / FPS || e.scar === false) return;
    const R = (e.kind === 'bolt' ? BOLT.scorch : 1.7 * S);
    for (let k = 0; k < SCAR_PIECES && scars.count < scars.instanceMatrix.count; k++) {
      const core = k < 6, a = core ? k / 6 * 6.283 : h(seed, k, 51) * 6.283, d = core ? R * .35 * h(seed, k, 52) : R * (.45 + .6 * h(seed, k, 53)), sz = core ? R * .75 : .25 + h(seed, k, 54) * .35;
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, gy = ground(px, pz);
      _e.set(core ? 0 : (h(seed, k, 55) - .5) * .5, a, core ? 0 : (h(seed, k, 56) - .5) * .5); _q.setFromEuler(_e); _p.set(px, gy + (core ? .012 : sz * .18), pz); _s.set(sz, core ? .03 : sz * .55, sz);
      _m.compose(_p, _q, _s); scars.setMatrixAt(scars.count, _m); scars.setColorAt(scars.count, (e.scarCol ? (e._scarCol ??= e.scarCol.map(c => new T.Color(c))) : SCAR_COL)[k % SCAR_COL.length]); scars.count++;   // (opt-in: e.scarCol)
    }
  }

  const api = {
    effects, layers: { glow: glow.mesh, fire: fire.mesh, smoke: smoke.mesh, ribbons: rib.mesh, strokes: ink.mesh, clods, scars }, lights: POOL, colours: C,
    /** A fireball: lands (and goes off) at t at `at`; thrown from `from` `flight` seconds before, on a lob `arc` metres high. Opt-in, for a lens close to it: ball (its drawn size in flight), cast (the share of its light it casts). */
    fire: spec => add('fire', { size: 1, flight: .9, arc: 3, ...spec }),
    /** A bolt from the sky onto `at` at t (its first stroke), from `top`. Opt-in, for a lens close to it: flash (how strong its flash's glow is drawn), cast (the share of its light it casts). */
    bolt: spec => add('bolt', { ...spec }),
    /** A staff twirled from t0 and burst at `burst`; crystal(s) -> where the lit crystal is at time s (the film's own posed staff). */
    staff: spec => add('staff', { at: [0, 0, 0], ...spec }),
    /** Glowing arrows: shots [{ release, flight (cineArchery flightArc, or anything with at(s).pos, release, hit), eyes, bow(s), mesh, glow }]. */
    arrows: spec => add('arrows', { at: [0, 0, 0], ...spec }),
    /** What a blast leaves burning from `from`, put out by the rain at `until` (its flames go down and steam rises). */
    burn: spec => add('burn', { size: 1, ...spec }),
    /** One frame of every effect at film time t (after the bodies are posed: a staff's crystal and a bow are read from them). */
    update(t, camera) {
      glow.begin(); fire.begin(); smoke.begin(); rib.begin(camera); ink.begin(camera); clods.count = 0; scars.count = 0;
      const cands = [];
      for (const e of effects) {
        if (e.kind === 'fire') drawFire(e, t, cands); else if (e.kind === 'bolt') drawBolt(e, t, cands); else if (e.kind === 'staff') drawStaff(e, t, cands); else if (e.kind === 'arrows') drawArrows(e, t, cands); else if (e.kind === 'burn') drawBurn(e, t, cands);
        drawLeft(e, t);
      }
      glow.end(camera); fire.end(camera); smoke.end(camera); rib.end(); ink.end();
      clods.instanceMatrix.needsUpdate = true; if (clods.instanceColor) clods.instanceColor.needsUpdate = true; clods.visible = clods.count > 0;
      scars.instanceMatrix.needsUpdate = true; if (scars.instanceColor) scars.instanceColor.needsUpdate = true; scars.visible = scars.count > 0;
      // the pool of lights goes to the brightest effects as the lens sees them (nearest and strongest first)
      const cp = camera?.position; cands.forEach(c => { c.w = c.i / Math.max(1, cp ? (c.p[0] - cp.x) ** 2 + (c.p[1] - cp.y) ** 2 + (c.p[2] - cp.z) ** 2 : 1) ** .5; });
      cands.sort((a, b) => b.w - a.w);
      POOL.forEach((l, k) => { const c = cands[k]; if (!c) { l.intensity = 0; return; } l.position.set(...c.p); l.intensity = c.i; l.color.setHex(c.c); });
      api.lastLit = cands.slice(0, POOL.length).map(c => c.e.id);
    },
    hide() { for (const L of [glow, fire, smoke]) { L.begin(); L.end(); } rib.begin(); rib.end(); ink.begin(); ink.end(); clods.count = 0; clods.visible = false; scars.count = 0; scars.visible = false; for (const l of POOL) l.intensity = 0; },
    /** The sources a shot from..to declares to its look: every effect that gives light inside that span. */
    sourcesIn(from, to) { return effects.filter(e => lightSpan(e).some(([a, b]) => a < to && b > from)).map(e => e.source); },
    /** The kit's draw calls on the last frame (its meshes that are shown). */
    draws() { return [glow.mesh, fire.mesh, smoke.mesh, rib.mesh, ink.mesh, clods, scars].filter(m => m.visible).length; },
    /** Men a blast reaches (blastThrow for each): [{ id, x, z }] -> [{ id, ...throw }]. */
    throwsOf(e, men) { return men.map(m => ({ id: m.id, ...(blastThrow(e, m, { seed: m.seed ?? 1 }) ?? {}) })).filter(r => r.kind); },
  };
  return api;
}

/** When an effect gives light, in film seconds: [[from, to], ...]. */
export function lightSpan(e) {
  const F = 1 / FPS;
  if (e.kind === 'fire') return [[e.t - (e.from ? e.flight : 0), e.t + FIRE_FRAMES.column[1] * F]];
  if (e.kind === 'bolt') return [[e.t - BOLT.pre * F, e.t + BOLT.glow * F]];
  if (e.kind === 'staff') return [[e.t0 - .3, e.burst + (STAFF.burst + 8) * F]];
  if (e.kind === 'arrows') return e.shots.map(s => [s.release, (s.flight?.hit ?? s.release) + .1]);
  if (e.kind === 'burn') return [[e.from, e.until]];
  return [];
}

// ================================================================== the crowd under a blast (instanced soldiers)
/**
 * A crowd soldier's state (createModelArmy's: { x, z, yaw, dead, lift, fallDir, ... }) after the blasts that reach him.
 * blasts: [{ t, at, size }]; slot: { x, z, seed } where he stood when each went off. Thrown: out along the arc and
 * down for good, lying where he lands; knocked: down where he is, a step away from it. A man no blast reaches is as he was.
 */
export function blastOnCrowd(f, slot, blasts, t) {
  for (const b of blasts) {
    if (t < b.t) continue;
    const r = blastThrow(b, slot, { seed: Math.round((slot.seed ?? .5) * 1000) }); if (!r) continue;
    const u = clamp((t - b.t) * FPS / (r.air ?? 9)), out = r.dist * (r.kind === 'thrown' ? (1 - (1 - u) ** 2) : smooth(0, 1, u));
    return { ...f, x: slot.x + r.dir[0] * out, z: slot.z + r.dir[1] * out, lift: r.kind === 'thrown' ? 4 * r.apex * u * (1 - u) : 0, dead: clamp((t - b.t) * FPS / (r.kind === 'thrown' ? r.air : 12)), fallDir: 1,
      yaw: Math.atan2(r.dir[0], r.dir[1]), stride: 0, attack: 0, fighting: false, expr: 'dead' };
  }
  return f;
}

// ================================================================== the check
/** What the audit holds an effect to (the reference's numbers; MAGIC_VFX.md section 8). */
export const MAGIC_LIMITS = {
  fireFirst: { frames: 3, min: 235, blueMin: 150 },     // frames 0-2 of a fire: white-yellow (PI 1500-1502: 252, 252, 211)
  fireYellow: { frames: [5, 11], redGreen: 200, blueMax: 130 },
  arrowDepth: [.015, .2],                                // a glowing arrow's point in what it hits (cineArchery: 3.5 cm in a board, 10 in a body)
  sourceReach: 26,                                       // m: an effect lights a shot it is this near to the lens
  draws: FX_BUDGET.draws, frame: FX_BUDGET.frame,
};
/**
 * auditMagicFx({ effects, shots, frames, limits }) -> [{ kind, effect, shot, t, detail }]. Kinds:
 *   no-source            an effect gives light inside a shot whose look does not declare it (shot.look.sources)
 *   edge-without-source  a shot asks for an edge of light on the outline (look.edge) and declares no source at all
 *   arrow-not-in         a glowing arrow that is not in what it hits (shot.seat: { depth, inside } measured after the arrival; or none)
 *   blast-throws-nobody  a blast with men inside its thrown reach (effect.near) and nobody in effect.throws
 *   thrown-out-of-reach  a man in effect.throws who stood beyond the blast's knocked reach
 *   fire-not-white       a fire whose first frames are not white-yellow (effect.colours: measured sRGB by frame, or its ramp)
 *   fire-not-yellow      a fire whose billow (frames 5-11) is not saturated yellow
 *   redraws-scene        an effect that draws the scene again (effect.redraws > 0)
 *   over-budget          the kit's own draws over its budget, or a frame over 700 (frames: [{ t, kitDraws, frameDraws }])
 * Pure: a film hands it what it measured (window.pilot.checkMagic); the tests hand it numbers worked by hand.
 */
export function auditMagicFx({ effects = [], shots = [], frames = [], limits = {} } = {}) {
  const L = { ...MAGIC_LIMITS, ...limits }, out = [], F = 1 / FPS;
  const note = (kind, effect, detail, o = {}) => out.push({ kind, effect: effect?.id ?? effect ?? null, detail, ...o });
  for (const e of effects) {
    // light that is not declared to the look of a shot it falls in
    for (const [a, b] of lightSpan(e)) for (const s of shots) {
      if (!(s.at < b && s.end > a)) continue;
      if (s.sees && !s.sees.includes(e.id)) continue;            // a shot that says which effects it sees (by id); others are off the lens
      const declared = (s.look?.sources ?? []).some(q => q === e.source || q?.effect === e || q?.id === e.id);
      if (!declared) note('no-source', e, `${e.kind} gives light at ${a.toFixed(2)}-${b.toFixed(2)} s, in "${s.name}", whose look does not declare it`, { shot: s.name, t: Math.max(a, s.at) });
    }
    if (e.kind === 'arrows') for (const sh of e.shots) {
      if (!sh.target) continue;
      const seat = sh.seat;
      if (!seat || seat.inside === false || !(seat.depth >= L.arrowDepth[0] && seat.depth <= L.arrowDepth[1])) note('arrow-not-in', e, `${sh.name ?? 'an arrow'}: ${seat ? `${(seat.depth * 100).toFixed(1)} cm ${seat.inside === false ? 'outside' : 'into'} ${sh.target}` : `not seated in ${sh.target}`}`, { t: sh.flight?.hit ?? null });
    }
    if (e.kind === 'fire' || e.kind === 'bolt') {
      const S = e.kind === 'bolt' ? (e.size ?? .6) : (e.size ?? 1), thrownR = BLAST_REACH.thrown * S, knockR = BLAST_REACH.knocked * S;
      const near = (e.near ?? []).filter(m => m.d < thrownR), throws = e.throws ?? [];
      if (near.length && !throws.length) note('blast-throws-nobody', e, `${near.length} men within ${thrownR.toFixed(1)} m of it (nearest ${Math.min(...near.map(m => m.d)).toFixed(1)} m) and nobody thrown`, { t: e.t });
      for (const m of throws) if (m.d > knockR) note('thrown-out-of-reach', e, `${m.id} thrown from ${m.d.toFixed(1)} m (its reach: ${knockR.toFixed(1)} m)`, { t: e.t });
    }
    if (e.kind === 'fire') {
      const col = f => (e.colours?.[f] ?? fireColour(f, e.ramp ?? FIRE_RAMP));
      for (let f = 0; f < L.fireFirst.frames; f++) { const c = col(f); if (Math.min(c[0], c[1]) < L.fireFirst.min || c[2] < L.fireFirst.blueMin) { note('fire-not-white', e, `frame ${f} is ${c.map(Math.round).join(', ')} (the reference: 252, 252, 212)`, { t: e.t + f * F }); break; } }
      for (let f = L.fireYellow.frames[0]; f <= L.fireYellow.frames[1]; f++) { const c = col(f); if (Math.min(c[0], c[1]) < L.fireYellow.redGreen || c[2] > L.fireYellow.blueMax) { note('fire-not-yellow', e, `frame ${f} is ${c.map(Math.round).join(', ')} (the reference: 253, 225, 85)`, { t: e.t + f * F }); break; } }
    }
    if ((e.redraws ?? 0) > 0) note('redraws-scene', e, `draws the scene ${e.redraws} more time(s) a frame`);
  }
  for (const fr of frames) {
    if ((fr.kitDraws ?? 0) > L.draws) note('over-budget', null, `the effects draw ${fr.kitDraws} calls at ${fr.t.toFixed(2)} s (budget ${L.draws})`, { t: fr.t });
    if ((fr.frameDraws ?? 0) > L.frame) note('over-budget', null, `the frame at ${fr.t.toFixed(2)} s is ${fr.frameDraws} draws (budget ${L.frame})`, { t: fr.t });
  }
  for (const s of shots) if (s.look?.edge && !(s.look.sources ?? []).length) note('edge-without-source', null, `"${s.name}" asks for an edge of light and declares no source`, { shot: s.name, t: s.at });
  return out;
}
