// Is every body in one piece? (film/guides/CHARACTER.md, "Bodies in one piece")
//
// A figure is built from boxes (a torso, a head, legs, arms, a hat, a held sword). If one is placed wrong (a head set
// half a metre above the torso, an arm left behind when the body moves, a crowd's instanced heads drawn at the wrong
// height) the picture shows a floating part, and nothing else in the film checks catches it: the body still walks,
// steps and keeps out of walls. bodyGaps() takes the parts' boxes in world space and reports the ones that touch no
// other part (with a tolerance), and the gap to the nearest one.
import * as T from 'three';

const tmp = new T.Box3(), M = new T.Matrix4(), W = new T.Matrix4();

/** The gap between two boxes (0 if they touch or overlap). */
export function boxGap(a, b) {
  const dx = Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x), dy = Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y), dz = Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z);
  return Math.hypot(dx, dy, dz);
}

/**
 * parts: [{ name, box }] of one body. Returns the parts that are cut off from the largest connected group of parts
 * (touching within `tol` metres), each with its gap to that group: [{ part, gap }]. An empty list: one piece.
 */
export function bodyGaps(parts, { tol = .04 } = {}) {
  const n = parts.length; if (n < 2) return [];
  const root = [...Array(n).keys()], find = i => root[i] === i ? i : (root[i] = find(root[i]));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (boxGap(parts[i].box, parts[j].box) <= tol) root[find(i)] = find(j);
  const size = new Map(); for (let i = 0; i < n; i++) size.set(find(i), (size.get(find(i)) ?? 0) + 1);
  const main = [...size].sort((a, b) => b[1] - a[1])[0][0];
  const out = [];
  for (let i = 0; i < n; i++) if (find(i) !== main) {
    let gap = Infinity; for (let j = 0; j < n; j++) if (find(j) === main) gap = Math.min(gap, boxGap(parts[i].box, parts[j].box));
    out.push({ part: parts[i].name, gap });
  }
  return out;
}

const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };

/** The opaque mesh parts of an actor (an Object3D), as world boxes. Glows, auras, particles and see-through parts are
 *  effects, not body, and so are bits smaller than minPart (motes, sparks). Skinned meshes are measured as posed. */
export function actorParts(a, { minPart = .12 } = {}) {
  const parts = []; a.updateWorldMatrix(true, true);
  a.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isPoints || !shown(o)) return;
    const m = o.material; if (!m || m.transparent || m.blending === T.AdditiveBlending || m.visible === false) return;
    // a skinned mesh's stored box is its rest pose: measure it as the bones pose it now
    let b;
    if (o.isSkinnedMesh) { o.skeleton?.update(); o.computeBoundingBox(); b = o.boundingBox.clone().applyMatrix4(o.matrixWorld); }
    else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); }
    // motes, sparks and other bits smaller than a finger float by design: they are effects, not body
    const sz = b.getSize(new T.Vector3()); if (b.isEmpty() || Math.max(sz.x, sz.y, sz.z) < minPart) return;
    parts.push({ name: o.name || o.parent?.name || 'part', box: b });
  });
  return parts;
}

/** The parts of instance i of a crowd drawn with instanced meshes (one mesh per kind of part), as world boxes; parts
 *  drawn at zero scale (hidden) are left out. */
export function crowdParts(meshes, i) {
  const parts = [];
  for (const [name, m] of Object.entries(meshes)) {
    if (!m || i >= m.count || !shown(m)) continue;
    m.getMatrixAt(i, M); if (Math.abs(M.determinant()) < 1e-9) continue;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    m.updateWorldMatrix(true, false); W.multiplyMatrices(m.matrixWorld, M);
    parts.push({ name, box: tmp.copy(m.geometry.boundingBox).applyMatrix4(W).clone() });
  }
  return parts;
}

// ------------------------------------------------------------------ held things stay out of the body
// (film/guides/CHARACTER.md, "Holding things") A prop in a hand (a staff, a spear, a sword, a torch) is fixed to the
// grip, so when the arm swings in a gesture or a stride, a long prop swings with it and can pass through the holder's
// own torso, head or legs (episode 1: George's staff through his chest at 5:16). heldClashes() samples each held
// prop's boxes and reports the points inside the holder's body: the torso (pelvis and chest), the head, the legs and
// the other arm. The holding arm is left out: a staff lies along its own forearm.

const _inv = new T.Matrix4(), _pt = new T.Vector3(), _lp = new T.Vector3();
const bodyVolumes = fig => {
  const sp = fig.spec, To = sp.torso, L = sp.leg, A = sp.arm, w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35);
  const vols = [
    { name: 'torso', o: fig.torso, min: [-w, 0, -d], max: [w, waist, d] },
    { name: 'chest', o: fig.chest, min: [-w, 0, -d], max: [w, To.size[1] - waist, d] },
  ];
  if (fig.skull) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); vols.push({ name: 'head', o: fig.skull, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }); }
  const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5);
  for (const k of ['L', 'R']) {
    vols.push({ name: 'leg' + k, o: fig['leg' + k], min: [-lw, -up, -ld], max: [lw, 0, ld] });
    vols.push({ name: 'shin' + k, o: fig['shin' + k], min: [-lw, -(L.size[1] - up), -ld], max: [lw, 0, ld] });
  }
  const aw = A.size[0] / 2, ad = A.size[2] / 2, aup = A.size[1] * (A.joint ?? .5);
  for (const k of ['L', 'R']) {
    vols.push({ name: 'arm' + k, arm: k, o: fig['arm' + k], min: [-aw, -aup, -ad], max: [aw, 0, ad] });
    vols.push({ name: 'fore' + k, arm: k, o: fig['fore' + k], min: [-aw, -(A.size[1] - aup), -ad], max: [aw, 0, ad] });
  }
  return vols;
};

/** Points to test on a prop's mesh, in its own space, cached on the geometry. A plain box (few vertices) is sampled as
 *  a grid through its volume (3 x 9 x 3, 9 along its length), since its corners alone miss a staff whose middle is
 *  inside a chest; any other mesh (a pixel-sprite blade, a merged model) by its own vertices (up to 240 of them), since
 *  its bounding box can be mostly empty air. */
export function propSamples(geometry) {
  if (geometry.userData.heldSamples) return geometry.userData.heldSamples;
  const pos = geometry.attributes.position, pts = [];
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, sz = [max.x - min.x, max.y - min.y, max.z - min.z];
  if (pos.count <= 80) {
    const long = sz.indexOf(Math.max(...sz)), n = [3, 3, 3]; n[long] = 9;
    for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++)
      pts.push(new T.Vector3(min.x + sz[0] * i / (n[0] - 1), min.y + sz[1] * j / (n[1] - 1), min.z + sz[2] * k / (n[2] - 1)));
  } else {
    const step = Math.max(1, Math.floor(pos.count / 240));
    for (let i = 0; i < pos.count; i += step) pts.push(new T.Vector3().fromBufferAttribute(pos, i));
  }
  return (geometry.userData.heldSamples = pts);
}

/** The rig's every-frame guard needs far fewer points: a box's 8 corners and 5 points along its length on its centre
 *  line and each long edge, or 24 of a sprite's vertices. */
function guardSamples(geometry) {
  if (geometry.userData.guardSamples) return geometry.userData.guardSamples;
  const pos = geometry.attributes.position, pts = [];
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, sz = [max.x - min.x, max.y - min.y, max.z - min.z];
  if (pos.count <= 80) {
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) pts.push(new T.Vector3(x, y, z));
    // along the length: the centre line and the four long edges
    const long = sz.indexOf(Math.max(...sz)), [a, b] = [0, 1, 2].filter(k => k !== long);
    for (let i = 1; i <= 5; i++) for (const [ea, eb] of [[.5, .5], [0, 0], [0, 1], [1, 0], [1, 1]]) {
      const q = new T.Vector3(); q.setComponent(long, min.getComponent(long) + sz[long] * i / 6);
      q.setComponent(a, min.getComponent(a) + sz[a] * ea); q.setComponent(b, min.getComponent(b) + sz[b] * eb); pts.push(q);
    }
  } else {
    const step = Math.max(1, Math.floor(pos.count / 24));
    for (let i = 0; i < pos.count; i += step) pts.push(new T.Vector3().fromBufferAttribute(pos, i));
  }
  return (geometry.userData.guardSamples = pts);
}

/** The things held in a figure's hands: [{ name, hand: 'L'|'R', obj }]. */
export function heldProps(fig) {
  const out = [];
  for (const k of ['L', 'R']) {
    const hand = fig['hand' + k]; if (!hand) continue;
    for (const obj of hand.children) {
      if (!shown(obj)) continue;
      const name = Object.entries(fig.props ?? {}).find(([, v]) => v === obj)?.[0] ?? obj.name ?? 'prop';
      out.push({ name, hand: k, obj });
    }
  }
  return out;
}

/**
 * Does anything a figure holds pass through its own body? Each held prop's opaque boxes are sampled (a 3 x 9 x 3
 * grid of points per box, along its length) and every point is tested against the body's boxes in their own frames,
 * shrunk by `margin` metres (so touching the chest is fine, going into it is not). Returns
 * [{ prop, hand, part, depth }]: depth is how far the deepest point is inside the part, in metres.
 */
export function heldClashes(fig, { margin = .03 } = {}) {
  if (!fig?.spec?.torso || !fig.handL) return [];
  fig.updateWorldMatrix(true, true);
  const vols = bodyVolumes(fig), out = [];
  const S = fig.scale.x || 1;
  for (const v of vols) v.inv = _inv.copy(v.o.matrixWorld).invert().clone();
  for (const h of heldProps(fig)) {
    const worst = new Map();
    h.obj.traverse(m => {
      if (!m.isMesh || !shown(m)) return;
      const mat = m.material; if (!mat || mat.transparent || mat.blending === T.AdditiveBlending) return;
      for (const q of propSamples(m.geometry)) {
        _pt.copy(q).applyMatrix4(m.matrixWorld);
        for (const v of vols) {
          if (v.arm === h.hand) continue;
          _lp.copy(_pt).applyMatrix4(v.inv);
          const mg = margin / S; // the volumes are in the figure's own (unscaled) units
          const inside = Math.min(_lp.x - v.min[0], v.max[0] - _lp.x, _lp.y - v.min[1], v.max[1] - _lp.y, _lp.z - v.min[2], v.max[2] - _lp.z) - mg;
          if (inside > 0) worst.set(v.name, Math.max(worst.get(v.name) ?? 0, (inside + mg) * S));
        }
      }
    });
    for (const [part, depth] of worst) out.push({ prop: h.name, hand: h.hand, part, depth: +depth.toFixed(2) });
  }
  return out;
}

/**
 * A cheap test for the rig itself (ironFigure.js keeps held things clear every frame): how deep the deepest point of
 * one held prop (an Object3D in hand `side` 'L'|'R') goes into its holder's head, torso, legs or other arm, from the
 * guard's few samples (guardSamples) of the prop's meshes longer than 15 cm. vols: from holderVolumes(fig), made once per
 * pose (it reads the bodies' world matrices).
 */
export function holderVolumes(fig) {
  if (!fig?.spec?.torso) return null;
  const vols = bodyVolumes(fig);
  for (const v of vols) v.inv = new T.Matrix4().copy(v.o.matrixWorld).invert();
  return vols;
}
export function propDepth(vols, prop, side, { margin = .03, scale = 1 } = {}) {
  let worst = 0;
  prop.updateWorldMatrix(true, true);
  prop.traverse(m => {
    if (!m.isMesh || m.visible === false) return;
    const mat = m.material; if (!mat || mat.transparent || mat.blending === T.AdditiveBlending) return;
    const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = g.boundingBox; if (Math.max(max.x - min.x, max.y - min.y, max.z - min.z) < .15) return;
    for (const q of guardSamples(g)) {
      _pt.copy(q).applyMatrix4(m.matrixWorld);
      for (const v of vols) {
        if (v.arm === side) continue;
        _lp.copy(_pt).applyMatrix4(v.inv);
        const inside = Math.min(_lp.x - v.min[0], v.max[0] - _lp.x, _lp.y - v.min[1], v.max[1] - _lp.y, _lp.z - v.min[2], v.max[2] - _lp.z) * scale - margin;
        if (inside > worst) worst = inside;
      }
    }
  });
  return worst;
}
