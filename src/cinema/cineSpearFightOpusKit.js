// What the "opus" spear fight holds and wears, besides the bodies (cineSpearFightOpus.js):
//
//   splitSpear    the game's own spear (its held picture, 2.40 m) as three pieces along its shaft, so it can be cut: whole
//                 while all three lie on one line, and each its own way after
//   edgeRoll      how a flat weapon is turned about its own length: its edge leads the way it is moving, and at rest its
//                 flat is toward the lens
//   strands       cloth and hair that hang and fly: chains of the physics bake drawn as ONE instanced mesh (a tassel, the
//                 ends of a sash, a tail of hair)
//   sweeps        the pale trace of a fast edge over the last hundredth of a second, from the fight's own function of time
//
// Nothing here is random at run time: every frame is a pure function of the film's time and of the bake.
import * as T from 'three';
import { createMinecraftSword, itemPixels } from './minecraftWeapons.js';
import { SPEAR, heldPictureOf, pictureHeadUp, tonePicture } from './cineSpear.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ the spear, in pieces
/** Where a pixel lies along a head-up picture's diagonal: 0 at the bottom left corner, one step a half pixel-diagonal. */
const stepOf = (p, x, y) => x + (p.height - 1 - y);
/** The part of a head-up picture between two places along it (m from its butt), everything else clear. */
export function pictureBetween(p, from, to, px = SPEAR.pixel) {
  let lo = Infinity; const on = (x, y) => p.data[(y * p.width + x) * 4 + 3] > 128;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (on(x, y)) lo = Math.min(lo, stepOf(p, x, y));
  const data = new Uint8ClampedArray(p.data);
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const at = (stepOf(p, x, y) + 1 - lo) * px / Math.SQRT2; if (at < from || at >= to) data[(y * p.width + x) * 4 + 3] = 0; }
  return { width: p.width, height: p.height, data };
}
/** splitSpear({ item, cuts: [m from the butt], pixels }) -> [groups], butt first; in every piece y = 0 is the whole spear's butt and +Y its point. */
export async function splitSpear({ item = 'iron_spear', cuts = [], pixels = null, metalness = SPEAR.metalness, roughness = SPEAR.roughness } = {}) {
  const pic = tonePicture(pictureHeadUp(pixels ?? await itemPixels(heldPictureOf(item)))), px = SPEAR.pixel, length = px * (pic.width - 2.5) * Math.SQRT2;
  const make = p => createMinecraftSword(null, item, { length, depth: SPEAR.depth, pixels: p, metalness, roughness });
  const whole = await make(pic), g = whole.children[0].geometry; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, L = g.boundingBox.max.y - y0, P = g.attributes.position;
  let z = 0, n = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) < y0 + .3 * L) { z += P.getZ(i); n++; } z /= Math.max(1, n);
  const ends = [-1, ...cuts, 99], out = [];
  for (let i = 0; i + 1 < ends.length; i++) { const piece = await make(pictureBetween(pic, ends[i], ends[i + 1], px)); piece.children[0].geometry.translate(0, -y0, -z); piece.children[0].geometry.computeBoundingSphere(); piece.name = ['the butt of the spear', 'the middle of the spear', 'the head of the spear'][i] ?? 'a piece of the spear'; out.push(piece); }
  out[out.length - 1].userData.duelSpear = true; // (check-film-weapons.mjs: the head of a duel's spear, one of which a shot may have on foot)
  out.length_ = L; return out;
}

// ------------------------------------------------------------------ edges
const _z = V(), _x = V(), _w = V(), _m = new T.Matrix4();
/**
 * The turn of a flat weapon about its own length. way: its +Y; moves: the ways its edge has moved in the last and next
 * moments (vectors, m/s: their size is their say); toLens: from it to the lens. -> the quaternion that lays +Y on `way`
 * with its flat (the Y-Z plane) holding the edge's motion, or facing the lens where it is still.
 */
export function edgeRoll(way, moves, toLens, out = new T.Quaternion(), { rest = 2.2 } = {}) {
  // the axis across the way that the moves agree on, whichever sign each has: the largest eigenvector of a 2 x 2 sum
  _x.crossVectors(Math.abs(way.y) > .9 ? _w.set(1, 0, 0) : _w.set(0, 1, 0), way).normalize(); _z.crossVectors(_x, way).normalize();
  let a = 0, b = 0, c = 0; const add = (v, k) => { const p = v.dot(_x), q = v.dot(_z); a += k * p * p; b += k * p * q; c += k * q * q; };
  for (const v of moves) add(v, 1);
  _w.crossVectors(way, toLens); const l = _w.length(); if (l > 1e-4) add(_w.multiplyScalar(1 / l), rest * rest * clamp(l / Math.max(1e-6, toLens.length()) * 3) * Math.max(1, moves.length));
  const ang = .5 * Math.atan2(2 * b, a - c), z = V().addScaledVector(_x, Math.cos(ang)).addScaledVector(_z, Math.sin(ang)).normalize();
  _m.makeBasis(V().crossVectors(way, z).normalize(), way, z); return out.setFromRotationMatrix(_m);
}

// ------------------------------------------------------------------ strands
/**
 * strands(physics, list) -> { mesh, sims }: chains of the bake in one instanced mesh. list: [{ object, root, dir, count,
 * length, width, color, colliders, ... }] (cineBake.js chain's own options; color a hex, width m).
 */
export function strands(physics, scene, list, { name = 'strands' } = {}) {
  const sims = list.map(o => { const s = physics.chain(o); s.mesh = new T.Group(); s.mesh.name = name; return s; });
  const total = sims.reduce((n, s) => n + s.count - 1, 0), mat = new T.MeshLambertMaterial({ color: 0xffffff }), mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, total);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.name = name; scene.add(mesh);
  const c = new T.Color(), a = V(), b = V(), d = V(), up = V(0, 1, 0), q = new T.Quaternion(), s3 = V(), mid = V(); let i = 0;
  for (const o of list) for (let k = 0; k + 1 < (o.count ?? 5); k++) mesh.setColorAt(i++, c.set(o.color ?? 0xb01018).multiplyScalar(1 - .08 * ((k * 7 + i) % 3)));
  let at = 0;
  for (const [n, s] of sims.entries()) {
    const from = at, w = list[n].width ?? .05, flat = list[n].flat ?? 1, buf = new Float32Array(s.count * 3); at += s.count - 1;
    s.apply = f => {
      s.positionsAt(f, buf);
      for (let k = 0; k + 1 < s.count; k++) {
        a.fromArray(buf, k * 3); b.fromArray(buf, k * 3 + 3); const len = a.distanceTo(b); q.setFromUnitVectors(up, d.subVectors(b, a).multiplyScalar(1 / Math.max(1e-6, len)));
        mesh.setMatrixAt(from + k, _m.compose(mid.addVectors(a, b).multiplyScalar(.5), q, s3.set(w, len + w * .35, w * flat)));
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
  }
  return { mesh, sims };
}

// ------------------------------------------------------------------ the trace of a fast edge
/**
 * trace(scene, { edge(t) -> [near, far] | null, color, span, fast }) -> { update(t, from) }: a faint fan over the last
 * `span` seconds of an edge, no stronger than its speed: nothing under fast[0] m/s, whole at fast[1]. `from`: the time of
 * the last cut, before which nothing is drawn. The Theater draws one moment a frame, so a swing of 20 m/s would jump
 * a third of a metre from picture to picture with nothing between: the trace is what a film's shutter leaves there.
 */
export function trace(scene, { edge, color = 0xffffff, span = 1 / 45, steps = 7, fast = [7, 17], opacity = .34, name = 'the trace of an edge' }) {
  const geo = new T.BufferGeometry(), n = steps + 1, pos = new Float32Array(n * 6), col = new Float32Array(n * 8), idx = [], c = new T.Color(color);
  for (let i = 0; i < steps; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 4)); geo.setIndex(idx);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5; mesh.name = name; scene.add(mesh);
  return { mesh, update(t, from) {
    const now = edge(t); if (!now) { mesh.visible = false; return; }
    const was = edge(Math.max(from, t - span / 2)), v = was ? now[1].distanceTo(was[1]) / Math.max(1e-4, t - Math.max(from, t - span / 2)) : 0, k = clamp((v - fast[0]) / (fast[1] - fast[0]));
    if (!(k > .02) || t - from < 1 / 90) { mesh.visible = false; return; }
    for (let i = 0; i < n; i++) { const u = i / steps, e = i === steps ? now : edge(Math.max(from, t - span * (1 - u))) ?? now, a = opacity * k * u ** 1.4; pos.set([e[0].x, e[0].y, e[0].z, e[1].x, e[1].y, e[1].z], i * 6); col.set([c.r, c.g, c.b, a * .25, c.r, c.g, c.b, a], i * 8); }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; mesh.visible = true;
  } };
}
