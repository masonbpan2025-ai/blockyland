// The physics bake for films: cloth (capes, banners), chains that act as spring bones (a ponytail, a tassel) and
// debris (chips that fly, bounce and settle), simulated once, in order, from the start of the film, and stored.
//
// A film frame must be a pure function of its time t (preview, scrubbing, the export and each motion-blur sample of
// the cinematic renderer all ask for arbitrary t, in any order). Physics is not: each step depends on the last. So
// the director poses the whole film once at a fixed rate when the page loads (bake.run), the simulators step between
// those poses, and every state is recorded; a frame then only reads the record (bake.apply(t)), interpolating between
// steps. The run is deterministic, so every page load bakes the same film.
//
// Cloth and chains are Verlet particles with distance constraints, pinned to points on an actor; they collide with
// boxes on the actors' bodies and with the ground. Their record is kept in the frame of the object they hang from,
// so they stay on it through a cut, a dissolve between two shots, or an actor moved between scenes.
import * as T from 'three';
import { ragdollSim } from './cineRagdoll.js';

const _m = new T.Matrix4(), _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), _n = new T.Vector3();

/** A small seeded random generator (mulberry32): the same seed gives the same chips every bake. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const visibleInScene = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

/**
 * duration: film length (s); rate: recorded steps per second; substeps: simulation steps per recorded step;
 * gravity: m/s² (1 block = 1 m); prewarm: seconds simulated on the first pose before t = 0, so cloth has settled.
 * from: the time the record starts (s), for a film whose physics is all in one stretch (a fight): before it every sim
 * shows its first record, after `duration` its last. The film is posed at each step only if a sim needs it (cloth,
 * chains, ragdolls, debris bursting from a point read from the film); debris from fixed points needs none, so a long
 * film's page loads without posing it 120 times a second.
 */
export function createBake({ duration, from = 0, rate = 120, substeps = 4, gravity = 9.8, prewarm = .6 } = {}) {
  const sims = [];
  const bake = {
    rate, sims, baked: false,
    cloth: opts => add(particleSim(clothShape(opts), opts)),
    chain: opts => add(particleSim(chainShape(opts), opts)),
    debris: opts => add(debrisSim(opts)),
    /** An actor that goes limp at `at` and falls (cineRagdoll.js). Add it before cloth hung on the same actor. */
    ragdoll: opts => add(ragdollSim(opts)),
    /** Pose the film at each step (poseAt(t) must place every actor the sims hang from) and simulate it all. */
    run(poseAtFilm) {
      const steps = Math.ceil((duration - from) * rate), h = 1 / (rate * substeps);
      const posed = sims.some(s => s.needsPose !== false), poseAt = t => { if (posed) poseAtFilm(t); };
      // ragdolls move actors that other sims hang from or collide with, so each step they go first, and put their
      // actors where they have fallen before the cloth and the debris look
      const drivers = sims.filter(s => s.drives), rest = sims.filter(s => !s.drives);
      const stepAll = (list, t) => {
        for (const s of list) s.sense(t);
        for (let k = 1; k <= substeps; k++) for (const s of list) s.step(h, k / substeps, t - (substeps - k) * h);
      };
      poseAt(from);
      for (const s of sims) s.begin(steps);
      for (const s of drivers) { for (let k = 1; k <= substeps; k++) s.step(h, k / substeps, from); s.drive(); }
      for (let k = 0; k < Math.round(prewarm * rate * substeps); k++) for (const s of rest) s.step(h, 1, from);
      for (const s of sims) s.record(0);
      for (let i = 1; i <= steps; i++) {
        const t = from + i / rate; poseAt(t);
        stepAll(drivers, t); for (const s of drivers) s.drive();
        stepAll(rest, t);
        for (const s of sims) s.record(i);
      }
      bake.baked = true;
    },
    /** Put every simulated thing where the record has it at time t (after the actors are posed for t). */
    apply(t) { if (bake.baked) for (const s of [...sims.filter(s => s.drives), ...sims.filter(s => !s.drives)]) s.apply((Math.max(from, Math.min(duration, t)) - from) * rate); },
  };
  const add = s => { s.gravity = gravity; s.rate = rate; sims.push(s); return s; };
  return bake;
}

// ------------------------------------------------------------------ particles: cloth and chains
/** A grid hung from a line of points `top` = [a, b] (local to `object`), `cols` × `rows`, `length` down `down`. */
function clothShape({ top, cols = 7, rows = 10, length = 1, down = [0, -1, 0], bend = .25 }) {
  const rest = [], pins = [], links = [], dn = new T.Vector3(...down).normalize(), A = new T.Vector3(...top[0]), B = new T.Vector3(...top[1]);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) rest.push(A.clone().lerp(B, c / (cols - 1)).addScaledVector(dn, length * r / (rows - 1)));
  const id = (r, c) => r * cols + c;
  for (let c = 0; c < cols; c++) pins.push([id(0, c), id(0, c)]);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (c + 1 < cols) links.push([id(r, c), id(r, c + 1), 1]);
    if (r + 1 < rows) links.push([id(r, c), id(r + 1, c), 1]);
    if (r + 1 < rows && c + 1 < cols) links.push([id(r, c), id(r + 1, c + 1), .6], [id(r, c + 1), id(r + 1, c), .6]); // shear
    if (c + 2 < cols) links.push([id(r, c), id(r, c + 2), bend]);
    if (r + 2 < rows) links.push([id(r, c), id(r + 2, c), bend]);
  }
  const faces = [];
  for (let r = 0; r + 1 < rows; r++) for (let c = 0; c + 1 < cols; c++) faces.push([id(r, c), id(r + 1, c), id(r, c + 1)], [id(r, c + 1), id(r + 1, c), id(r + 1, c + 1)]);
  return { kind: 'cloth', rest, pins, links, faces, cols, rows };
}
/** A chain of `count` particles from `root` (local to `object`) along `dir`, `length` long; the root is pinned. */
function chainShape({ root, dir = [0, -1, 0], count = 5, length = .5 }) {
  const d = new T.Vector3(...dir).normalize(), rest = [], links = [];
  for (let i = 0; i < count; i++) rest.push(new T.Vector3(...root).addScaledVector(d, length * i / (count - 1)));
  for (let i = 0; i + 1 < count; i++) links.push([i, i + 1, 1]);
  for (let i = 0; i + 2 < count; i++) links.push([i, i + 2, .3]);
  return { kind: 'chain', rest, pins: [[0, 0]], links, faces: [] };
}

/**
 * opts: object (the Object3D it hangs from; its frame is the record's frame), colliders [{ object, center, half }]
 * (boxes in each object's own frame), ground(x, z) → height of the ground under a point, wind(t) → [x, y, z] m/s,
 * drag (1/s), lift (cloth, 1/s: how quickly air across a face brings it to the wind's speed), shape (0..1 per step: how strongly it keeps its rest
 * shape on the object — a spring bone), iterations, jump (blocks per step: a bigger leap of the object is a cut, and
 * the sim moves with it), radius (how far a particle keeps off a surface), material or color, width (a chain's
 * thickness), selfCollide (true, or a distance in blocks: no two parts of the cloth come closer than that, so a fold
 * lies on itself instead of passing through; true takes 0.8 of the grid's spacing).
 */
function particleSim(shape, { object = null, colliders = [], ground = null, wind = null, drag = .8, lift = 3, shape: keep = 0, iterations = 6, jump = .6, radius = .03, material, color = 0xa8322c, width = .1, selfCollide = false } = {}) {
  const n = shape.rest.length, P = new Float64Array(n * 3), Q = new Float64Array(n * 3);
  const restW0 = new Float64Array(n * 3), restW1 = new Float64Array(n * 3); // rest positions in the world at the last two poses
  const F0 = new T.Matrix4(), F1 = new T.Matrix4(), Finv = new T.Matrix4();
  let frames;
  const sim = { kind: shape.kind, count: n, shape };
  const pinned = new Set(shape.pins.map(p => p[0])), rests = shape.links.map(([i, j]) => shape.rest[i].distanceTo(shape.rest[j]));
  // self-collision: pairs that rest further apart than the thickness may never come closer than it; nearer pairs
  // (neighbours on the grid) are held by the links instead
  const thick = selfCollide === true ? .8 * Math.min(...rests.filter((r, l) => shape.links[l][2] === 1)) : selfCollide || 0;
  const selfPairs = [];
  if (thick > 0) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (shape.rest[i].distanceTo(shape.rest[j]) > thick * 1.05) selfPairs.push(i, j);
  sim.thickness = thick;

  function frameNow(out) { if (object) { object.updateWorldMatrix(true, false); out.copy(object.matrixWorld); } else out.identity(); return out; }
  function restInWorld(F, out) { for (let i = 0; i < n; i++) { _v.copy(shape.rest[i]).applyMatrix4(F); out[i * 3] = _v.x; out[i * 3 + 1] = _v.y; out[i * 3 + 2] = _v.z; } }
  const cols = colliders.map(c => ({ ...c, M: new T.Matrix4(), inv: new T.Matrix4() }));
  function senseColliders() { for (const c of cols) { c.object.updateWorldMatrix(true, false); c.M.copy(c.object.matrixWorld); c.inv.copy(c.M).invert(); c.on = visibleInScene(c.object); } }

  sim.begin = steps => {
    frames = new Float32Array((steps + 1) * n * 3);
    frameNow(F1); F0.copy(F1); restInWorld(F1, restW1); restW0.set(restW1); P.set(restW1); Q.set(restW1); senseColliders();
  };
  sim.sense = () => {
    F0.copy(F1); restW0.set(restW1); frameNow(F1); restInWorld(F1, restW1); senseColliders();
    // a leap bigger than `jump` in one step is a cut or a teleport: carry the particles along rigidly, no whip
    let leap = 0; for (const [, r] of shape.pins) leap = Math.max(leap, Math.hypot(restW1[r * 3] - restW0[r * 3], restW1[r * 3 + 1] - restW0[r * 3 + 1], restW1[r * 3 + 2] - restW0[r * 3 + 2]));
    if (leap > jump) {
      _m.copy(F0).invert().premultiply(F1);
      for (const A of [P, Q]) for (let i = 0; i < n; i++) { _v.fromArray(A, i * 3).applyMatrix4(_m); _v.toArray(A, i * 3); }
      restW0.set(restW1); F0.copy(F1);
    }
  };
  sim.step = (h, alpha, t) => {
    const g = sim.gravity, w = wind ? wind(t) : null, damp = Math.max(0, 1 - drag * h);
    const acc = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) acc[i * 3 + 1] = -g;
    if (w) {
      if (shape.faces.length) for (const [i, j, k] of shape.faces) { // air on each face: along its normal, by the wind across it
        _a.fromArray(P, j * 3).sub(_v.fromArray(P, i * 3)); _b.fromArray(P, k * 3).sub(_v); _n.crossVectors(_a, _b);
        const area2 = _n.length(); if (area2 < 1e-9) continue; _n.divideScalar(area2);
        let rv = 0; for (let d = 0; d < 3; d++) rv += _n.getComponent(d) * (w[d] - (P[i * 3 + d] + P[j * 3 + d] + P[k * 3 + d] - Q[i * 3 + d] - Q[j * 3 + d] - Q[k * 3 + d]) / (3 * h));
        const f = lift * rv / 6; // the force and the cloth's mass both grow with area; a particle shares ~6 faces
        for (const p of [i, j, k]) for (let d = 0; d < 3; d++) acc[p * 3 + d] += f * _n.getComponent(d);
      } else for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) acc[i * 3 + d] += drag * (w[d] - (P[i * 3 + d] - Q[i * 3 + d]) / h);
    }
    for (let i = 0; i < n * 3; i++) { const p = P[i], vel = (p - Q[i]) * damp; Q[i] = p; P[i] = p + vel + acc[i] * h * h; }
    if (keep) for (let i = 0; i < n * 3; i++) P[i] += ((restW0[i] + (restW1[i] - restW0[i]) * alpha) - P[i]) * keep;
    const pin = () => { for (const [i, r] of shape.pins) for (let d = 0; d < 3; d++) P[i * 3 + d] = restW0[r * 3 + d] + (restW1[r * 3 + d] - restW0[r * 3 + d]) * alpha; };
    for (let it = 0; it < iterations; it++) {
      pin();
      for (const [l, [i, j, stiff]] of shape.links.entries()) {
        const rest = rests[l];
        const dx = P[j * 3] - P[i * 3], dy = P[j * 3 + 1] - P[i * 3 + 1], dz = P[j * 3 + 2] - P[i * 3 + 2], len = Math.hypot(dx, dy, dz) || 1e-9;
        const k = (len - rest) / len * .5 * stiff;
        P[i * 3] += dx * k; P[i * 3 + 1] += dy * k; P[i * 3 + 2] += dz * k; P[j * 3] -= dx * k; P[j * 3 + 1] -= dy * k; P[j * 3 + 2] -= dz * k;
      }
      collide();
    }
    if (thick) selfCollision();
    pin();
  };
  // a spatial hash (cells as big as the thickness) finds the close pairs; each pushes both apart equally
  const cellOf = new Map(), pairOk = new Set();
  for (let k = 0; k < selfPairs.length; k += 2) pairOk.add(selfPairs[k] * n + selfPairs[k + 1]);
  function selfCollision() {
    cellOf.clear();
    const key = (x, y, z) => `${x},${y},${z}`, c = i => [0, 1, 2].map(d => Math.floor(P[i * 3 + d] / thick));
    for (let i = 0; i < n; i++) { const k = key(...c(i)); let list = cellOf.get(k); if (!list) cellOf.set(k, list = []); list.push(i); }
    for (let i = 0; i < n; i++) {
      const [x, y, z] = c(i);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const j of cellOf.get(key(x + dx, y + dy, z + dz)) ?? []) {
        if (j <= i || !pairOk.has(i * n + j)) continue;
        const ex = P[j * 3] - P[i * 3], ey = P[j * 3 + 1] - P[i * 3 + 1], ez = P[j * 3 + 2] - P[i * 3 + 2], d = Math.hypot(ex, ey, ez);
        if (d >= thick) continue;
        const k = d > 1e-9 ? (thick - d) / d * .5 : 0; if (!k) continue;
        const wi = pinned.has(i) ? 0 : 1, wj = pinned.has(j) ? 0 : 1, sum = wi + wj; if (!sum) continue;
        P[i * 3] -= ex * k * 2 * wi / sum; P[i * 3 + 1] -= ey * k * 2 * wi / sum; P[i * 3 + 2] -= ez * k * 2 * wi / sum;
        P[j * 3] += ex * k * 2 * wj / sum; P[j * 3 + 1] += ey * k * 2 * wj / sum; P[j * 3 + 2] += ez * k * 2 * wj / sum;
      }
    }
  }
  function collide() {
    for (let i = 0; i < n; i++) {
      if (pinned.has(i)) continue;
      for (const c of cols) {
        if (!c.on) continue;
        _v.fromArray(P, i * 3).applyMatrix4(c.inv);
        // push out of the box by the shortest way, plus a margin
        let best = Infinity, axis = -1, sign = 1;
        for (let d = 0; d < 3; d++) {
          const off = _v.getComponent(d) - c.center[d], half = c.half[d] + radius, depth = half - Math.abs(off);
          if (depth <= 0) { best = -1; break; }
          if (depth < best) { best = depth; axis = d; sign = off < 0 ? -1 : 1; }
        }
        if (best > 0) { _v.setComponent(axis, c.center[axis] + sign * (c.half[axis] + radius)); _v.applyMatrix4(c.M); _v.toArray(P, i * 3); }
      }
      if (ground) {
        const floor = ground(P[i * 3], P[i * 3 + 2]) + radius;
        if (P[i * 3 + 1] < floor) { P[i * 3 + 1] = floor; Q[i * 3] += (P[i * 3] - Q[i * 3]) * .5; Q[i * 3 + 2] += (P[i * 3 + 2] - Q[i * 3 + 2]) * .5; } // friction
      }
    }
  }
  sim.record = i => {
    Finv.copy(F1).invert();
    for (let p = 0; p < n; p++) { _v.fromArray(P, p * 3).applyMatrix4(Finv); frames[(i * n + p) * 3] = _v.x; frames[(i * n + p) * 3 + 1] = _v.y; frames[(i * n + p) * 3 + 2] = _v.z; }
  };
  /** World positions at recorded step position `f` (fractional), in the object's current frame. */
  sim.positionsAt = (f, out = new Float32Array(n * 3)) => {
    const last = frames.length / (n * 3) - 1, i = Math.min(Math.floor(f), last), j = Math.min(i + 1, last), k = f - i;
    const F = frameNow(_m);
    for (let p = 0; p < n; p++) {
      const a = (i * n + p) * 3, b = (j * n + p) * 3;
      _v.set(frames[a] + (frames[b] - frames[a]) * k, frames[a + 1] + (frames[b + 1] - frames[a + 1]) * k, frames[a + 2] + (frames[b + 2] - frames[a + 2]) * k).applyMatrix4(F);
      out[p * 3] = _v.x; out[p * 3 + 1] = _v.y; out[p * 3 + 2] = _v.z;
    }
    return out;
  };
  /** The live state now (in the world), for tests and debugging. */
  sim.state = () => Float32Array.from(P);

  // what the audience sees: a cloth surface, or a chain of boxes from particle to particle
  const mat = material ?? new T.MeshLambertMaterial({ color, side: T.DoubleSide });
  if (shape.kind === 'cloth') {
    const geometry = new T.BufferGeometry(), index = [];
    geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
    const uv = []; for (let r = 0; r < shape.rows; r++) for (let c = 0; c < shape.cols; c++) uv.push(c / (shape.cols - 1), 1 - r / (shape.rows - 1));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    for (const f of shape.faces) index.push(...f);
    geometry.setIndex(index);
    sim.mesh = new T.Mesh(geometry, mat);
  } else {
    sim.mesh = new T.Group();
    for (let i = 0; i + 1 < n; i++) sim.mesh.add(new T.Mesh(new T.BoxGeometry(width, 1, width), mat));
  }
  sim.mesh.matrixAutoUpdate = false; sim.mesh.frustumCulled = false;
  sim.mesh.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const buf = new Float32Array(n * 3), up = new T.Vector3(0, 1, 0);
  sim.apply = f => {
    sim.mesh.visible = !object || visibleInScene(object);
    if (!sim.mesh.visible) return;
    sim.positionsAt(f, buf);
    if (shape.kind === 'cloth') {
      const pos = sim.mesh.geometry.attributes.position; pos.array.set(buf); pos.needsUpdate = true;
      sim.mesh.geometry.computeVertexNormals();
    } else sim.mesh.children.forEach((box, i) => {
      _a.fromArray(buf, i * 3); _b.fromArray(buf, i * 3 + 3);
      const len = _a.distanceTo(_b);
      box.position.copy(_a).add(_b).multiplyScalar(.5); box.quaternion.setFromUnitVectors(up, _n.subVectors(_b, _a).normalize()); box.scale.set(1, len + width * .5, 1);
      box.updateMatrix(); box.matrixWorld.copy(box.matrix);
    });
    sim.mesh.matrixWorld.identity();
  };
  return sim;
}

// ------------------------------------------------------------------ debris
/**
 * Chips that burst from a point and fall, bounce, tumble and settle. events: [{ t, at: [x, y, z] or () => Vector3
 * (read from the posed film at t), count, speed: [min, max], dir: [x, y, z] (the way the burst leans), spread (0 a
 * jet .. 1 every way), up (added upward speed), size: [min, max], colors, life, seed, shape: [x, y, z] (a piece's
 * proportions: a splinter is [.06, .06, .45] with size 1), orient: () => Quaternion (its turn when it breaks off, read
 * from the film like `at`), spin: [min, max] (rad/s) }]. ground(x, z) is the height of the ground under a point;
 * restitution and friction act on each bounce. A piece lands on its lowest corner and settles lying flat.
 */
function debrisSim({ events, ground = () => 0, restitution = .35, friction = .55 }) {
  const pieces = [];
  for (const e of events) {
    const rnd = seeded(e.seed ?? 7);
    for (let k = 0; k < e.count; k++) {
      const [s0, s1] = e.speed ?? [1.5, 3], [z0, z1] = e.size ?? [.05, .1];
      const theta = rnd() * Math.PI * 2, cosA = 1 - rnd() * 2 * (e.spread ?? .6);
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA)), speed = s0 + (s1 - s0) * rnd();
      const axis = new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize();
      const colors = e.colors ?? [0x808080];
      pieces.push({ e, local: [sinA * Math.cos(theta), cosA, sinA * Math.sin(theta)], speed, axis, spin: (e.spin?.[0] ?? 4) + rnd() * ((e.spin?.[1] ?? 18) - (e.spin?.[0] ?? 4)), shape: e.shape ?? [1, 1, 1], size: z0 + (z1 - z0) * rnd(), color: colors[Math.floor(rnd() * colors.length)], life: (e.life ?? 3) * (.75 + rnd() * .5) });
    }
  }
  const n = pieces.length, S = 8; // per piece per step: position (3), rotation (4), scale (1)
  let frames, time = 0;
  const sim = { kind: 'debris', count: n, pieces, needsPose: events.some(e => typeof e.at === 'function' || e.orient) };
  const live = pieces.map(() => ({ p: new T.Vector3(), v: new T.Vector3(), q: new T.Quaternion(), w: 0, born: -1, rest: false }));

  function spawn(t) {
    for (const [i, pc] of pieces.entries()) {
      const s = live[i];
      if (s.born >= 0 || t < pc.e.t) continue;
      const at = typeof pc.e.at === 'function' ? pc.e.at() : new T.Vector3(...pc.e.at);
      // the burst's axis leans along e.dir: a jet that way, opening by `spread`
      const axisUp = new T.Vector3(...(pc.e.dir ?? [0, 1, 0])).normalize(), turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axisUp);
      s.p.copy(at); s.v.set(...pc.local).applyQuaternion(turn).multiplyScalar(pc.speed); s.v.y += pc.e.up ?? 0;
      if (pc.e.orient) s.q.copy(pc.e.orient()); else s.q.identity();
      s.w = pc.spin; s.born = t; s.rest = false;
    }
  }
  sim.begin = steps => { frames = new Float32Array((steps + 1) * n * S); spawn(0); };
  sim.sense = t => { time = t; spawn(t); };
  const dq = new T.Quaternion();
  sim.step = h => {
    for (const [i, s] of live.entries()) {
      if (s.born < 0 || s.rest) continue;
      const pc = pieces[i];
      // how far the piece reaches below its centre, turned as it is: the sum of its half-extents along the vertical
      _m.makeRotationFromQuaternion(s.q); const el = _m.elements;
      const ext = [0, 1, 2].map(k => pc.size * pc.shape[k] / 2), half = Math.abs(el[1]) * ext[0] + Math.abs(el[5]) * ext[1] + Math.abs(el[9]) * ext[2];
      s.v.y -= sim.gravity * h;
      const nx = s.p.x + s.v.x * h, nz = s.p.z + s.v.z * h;
      // a block side in the way: the chip bounces off it
      if (ground(nx, nz) > s.p.y - half + .02) { s.v.x *= -.3; s.v.z *= -.3; } else { s.p.x = nx; s.p.z = nz; }
      s.p.y += s.v.y * h;
      const floor = ground(s.p.x, s.p.z) + half;
      if (s.p.y < floor) {
        s.p.y = floor;
        if (s.v.y < 0) s.v.y = -s.v.y * restitution;
        s.v.x *= 1 - friction; s.v.z *= 1 - friction; s.w *= .5;
        // on the ground it topples toward lying flat: the axis that is short and most upright turns to vertical
        let best = 0, score = -1;
        for (let k = 0; k < 3; k++) { const sc = Math.abs(el[k * 4 + 1]) / (ext[k] * ext[k]); if (sc > score) { score = sc; best = k; } }
        _a.set(el[best * 4], el[best * 4 + 1], el[best * 4 + 2]); _b.set(0, Math.sign(_a.y) || 1, 0);
        dq.setFromUnitVectors(_a, _b).multiply(s.q); s.q.slerp(dq, .35);
        if (s.v.y < .4 && Math.hypot(s.v.x, s.v.z) < .15 && Math.abs(_a.y) > .999) { s.v.set(0, 0, 0); s.rest = true; } // still, and flat

      }
      if (s.w > .01) { dq.setFromAxisAngle(pc.axis, s.w * h); s.q.premultiply(dq); }
    }
  };
  sim.record = i => {
    for (const [k, s] of live.entries()) {
      const o = (i * n + k) * S, pc = pieces[k];
      const age = s.born < 0 ? -1 : time - s.born, scale = age < 0 || age > pc.life ? 0 : Math.min(1, (pc.life - age) / .35) * pc.size;
      frames[o] = s.p.x; frames[o + 1] = s.p.y; frames[o + 2] = s.p.z; frames[o + 3] = s.q.x; frames[o + 4] = s.q.y; frames[o + 5] = s.q.z; frames[o + 6] = s.q.w; frames[o + 7] = scale;
    }
  };
  /** Each piece at fractional step f: { position, quaternion, scale } (scale 0: not there). */
  const qa = new T.Quaternion(), qb = new T.Quaternion();
  sim.pieceAt = (f, k, out = { position: new T.Vector3(), quaternion: new T.Quaternion(), scale: 0 }) => {
    const last = frames.length / (n * S) - 1, i = Math.min(Math.floor(f), last), j = Math.min(i + 1, last), u = f - i;
    const a = (i * n + k) * S, b = (j * n + k) * S;
    // a piece born between the two steps appears at step j, not sliding in from where it had not been
    const born = frames[a + 7] > 0, from = born ? a : b;
    out.position.set(frames[from] + (frames[b] - frames[from]) * u, frames[from + 1] + (frames[b + 1] - frames[from + 1]) * u, frames[from + 2] + (frames[b + 2] - frames[from + 2]) * u);
    qa.fromArray(frames, from + 3); qb.fromArray(frames, b + 3); out.quaternion.slerpQuaternions(qa, qb, u);
    out.scale = born ? frames[a + 7] + (frames[b + 7] - frames[a + 7]) * u : u > .5 ? frames[b + 7] : 0;
    return out;
  };
  const geometry = new T.BoxGeometry(1, 1, 1), material = new T.MeshLambertMaterial({ color: 0xffffff });
  sim.mesh = new T.InstancedMesh(geometry, material, Math.max(1, n));
  sim.mesh.castShadow = sim.mesh.receiveShadow = true; sim.mesh.frustumCulled = false;
  for (const [k, pc] of pieces.entries()) sim.mesh.setColorAt(k, new T.Color(pc.color));
  const tmp = { position: new T.Vector3(), quaternion: new T.Quaternion(), scale: 0 }, sc = new T.Vector3();
  sim.apply = f => {
    for (let k = 0; k < n; k++) { sim.pieceAt(f, k, tmp); _m.compose(tmp.position, tmp.quaternion, sc.fromArray(pieces[k].shape).multiplyScalar(tmp.scale || 1e-6)); sim.mesh.setMatrixAt(k, _m); }
    sim.mesh.count = n; sim.mesh.instanceMatrix.needsUpdate = true;
  };
  return sim;
}
