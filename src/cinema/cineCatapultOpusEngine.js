// A wooden catapult of the game's own blocks, and a siege tower, for a siege from a distance and from a man's height:
//   const row = createEngineRow(scene, [{ id, at: [x, z], yaw }], { M, ground });   // M: claudeStage's block materials
//   row.set(id, { th, rock, haul })   the arm's angle (cineCatapultOpusFlight.armAngle), the frame's rock (frameRock), the winch
//   row.draw()                        once a frame
//   row.pivot(id)                     [x, y, z] of the arm's axle: solveThrow's pivot
//   row.cup(id, th)                   the boulder's middle in the cup for an arm angle
// In the engine's own space the throw goes toward -z, the arm's long end lies behind (+z). All engines share their
// geometry: one instanced mesh a material for the frames, one for the arms, so a battery costs the draw calls of one.
//
// What makes it read as an engine and not as sticks: ground sills on four wheels, two raking A-frames with cross-braces,
// a padded crossbar the arm stops against, the twisted rope skeins on the axle that drive it, a winch with spokes at the
// tail whose rope holds the arm down until it goes, iron bands and plates, and a caged cup with iron claws.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ARM } from './cineCatapultOpusFlight.js';

export const PIVOT_Y = 5.1; // the axle above the ground
const box = (size, at, rot, scale = 1) => {
  const g = new T.BoxGeometry(...size), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { // one texel to a sixteenth of a block, the grain along the beam's length
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); let [w, h] = ax > .5 ? [size[2], size[1]] : ay > .5 ? [size[0], size[2]] : [size[0], size[1]], u = uv.getX(i), v = uv.getY(i);
    if (w > h) { [w, h] = [h, w]; [u, v] = [v, 1 - u]; }
    uv.setXY(i, u * w / scale + (at[0] * .37 % 1), v * h / scale + (at[1] * .53 % 1));
  }
  if (rot) g.rotateX(rot[0]).rotateY(rot[1] ?? 0).rotateZ(rot[2] ?? 0);
  return g.translate(...at);
};
/** A beam from a to b, `w` wide and `t` thick. */
const beam = (a, b, w, t = w) => {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), len = d.length(), g = box([w, len, t], [0, 0, 0]);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); return g.translate(m.x, m.y, m.z);
};
const merge = list => mergeGeometries(list.map(g => g.toNonIndexed()), false);
const wheel = (x, y, z, r = .95, w = .42) => ({ // planks cut to eight sides, a rim of iron plates, a hub: no two faces in one plane
  wood: [0, Math.PI / 4].map((a, i) => box([w - i * .05, r * 1.53, r * 1.53], [0, 0, 0], [a]).translate(x, y, z)),
  iron: [...Array(8)].map((_, i) => { const a = i / 8 * 2 * Math.PI; return box([w * .5, .13, .3], [0, r * .99, 0]).rotateX(a).translate(x, y, z); }).concat([box([w + .16, .34, .34], [x, y, z])]),
});

export function engineParts() {
  const frame = { log: [], plank: [], iron: [], rope: [], hide: [] }, arm = { log: [], iron: [], rope: [], plank: [] }, winch = { log: [], rope: [] };
  const P = PIVOT_Y, { stop } = ARM, W = 1.62;
  for (const s of [-1, 1]) {
    frame.log.push(beam([s * 2.02, 1.02, -4.6], [s * 2.02, 1.02, 6.1], .56, .62));                         // the ground sill
    frame.log.push(beam([s * W, 1.2, -3.1], [s * W, P + 3.15, -.42], .52, .5), beam([s * W, 1.2, 2.9], [s * W, P + .5, .28], .5, .46)); // the raking legs
    frame.plank.push(beam([s * (W + .04), 3.05, -2.1], [s * (W + .04), 3.05, 1.55], .3, .34));               // a tie half way up
    frame.plank.push(beam([s * (W + .34), 1.3, 4.6], [s * (W + .3), 4.4, .9], .24, .3));                     // a long back brace
    frame.rope.push(box([.86, 1.5, 1.5], [s * .96, P, 0], [.5]), box([.8, 1.42, 1.42], [s * .96, P, 0], [1.28]));                         // the skeins: rope wound on the axle
    frame.iron.push(box([.2, 1.06, 1.06], [s * 1.98, P, 0], [.3]), box([.62, .16, .68], [s * W, P + 2.2, -.85]), box([.66, .7, .2], [s * 2.02, 1.02, -4.66]), box([.66, .7, .2], [s * 2.02, 1.02, 6.16]));
    for (const z of [-3.3, 4.5]) { const q = wheel(s * 2.62, .95, z); frame.plank.push(...q.wood); frame.iron.push(...q.iron); }
    frame.log.push(beam([s * .55, 1.42, 5.35], [s * .55, 1.95, 5.1], .3)); // the crutch the arm lies in
    winch.log.push(...[0, 1, 2, 3].map(i => box([.13, 1.7, .13], [0, 0, 0], [i * Math.PI / 4]).translate(s * 1.5, 0, 0)));
  }
  for (const z of [-3.9, -.8, 2.6, 5.2]) frame.log.push(beam([-1.76, 1.0, z], [1.76, 1.0, z], .44, .42));
  frame.log.push(beam([-2.35, P, 0], [2.35, P, 0], .52));                                                    // the axle's bed
  { // the crossbar: where the arm stands when it stops, its forward side against the pad
    const c = Math.cos(stop), s = Math.sin(stop), r = 2.55, off = .33 + .3 + .62, y = P + r * s + off * c, z = r * c - off * s;
    frame.log.push(beam([-2.2, y, z], [2.2, y, z], .72, .72)); frame.hide.push(box([1.5, .78, .34], [0, y, z + .5], [stop - Math.PI / 2]));
    frame.iron.push(box([.18, .84, .84], [-1.1, y, z]), box([.18, .84, .84], [1.1, y, z]));
    for (const q of [-1, 1]) frame.log.push(beam([q * 1.2, y, z], [q * W, 1.9, -3.6], .3, .34));             // struts forward: they take the blow
  }
  winch.log.push(beam([-1.72, 0, 0], [1.72, 0, 0], .4)); winch.rope.push(box([.9, .56, .56], [0, 0, 0], [.4]));
  // the arm, along +z in its own space (its angle is a turn about x): a doubled beam, banded; the cup opens toward +y
  const A = (size, at, rot) => box(size, at, rot), R = ARM.r;
  arm.log.push(A([.62, .62, 9.0], [0, 0, 3.4]), A([.44, .3, 5.2], [0, .4, 1.9]));
  for (const z of [.9, 2.6, 4.3, 5.9]) arm.iron.push(A([.72, .74 + (z < 4.4 ? .3 : 0), .2], [0, z < 4.4 ? .13 : 0, z]));
  arm.rope.push(A([1.0, 1.0, .9], [0, .06, 0]), A([.76, .8, .5], [0, 0, 3.45]));
  arm.plank.push(A([2.72, .26, 2.72], [0, .26, R])); // the cup's floor
  for (const s of [-1, 1]) { arm.log.push(A([.24, .5, 2.72], [s * 1.31, .56, R]), A([.9, .3, .3], [s * .6, -.02, R - .8])); arm.log.push(A([2.38, .5, .24], [0, .56, R + s * 1.27])); }
  for (const x of [-1.42, 1.42]) for (const z of [-1.15, 0, 1.15]) { arm.iron.push(beam([x, .34, R + z], [x * 1.1, 1.3, R + z * 1.12], .18), beam([x * 1.1, 1.26, R + z * 1.12], [x * .98, 1.72, R + z * 1.02], .13)); }
  for (const x of [-.4, .4]) arm.iron.push(beam([x, .4, R + 1.42], [x, 1.45, R + 1.6], .18));
  return { frame, arm, winch };
}

const MATS = M => ({ log: M.darkLog ?? M.log, plank: M.dark, iron: M.iron, rope: M.rope, hide: M.hide });

export function createEngineRow(scene, engines, { M, ground = 0, shadow = true } = {}) {
  const parts = engineParts(), mats = MATS(M), meshes = [], n = engines.length;
  for (const [set, P] of Object.entries(parts)) for (const [k, list] of Object.entries(P)) if (list.length) {
    const im = new T.InstancedMesh(merge(list), mats[k], n); im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.name = `catapult ${set} ${k}`; scene.add(im); meshes.push([set, im]);
  }
  const st = new Map(engines.map((e, i) => [e.id, { i, at: e.at, yaw: e.yaw ?? 0, th: ARM.rest, rock: 0, haul: 0 }])), I = new T.Matrix4(), A = new T.Matrix4(), q = new T.Quaternion(), X = new T.Vector3(1, 0, 0), one = new T.Vector3(1, 1, 1), p = new T.Vector3(), E = new T.Euler();
  const ropes = new T.InstancedMesh(box([.1, 1, .1], [0, .5, 0]), mats.rope, n); ropes.frustumCulled = false; ropes.castShadow = shadow; ropes.name = 'catapult hauling ropes'; scene.add(ropes);
  const row = {
    meshes, state: st,
    pivot: id => { const s = st.get(id); return [s.at[0], ground + PIVOT_Y, s.at[1]]; },
    set(id, o) { Object.assign(st.get(id), o); },
    local(id, v) { const s = st.get(id), c = Math.cos(s.yaw), k = Math.sin(s.yaw); return [s.at[0] + v[0] * c + v[2] * k, ground + v[1], s.at[1] - v[0] * k + v[2] * c]; },
    /** the arm's matrix, for a boulder that rides in the cup */
    armMatrix(id, out = new T.Matrix4()) { const s = st.get(id); I.compose(p.set(s.at[0], ground, s.at[1]), q.setFromEuler(E.set(-.022 * s.rock, s.yaw, 0, 'YXZ')), one); return out.copy(I).multiply(A.makeTranslation(0, PIVOT_Y, 0)).multiply(A.makeRotationX(-s.th)); },
    draw() {
      for (const s of st.values()) {
        I.compose(p.set(s.at[0], ground, s.at[1]), q.setFromEuler(E.set(-.022 * s.rock, s.yaw, 0, 'YXZ')), one);
        const M1 = I.clone().multiply(A.makeTranslation(0, PIVOT_Y, 0)).multiply(new T.Matrix4().makeRotationX(-s.th)), M2 = I.clone().multiply(A.makeTranslation(0, 1.72, 4.05)).multiply(new T.Matrix4().makeRotationX(s.haul));
        for (const [set, im] of meshes) im.setMatrixAt(s.i, set === 'arm' ? M1 : set === 'winch' ? M2 : I);
        // the rope from the winch to the arm: taut while the arm is down, whipped slack on the ground once it has gone
        const down = s.th < ARM.rest + .02, a = new T.Vector3(0, 1.95, 4.05), b = down ? new T.Vector3(0, PIVOT_Y + 5.0 * Math.sin(s.th) - .3, 5.0 * Math.cos(s.th)) : new T.Vector3(.5, .98, 5.9), d = b.clone().sub(a), l = d.length();
        ropes.setMatrixAt(s.i, I.clone().multiply(new T.Matrix4().compose(a, q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l)), new T.Vector3(1, l, 1))));
      }
      for (const [, im] of meshes) im.instanceMatrix.needsUpdate = true; ropes.instanceMatrix.needsUpdate = true;
    },
    show(on) { for (const [, im] of meshes) im.visible = on; ropes.visible = on; },
  };
  return row;
}

/** Siege towers: four storeys of dark planks on wheels, hides hung on the front, a raised bridge, a ladder behind. [{ at: [x, z], yaw, tall }] */
export function createSiegeTowers(scene, list, { M, ground = 0 } = {}) {
  const P = { log: [], plank: [], iron: [], hide: [] }, H = 17, w = 3.1;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.log.push(beam([sx * w, .9, sz * w], [sx * (w - .7), H, sz * (w - .7)], .6));
  for (let s = 0; s < 4; s++) { const y = 1.4 + s * 4, k = w - .16 * s - .1; P.plank.push(box([2 * k, .4, 2 * k], [0, y, 0])); for (const sz of [-1, 1]) P.plank.push(box([2 * k - .5, 2.3, .26], [0, y + 1.5, sz * (k - .1)])); for (const sx of [-1, 1]) P.plank.push(box([.26, 2.1, 2 * k - .5], [sx * (k - .1), y + 1.4, 0])); P.log.push(box([2 * k + .5, .34, .34], [0, y + 2.9, -k - .05]), box([.34, .34, 2 * k + .5], [k + .05, y + 2.7, 0]), box([.34, .34, 2 * k + .5], [-k - .05, y + 2.7, 0])); }
  P.hide.push(box([3.6, 3.0, .2], [.3, 5.2, -w - .32], [.05]), box([2.6, 3.4, .2], [-.6, 10.2, -w - .1], [.05]), box([.2, 3.2, 3.0], [w + .2, 7.4, .3])); P.plank.push(box([3.8, 5.2, .34], [0, H + .3, -w + .25], [-.18])); P.iron.push(box([4.0, .3, .5], [0, H + 2.8, -w - .2], [-.18]));
  for (const x of [-1.5, -.5, .5, 1.5]) P.log.push(beam([x, H + 2.6, -w - .15], [x, H + 3.6, -w - .4], .22)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const q = wheel(sx * (w + .3), 1.0, sz * 2.0, 1.0, .5); P.plank.push(...q.wood); P.iron.push(...q.iron); }
  const mats = MATS(M), out = [], m = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  for (const [k, l] of Object.entries(P)) { const im = new T.InstancedMesh(merge(l), mats[k], list.length); list.forEach((e, i) => im.setMatrixAt(i, m.compose(new T.Vector3(e.at[0], ground, e.at[1]), q.setFromAxisAngle(Y, e.yaw ?? 0), new T.Vector3(1, e.tall ?? 1, 1)))); im.castShadow = im.receiveShadow = true; im.name = `siege tower ${k}`; im.frustumCulled = false; scene.add(im); out.push(im); }
  return out;
}

/** Boulders as a spheroid of small stone blocks: one instanced mesh; draw([{ p, q | axis+turn, s }]). `r` is the radius at s = 1. */
export function createBoulders(scene, n, { M, r = .92, seed = 3 } = {}) {
  const c = .36, lists = [[], []], h = (a, b, d) => { let k = Math.imul(a * 73856093 ^ b * 19349663 ^ d * 83492791 ^ seed, 2654435761); k ^= k >>> 15; return (k >>> 0) / 4294967296; };
  const keep = (x, y, z) => Math.hypot(x * 1.02, y * 1.1, z) * c < r * (1.0 + .1 * (h(x, y, z) - .5));
  const N = Math.ceil(r / c) + 1; for (let x = -N; x <= N; x++) for (let y = -N; y <= N; y++) for (let z = -N; z <= N; z++) { if (!keep(x, y, z)) continue; if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, d]) => keep(x + a, y + b, z + d))) continue; lists[h(z, x, y) < .3 ? 1 : 0].push(box([c, c, c], [x * c, y * c, z * c])); }
  const ims = lists.map((l, i) => { const im = new T.InstancedMesh(merge(l), i ? M.cobble : M.rock, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.name = 'boulders'; scene.add(im); return im; });
  const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), a = new T.Vector3();
  return { ims, r, draw(list) { list.forEach((b, i) => { m.compose(p.set(...b.p), b.q ?? q.setFromAxisAngle(a.set(...b.axis).normalize(), b.turn), s.setScalar(b.s ?? 1)); for (const im of ims) im.setMatrixAt(i, m); }); for (const im of ims) { im.count = list.length; im.instanceMatrix.needsUpdate = true; } } };
}
/** One rope between two points that move (a trigger line in a man's hands): rope.set(a, b) or rope.hide(). */
export function createRope(scene, { M, w = .07 } = {}) {
  const m = new T.Mesh(box([w, 1, w], [0, .5, 0]), M.rope), d = new T.Vector3(), Y = new T.Vector3(0, 1, 0); m.castShadow = true; m.visible = false; m.name = 'trigger rope'; scene.add(m);
  return { mesh: m, set(a, b) { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); m.position.set(...a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, d.divideScalar(l || 1)); m.visible = true; }, hide() { m.visible = false; } };
}
