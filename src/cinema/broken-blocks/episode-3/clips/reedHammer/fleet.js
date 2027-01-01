// Chu's boats on the Heron as copies (B-26, E, 2026-12-21): the game's mangrove boat at clip 13's size (1.5 wide, 2.5 long) with its two soul lanterns, its two oars with their handles, the foam it
// leaves and the drops at its blades, each one instanced mesh for the whole fleet: twenty-four boats in seven draws. What is drawn is a list: where each boat is, how it lies, what its oars do.
//   const F = makeFleet({ parent: group, n: 24 });
//   F.draw([{ x, y, z, yaw, pitch, roll, v, ph, oars: { sw, tilt }, tint }], t, splashes);        // a boat's own frame: its length along +x, the way it goes; y its hull's bottom (the water)
//   last21(t) -> such a list for clip 21's first wide (below)
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createBoatModel } from '../../../../../boatModel.js';
const { PI, sin, cos, min, max, floor, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const rnd = (i, k) => { const s = sin(i * 91.7 + k * 47.3) * 43758.5453; return s - floor(s); };
const paint = (g, hex) => { const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const box = (w, h, d, x, y, z, hex) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), hex);
function glowTexture() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

export const OAR = { x: -.12, y: .47, z: 1.005, R: .57 };      // the oarlock in the boat's frame (z either side), and the handle's end from it (m)
/** Where a boat's oar handle ends in the boat's frame: side 1 (+z) or -1, for { sw, tilt } (sw: + the handle toward +x; tilt: the slope of the oar down to the water). */
export const handleAt = (side, { sw, tilt }, at = OAR) => V(at.x + OAR.R * cos(tilt) * sin(sw) * 1.0, at.y + OAR.R * sin(tilt), side * (at.z - OAR.R * cos(tilt) * cos(sw)));

export function makeFleet({ parent, n = 24, foam = 520 }) {
  const bm = createBoatModel('mangrove_boat'), wood = '#' + new T.Color(bm.group.children[0].material.color).getHexString(), hull = [];
  bm.group.scale.set(1.5, 1, 2.5); bm.group.rotation.y = PI / 2; bm.group.updateMatrixWorld(true);
  const isOar = o => { for (let p = o; p; p = p.parent) if (p === bm.leftOar || p === bm.rightOar) return true; return false; };
  bm.group.traverse(o => { if (o.isMesh && !isOar(o)) hull.push(paint(o.geometry.clone().applyMatrix4(o.matrixWorld), /seat/.test(o.name) ? 0x74362f : /rim/.test(o.name) ? 0x9c5047 : wood)); });
  for (const [x, z] of [[-2.1, -.3], [2.1, .3]]) { hull.push(box(.06, .95, .06, x, .725, z, 0x4a3622)); for (const y of [-.14, .14]) hull.push(box(.26, .04, .26, x, 1.2 + y, z, 0x2a2a30)); }
  const inst = (g, m, k, shadow = false) => { const o = new T.InstancedMesh(g, m, k); o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = true; o.count = 0; parent.add(o); return o; };
  const HULL = inst(mergeGeometries(hull), new T.MeshLambertMaterial({ vertexColors: true }), n, true);
  // an oar along +z from its lock, as the model's (the shaft .8, the blade beyond it, 1.5 times as long), its handle inboard; the blade's flat to the water
  const OARS = inst(mergeGeometries([box(.055, .055, 1.2, 0, 0, .54, wood), box(.3, .055, .51, 0, 0, 1.245, 0x9c5047), box(.042, .042, .6, 0, 0, -.3, 0x6b4928)]), new T.MeshLambertMaterial({ vertexColors: true }), n * 2);
  const CORE = inst(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }), n * 2); CORE.receiveShadow = false;
  const pts = new T.BufferGeometry(); pts.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
  const GLOW = new T.Points(pts, new T.PointsMaterial({ map: glowTexture(), size: 1.0, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); GLOW.frustumCulled = false; parent.add(GLOW);
  const FOAM = inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xe8f0f5, transparent: true, opacity: .62, depthWrite: false }), foam); FOAM.receiveShadow = false;
  for (const o of [HULL, OARS, CORE, GLOW, FOAM]) o.name = 'the fleet';
  const M = new T.Matrix4(), L = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = V(0, 0, 0), s1 = V(1, 1, 1), s = V(1, 1, 1), c = new T.Color();
  const hide = () => { HULL.count = OARS.count = CORE.count = FOAM.count = 0; GLOW.visible = false; HULL.visible = OARS.visible = CORE.visible = FOAM.visible = false; };
  hide();
  /** boats: the list; t the film's second; splashes: [{ t, x, y, z, big }] drops thrown up at that second (a man into the water, a wading step). wakes: the boats drawn by someone else that leave foam too. */
  function draw(boats, t, { splashes = [], wakes = [] } = {}) {
    let i = 0, o = 0, k = 0, f = 0; const P = pts.attributes.position;
    const drop = (x, y, z, w, h, d, yaw = 0) => { if (f >= foam) return; e.set(0, yaw, 0); M.compose(p.set(x, y, z), q.setFromEuler(e), s.set(w, h, d)); FOAM.setMatrixAt(f++, M); };
    for (const b of boats) { if (i >= n) break;
      e.set(b.roll ?? 0, b.yaw, b.pitch ?? 0); M.compose(p.set(b.x, b.y, b.z), q.setFromEuler(e), s1); HULL.setMatrixAt(i, M); HULL.setColorAt(i, c.setScalar(b.tint ?? .82 + .3 * rnd(i, 3)));
      for (const sd of [-1, 1]) { const { sw, tilt } = b.oars ?? { sw: 0, tilt: .5 };
        // (the oar points out along sd z, turned by sw about the lock so that its handle goes to +x, its blade down by tilt)
        const dir = V(-cos(tilt) * sin(sw), -sin(tilt), sd * cos(tilt) * cos(sw)), zq = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), dir); L.compose(V(OAR.x, OAR.y, sd * OAR.z), zq, s1); OARS.setMatrixAt(o++, L.premultiply(M)); }
      for (const [x, z] of [[-2.1, -.3], [2.1, .3]]) { p.set(x, 1.2, z).applyMatrix4(M); P.setXYZ(k, p.x, p.y, p.z); L.makeTranslation(x, 1.2, z).premultiply(M); CORE.setMatrixAt(k++, L); }
      i++; }
    // the foam: two lines spreading from the stern of every boat that moves, a curl at its bow, and the drops where the blades go in
    for (const b of [...boats, ...wakes]) { const v = b.v ?? 0, cy = cos(b.yaw), sy = sin(b.yaw), at = (lx, lz) => [b.x + lx * cy + lz * sy, b.z - lx * sy + lz * cy]; if (v < .15) continue; const g = clamp(v / .9), seed = b.i ?? 0;
      for (let j = 0; j < 6; j++) { const u = ((t * .9 + j / 6 + rnd(seed, 5)) % 1), back = 2.2 + u * 3.4 * (.5 + .5 * g); for (const sd of [-1, 1]) { const [x, z] = at(-back, sd * (.45 + .75 * u)); drop(x, b.y - .05, z, .5 * (1 - .7 * u) * g, .02, .16 * (1 - .5 * u), b.yaw + sd * .25); } }
      for (const sd of [-1, 1]) { const [x, z] = at(2.05, sd * .75); drop(x, b.y + .02, z, .7 * g, .05, .1, b.yaw + sd * .5); }
      if (b.rowing !== false && b.oars) { const w = (b.ph / (2 * PI) + .25) % 1, age = (w < 0 ? w + 1 : w) * 1.45; if (age < .5) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const [x, z] = at(OAR.x + (rnd(seed + j, 7) - .5) * .5 - .3 * age, sd * (2.15 + .3 * rnd(seed + j, 8))), y = b.y + (1.3 + 1.1 * rnd(seed + j, 9)) * age - 4.9 * age * age; if (y > b.y - .1) drop(x, y, z, .08, .08, .08); } } }
    for (const a of splashes) { const age = t - a.t; if (age < 0 || age > (a.big ? 1.0 : .55)) continue; const sd = floor(a.t * 1000) % 997, y0 = a.y ?? 2.95, m = a.big ? 20 : 3;
      for (let j = 0; j < m; j++) { const an = 2 * PI * (j / m + .3 * rnd(sd + j, 1)), r = (a.big ? 1.0 + .9 * rnd(sd + j, 2) : .5) * age + (a.big ? .35 : .15), vy = (a.big ? 2.6 : 1.7) + 1.9 * rnd(sd + j, 3), y = y0 + vy * age - 4.9 * age * age; if (y < y0 - .08) continue; const z = a.big ? .1 + .07 * rnd(sd + j, 4) : .085; drop(a.x + cos(an) * r, y, a.z + sin(an) * r, z, z, z); }
      if (a.big) for (let j = 0; j < 8; j++) { const an = 2 * PI * j / 8, r = .5 + 1.5 * age; drop(a.x + cos(an) * r, y0, a.z + sin(an) * r, .42 * (1 - age), .02, .12 * (1 - .6 * age), -an + PI / 2); } }
    HULL.count = i; OARS.count = o; CORE.count = k; FOAM.count = f; pts.setDrawRange(0, k); GLOW.visible = k > 0; HULL.visible = OARS.visible = CORE.visible = i > 0; FOAM.visible = f > 0;
    for (const m of [HULL, OARS, CORE, FOAM]) m.instanceMatrix.needsUpdate = true; if (HULL.instanceColor) HULL.instanceColor.needsUpdate = true; P.needsUpdate = true;
  }
  return { draw, hide, meshes: [HULL, OARS, CORE, GLOW, FOAM] };
}

// ================================================================== clip 21's first wide (III.6): the same river minutes after the rout. The fleet is over: four boats still short of the far shore, five drawn up
// or lying at it, and four empties drifting on the current between the banks, one of them on its side. The place's own coordinates (x east, z south; y the hull's bottom, WATER = the river's surface in the
// frame it is drawn in: 3.0 in the battle group's, 4.0 in the world of sets.js). Vira's own boat (x 88, z 1.3) is the clip's: nothing here comes within nine metres of it.
export function last21(t, WATER = 4.0) {
  const out = [], add = (i, x, z, yaw, o = {}) => out.push({ i, x, z, yaw, y: WATER + .045 * sin(t * .85 + i * 1.9), pitch: .016 * sin(t * 1.05 + i * 2.3), roll: .024 * sin(t * .92 + i * 1.3) + (o.list ?? 0), v: o.v ?? 0, rowing: !!o.v, ph: 2 * PI * ((.6 + .14 * rnd(i, 1)) * t + rnd(i, 2)), oars: null, tint: o.tint ?? .8 + .25 * rnd(i, 3), men: o.men ?? 0, empty: !!o.empty });
  [[98.5, -22, -.10, .34], [101.0, -9.5, .08, .28], [97.5, 15.5, .05, .36], [100.5, 27, -.12, .3]].forEach(([x, z, h, v], k) => add(k, min(106.8, x + v * t * .9), z + h * v * t, Math.atan2(-h, 1), { v: x + v * t * .9 < 106.6 ? v : 0, men: 5 }));
  [[107.1, -31, .2], [107.2, -16.5, -.15], [106.9, 6.5, .1], [107.2, 20.5, -.25], [107.0, 36, .12]].forEach(([x, z, yaw], k) => add(4 + k, x, z, yaw, { men: k % 2 }));
  [[76.5, -19, .9], [83.0, 17.5, 2.2], [91.5, -30, -.5], [79.0, 29, 1.7]].forEach(([x, z, yaw], k) => add(9 + k, x + .25 * sin(t * .21 + k), z + .16 * t, yaw + .05 * sin(t * .3 + k) + .012 * t, { empty: true, tint: .7, list: k === 1 ? .34 : 0 }));
  for (const b of out) b.oars = b.v ? { sw: .5 * sin(b.ph), tilt: .36 + .26 * clamp(.5 + 1.2 * cos(b.ph)) } : { sw: b.empty ? .5 : .06, tilt: b.empty ? .62 : .5 };
  return out;
}
