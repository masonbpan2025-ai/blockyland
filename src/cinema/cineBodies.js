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

/**
 * How far to turn a held thing about its own origin (the fist) so that it leaves its holder's body: a rotation in the
 * world's directions (a new THREE.Quaternion, to go before the thing's own), or null when it is clear. Pose the figure
 * first; the arguments are propDepth's. ironFigure.js keepHeldClear turns every held thing by it on every frame.
 *
 * It is a smooth function of the pose (the user on Broken Blocks episode 3, clip 23, 2026-12-21: "this soldier's sword
 * flickers and changed positions quickly"; B-30: the guard before this one tried eight fixed turns of 17 degrees and up
 * and took the first that cleared, so a blade that lay 5 cm in a head was thrown from one turn to another and back as he
 * breathed). So it has no list of turns to choose from, no threshold and no memory:
 *   - a point `margin` deep or less asks for nothing, and what a deeper one asks for grows from nothing;
 *   - each part of the body the thing is in asks for the turn that takes the thing's points out through one of its six
 *     faces. The six are weighed, never picked: the smaller the turn the heavier, and heavier toward the side the fist
 *     is on. Where two opposite ways are as good as each other the turn is small, and the thing stays in;
 *   - a point that has only just gone in asks for no more than `ramp` times its depth, however far the way out is;
 *   - the parts' turns are averaged by their size; four rounds, each from where the last one left the thing; and a
 *     turn that would not bring the thing out (caught between two parts) is not made.
 * A thing a pose drives right through the middle of the body therefore crosses in a few steep frames, or stays in it:
 * no smooth turn can take it round. That pose is wrong; mend the pose.
 */
export const CLEAR = Object.freeze({
  margin: .01, soft: .02, // m: left in the body, and the depth over which the turn sets in
  ramp: 3,                // the most a point asks for, as a multiple of its depth
  lever: .1, eps: .05,    // m: a point nearer the fist than this can hardly be moved by a turn, and asks for less
  sharp: 3, bias: 1,      // how much heavier the smaller turn, and the fist's side, weigh
  ridge: .5,              // how far the ways must agree (0 opposite, 1 one way) for the whole turn
  rounds: 4, decay: .2,   // and how much of the way out a later round may still change
  cap: .8,                // rad: no turn is larger
  help: .3,               // the share of its depth a turn must take away to be made in full
});
const MAX_PTS = 512, P0 = new Float64Array(3 * MAX_PTS), P1 = new Float64Array(3 * MAX_PTS), N6 = new Float64Array(18), D6 = new Float64Array(6);
const COST = new Float64Array(6), TURN = new Float64Array(6), AXES = new Float64Array(18), SUMS = new Float64Array(6), WAYS = new Float64Array(6);
const _rot = new T.Quaternion(), _axis = new T.Vector3();
const needOf = d => { const x = d - CLEAR.margin + CLEAR.soft / 2; return x <= 0 ? 0 : x >= CLEAR.soft ? d - CLEAR.margin : x * x / (2 * CLEAR.soft); };
export function clearTurn(vols, prop, side, { scale = 1 } = {}) {
  const o = CLEAR; let n = 0, far = 0;
  prop.updateWorldMatrix(true, true); const at = prop.matrixWorld.elements, ox = at[12], oy = at[13], oz = at[14];
  prop.traverse(m => {
    if (!m.isMesh || m.visible === false) return;
    const mat = m.material; if (!mat || mat.transparent || mat.blending === T.AdditiveBlending) return;
    const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = g.boundingBox; if (Math.max(max.x - min.x, max.y - min.y, max.z - min.z) < .15) return;
    for (const q of guardSamples(g)) {
      if (n >= MAX_PTS) return;
      _pt.copy(q).applyMatrix4(m.matrixWorld); const x = P0[3 * n] = _pt.x - ox, y = P0[3 * n + 1] = _pt.y - oy, z = P0[3 * n + 2] = _pt.z - oz;
      far = Math.max(far, x * x + y * y + z * z); n++;
    }
  });
  // the parts of the body within the thing's reach of the fist
  const near = [];
  for (const v of vols) {
    if (v.arm === side) continue;
    const M = v.inv.elements; let d2 = 0;
    for (let j = 0; j < 3; j++) { const x = M[j] * ox + M[4 + j] * oy + M[8 + j] * oz + M[12 + j]; d2 += (Math.max(v.min[j] - x, 0, x - v.max[j]) * scale) ** 2; }
    if (d2 < far) near.push({ v, sum: 0, ways: null, w: null });
  }
  if (!near.length) return null;
  const R = new T.Quaternion(), start = o.margin - o.soft / 2; let turned = false; P1.set(P0.subarray(0, 3 * n));
  let first = 0, last = 0; // (how deep the thing lies as it came, and as the rounds leave it)
  for (let round = 0; round <= o.rounds; round++) {
    let rx = 0, ry = 0, rz = 0, rw = 0; last = 0;
    for (const h of near) {
      const { v } = h, M = v.inv.elements, E = v.o.matrixWorld.elements, lo = v.min, hi = v.max; let any = false;
      for (let i = 0; i < 3 * n; i += 3) {
        const lx = P1[i], ly = P1[i + 1], lz = P1[i + 2], x = lx + ox, y = ly + oy, z = lz + oz;
        const a = M[0] * x + M[4] * y + M[8] * z + M[12]; if (a <= lo[0] || a >= hi[0]) continue;
        const b = M[1] * x + M[5] * y + M[9] * z + M[13]; if (b <= lo[1] || b >= hi[1]) continue;
        const c = M[2] * x + M[6] * y + M[10] * z + M[14]; if (c <= lo[2] || c >= hi[2]) continue;
        D6[0] = (a - lo[0]) * scale; D6[1] = (hi[0] - a) * scale; D6[2] = (b - lo[1]) * scale; D6[3] = (hi[1] - b) * scale; D6[4] = (c - lo[2]) * scale; D6[5] = (hi[2] - c) * scale;
        const inside = Math.min(D6[0], D6[1], D6[2], D6[3], D6[4], D6[5]); if (inside > last) last = inside; if (inside <= start || round === o.rounds) continue;
        if (!any) { // the six faces' ways out, in the world
          any = true; COST.fill(0); TURN.fill(0); AXES.fill(0); SUMS.fill(0);
          for (let j = 0; j < 3; j++) { const l = Math.hypot(E[4 * j], E[4 * j + 1], E[4 * j + 2]) || 1; for (let k = 0; k < 3; k++) N6[6 * j + 3 + k] = -(N6[6 * j + k] = -E[4 * j + k] / l); }
        }
        const most = o.ramp * needOf(inside);
        for (let k = 0; k < 6; k++) {
          const need = needOf(D6[k]); if (need <= 0) continue;
          const nx = N6[3 * k], ny = N6[3 * k + 1], nz = N6[3 * k + 2], cx = ly * nz - lz * ny, cy = lz * nx - lx * nz, cz = lx * ny - ly * nx, arm2 = cx * cx + cy * cy + cz * cz, arm = Math.sqrt(arm2);
          const ask = need * most / Math.sqrt(most * most + need * need), cost = ask / Math.sqrt(arm2 + o.eps * o.eps), turn = ask * arm / (arm2 + o.lever * o.lever);
          if (cost > COST[k]) COST[k] = cost; if (turn > TURN[k]) TURN[k] = turn;
          const w = turn * turn / Math.sqrt(arm2 + 1e-8); SUMS[k] += w * arm; AXES[3 * k] += w * cx; AXES[3 * k + 1] += w * cy; AXES[3 * k + 2] += w * cz;
        }
      }
      if (!any) continue;
      // which way: settled by the first round that finds the thing deep, and only touched up by the later ones
      const fx = ox - (E[0] * (lo[0] + hi[0]) + E[4] * (lo[1] + hi[1]) + E[8] * (lo[2] + hi[2])) / 2 - E[12], fy = oy - (E[1] * (lo[0] + hi[0]) + E[5] * (lo[1] + hi[1]) + E[9] * (lo[2] + hi[2])) / 2 - E[13], fz = oz - (E[2] * (lo[0] + hi[0]) + E[6] * (lo[1] + hi[1]) + E[10] * (lo[2] + hi[2])) / 2 - E[14], fl = Math.hypot(fx, fy, fz) || 1;
      let least = Infinity, sum = 0;
      for (let k = 0; k < 6; k++) { WAYS[k] = COST[k] * Math.exp(-o.bias * (N6[3 * k] * fx + N6[3 * k + 1] * fy + N6[3 * k + 2] * fz) / fl); if (WAYS[k] < least) least = WAYS[k]; }
      if (least < 1e-12) continue;
      for (let k = 0; k < 6; k++) sum += WAYS[k] = (least / WAYS[k]) ** o.sharp;
      const lw = least * o.decay ** round; h.sum += lw; h.ways ??= new Float64Array(6); for (let k = 0; k < 6; k++) h.ways[k] += lw * WAYS[k] / sum;
      let ax = 0, ay = 0, az = 0, turn = 0;
      for (let k = 0; k < 6; k++) { if (SUMS[k] < 1e-16) continue; const w = h.ways[k] / h.sum, g = w / SUMS[k]; turn += w * TURN[k]; ax += g * AXES[3 * k]; ay += g * AXES[3 * k + 1]; az += g * AXES[3 * k + 2]; }
      const agree = Math.hypot(ax, ay, az); if (agree < 1e-9) continue;
      const u = Math.min(1, agree / o.ridge), r = u * u * (3 - 2 * u) * turn, g = r * r / agree; rx += g * ax; ry += g * ay; rz += g * az; rw += r;
    }
    if (!round) first = last;
    if (rw < 1e-9) break;
    rx /= rw; ry /= rw; rz /= rw; const a = Math.hypot(rx, ry, rz); if (a < 1e-6) break;
    R.premultiply(_rot.setFromAxisAngle(_axis.set(rx / a, ry / a, rz / a), a)); turned = true;
    for (let i = 0; i < 3 * n; i += 3) { _pt.set(P0[i], P0[i + 1], P0[i + 2]).applyQuaternion(R); P1[i] = _pt.x; P1[i + 1] = _pt.y; P1[i + 2] = _pt.z; }
  }
  if (!turned) return null;
  if (R.w < 0) R.set(-R.x, -R.y, -R.z, -R.w);
  const s = Math.hypot(R.x, R.y, R.z), full = 2 * Math.atan2(s, R.w), easy = .6 * o.cap; if (s < 1e-9) return null;
  // no larger than the cap, and none at all where it does not help (caught between two parts of the body)
  const help = Math.min(1, Math.max(0, first - last) / (o.help * first)), a = (full > easy ? easy + (o.cap - easy) * Math.tanh((full - easy) / (o.cap - easy)) : full) * help * help * (3 - 2 * help);
  return a < 1e-6 ? null : R.setFromAxisAngle(_axis.set(R.x / s, R.y / s, R.z / s), a);
}

/**
 * The same for a blade that dips into the ground (a kneeling or falling man's): the turn, in the world's directions, that
 * lifts it out about the fist, or null when it is clear. solidAt(x, y, z): is that point in a solid block. How deep a point
 * lies is its distance to the nearest open column, so a terrace's step makes no jump; the blade rises in its own upright
 * plane, and one hanging straight down swings out, away from the man. No list of turns, no threshold, no memory.
 */
const GROUND = Object.freeze({ from: .25, step: .05, deep: 1.5, out: .15, cap: 1.2, rounds: 3 });
const _up = new T.Vector3(0, 1, 0), _dir = new T.Vector3(), _way = new T.Vector3();
/** How deep a point lies in the blocks, in metres: up, or aside to a lower column (0 in the open). */
export function groundDepth(x, y, z, solidAt) {
  if (!solidAt(x, y, z)) return 0;
  const cx = Math.floor(x), cz = Math.floor(z), cy = Math.floor(y); let d = GROUND.deep;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const dx = i < 0 ? x - cx : i > 0 ? cx + 1 - x : 0, dz = j < 0 ? z - cz : j > 0 ? cz + 1 - z : 0;
    for (let k = 0; k <= 2; k++) if (!solidAt(cx + i + .5, cy + k + .5, cz + j + .5)) { d = Math.min(d, Math.hypot(dx, dz, k ? cy + k - y : 0)); break; }
  }
  return d;
}
export function clearGround(fig, prop, len, solidAt) {
  const o = GROUND; prop.updateWorldMatrix(true, false); const M = prop.matrixWorld.elements, ox = M[12], oy = M[13], oz = M[14];
  const b = _dir.set(M[4], M[5], M[6]), long = b.length() * len; if (long < .15) return null; b.normalize();
  const F = fig.matrixWorld.elements; let wx = ox - F[12], wz = oz - F[14]; const wl = Math.hypot(wx, wz) || 1; wx *= o.out / wl; wz *= o.out / wl;
  const R = new T.Quaternion(); let turned = false;
  for (let round = 0; round < o.rounds; round++) {
    let ask = 0;
    for (let k = o.from; k <= 1.0001; k += o.step) {
      const r = k * long, y = b.y * r, need = needOf(groundDepth(ox + b.x * r, oy + y, oz + b.z * r, solidAt)); if (need <= 0) continue;
      ask = Math.max(ask, Math.asin(Math.min(1, (y + need) / r)) - Math.asin(Math.max(-1, Math.min(1, y / r))));
    }
    if (ask < 1e-6) break;
    _way.set(b.x + wx, 0, b.z + wz); const h = _way.length(), u = Math.min(1, h / .1); if (h < 1e-6) break;
    _axis.crossVectors(_way, _up).normalize(); _rot.setFromAxisAngle(_axis, ask * u * u * (3 - 2 * u)); R.premultiply(_rot); b.applyQuaternion(_rot); turned = true;
  }
  if (!turned) return null;
  if (R.w < 0) R.set(-R.x, -R.y, -R.z, -R.w);
  const s = Math.hypot(R.x, R.y, R.z), full = 2 * Math.atan2(s, R.w), easy = .8 * o.cap; if (s < 1e-9) return null;
  return R.setFromAxisAngle(_axis.set(R.x / s, R.y / s, R.z / s), full > easy ? easy + (o.cap - easy) * Math.tanh((full - easy) / (o.cap - easy)) : full);
}
const turnHeld = (prop, turn) => {
  if (!turn) return false;
  const h = prop.parent.getWorldQuaternion(new T.Quaternion()).normalize();
  prop.quaternion.premultiply(h).premultiply(turn).premultiply(h.invert()).normalize(); prop.updateMatrixWorld(true); return true;
};
const BLADES = new WeakMap(); // (a blade this has turned: the rotation it had, and the one it was left on)
/**
 * After a film has posed its figures: a held blade out of its holder's own body, then out of the ground (a sword kit keeps a
 * blade where it is told, so ironFigure's own guard has left it). Called every frame it gives the same turn for the same
 * pose: a frame that did not pose the man again starts from the pose, not from the last turn. len: the blade's length.
 */
export function keepBladeClear(fig, prop, len, solidAt) {
  const g = BLADES.get(prop); if (g) { if (prop.quaternion.equals(g.left)) prop.quaternion.copy(g.pose); BLADES.delete(prop); }
  fig.updateWorldMatrix(true, true); const pose = prop.quaternion.clone(), vols = holderVolumes(fig);
  const body = !!vols && turnHeld(prop, clearTurn(vols, prop, prop.parent === fig.handL ? 'L' : 'R', { scale: fig.scale.x || 1 })), ground = turnHeld(prop, clearGround(fig, prop, len, solidAt));
  if (body || ground) BLADES.set(prop, { pose, left: prop.quaternion.clone() });
}

// ------------------------------------------------------------------ the head turns above what the shoulders wear
// (film/README.md, general guideline 8; the user, 2026-11-27, on a northern lord's fur collar: "You should never have a
// scarf like this because when people turn the head the scarf looks like something stuck in the neck and penetrate
// through the head"). A block figure has no neck: its head is a box on a pivot at the top of the chest. Anything fixed
// to the chest that rises past the shoulder line, or stands inside the circle the head's corners sweep, is cut by the
// head as soon as it turns or nods. A collar, a scarf or a fur is a mantle whose top is under the shoulder line; what
// rises beside the head (a quiver's arrows) stands outside the head's turning circle; a hood or a helmet is fixed to
// the head and turns with it.

/** The turns and nods a face gives its head (cineFaceAct.js: -0.2 to +0.14): yaw ±60 degrees, pitch -0.2 (a nod) to
 *  +0.15 (a look up). A deeper nod (a blow's recoil, -0.45) takes the chin into whatever the chest wears, as it takes
 *  it into the torso: that reads as a chin in the fur; a head turning through a collar is the fault. */
export const HEAD_RANGE = { yaw: 1.05, pitch: [-.2, .15] };

const under = (o, root) => { for (let x = o; x; x = x.parent) if (x === root) return true; return false; };
/** Points on a box's surface (a grid of n x n on each face), in its mesh's local space. */
function boxPoints(box, n = 5) {
  const pts = [], { min, max } = box;
  for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) {
    const u = a / n, v = b / n;
    const X = min.x + (max.x - min.x) * u, Y = min.y + (max.y - min.y) * v, Z = min.z + (max.z - min.z) * v, Y2 = min.y + (max.y - min.y) * u;
    pts.push(new T.Vector3(X, Y, min.z), new T.Vector3(X, Y, max.z), new T.Vector3(min.x, Y2, Z), new T.Vector3(max.x, Y2, Z), new T.Vector3(X, min.y, Z), new T.Vector3(X, max.y, Z));
  }
  return pts;
}

/**
 * The pieces fixed to a figure's chest (not its head, not its arms, not the torso itself) that its head passes
 * through anywhere in its range of turns and nods. Returns [{ piece, depth (metres inside the piece), yaw, pitch }],
 * the deepest clash per piece; an empty list: the head turns clear of everything the shoulders wear.
 * Pose the figure standing first (poseFigure with no head turn); the head is turned here and put back.
 */
export function neckClashes(fig, { range = HEAD_RANGE, tol = .004, steps = [9, 5] } = {}) {
  const head = fig.head, chest = fig.chest; if (!head || !chest) return [];
  const arms = [fig.armL, fig.armR].filter(Boolean);
  const box = o => { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); return o.geometry.boundingBox; };
  const headMeshes = [], pieces = [];
  head.traverse(o => { if (o.isMesh && o.geometry && !o.isSkinnedMesh && shown(o)) headMeshes.push({ o, pts: boxPoints(box(o)) }); });
  chest.traverse(o => {
    if (!o.isMesh || !o.geometry || o.isSkinnedMesh || under(o, head) || arms.some(a => under(o, a)) || !shown(o)) return;
    const m = o.material; if (!m || m.transparent || m.blending === T.AdditiveBlending) return; // a glow is light, not a thing
    pieces.push({ o, b: box(o) });
  });
  const saved = head.rotation.clone(), out = new Map(), p = new T.Vector3(), inv = new T.Matrix4();
  const [ny, np] = steps, [p0, p1] = range.pitch;
  for (let i = 0; i < ny; i++) for (let j = 0; j < np; j++) {
    const yaw = -range.yaw + 2 * range.yaw * i / (ny - 1), pitch = p0 + (p1 - p0) * j / (np - 1);
    head.rotation.set(pitch, yaw, 0, 'YXZ'); fig.updateMatrixWorld(true);
    for (const pc of pieces) {
      inv.copy(pc.o.matrixWorld).invert(); const { min, max } = pc.b;
      let deepest = 0;
      for (const h of headMeshes) for (const q of h.pts) {
        p.copy(q).applyMatrix4(h.o.matrixWorld).applyMatrix4(inv);
        const d = Math.min(p.x - min.x, max.x - p.x, p.y - min.y, max.y - p.y, p.z - min.z, max.z - p.z);
        if (d > deepest) deepest = d;
      }
      if (deepest > tol && deepest > (out.get(pc.o)?.depth ?? 0)) {
        const s = pc.b.getSize(new T.Vector3());
        out.set(pc.o, { piece: pc.o.name || `${s.x.toFixed(2)} x ${s.y.toFixed(2)} x ${s.z.toFixed(2)} at y ${pc.o.position.y.toFixed(2)}`, depth: +deepest.toFixed(3), yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2) });
      }
    }
  }
  head.rotation.copy(saved); fig.updateMatrixWorld(true);
  return [...out.values()].sort((a, b) => b.depth - a.depth);
}

// ------------------------------------------------------------------ what a hand carries stays out of the body as it moves
// (film/guides/CHARACTER_DESIGN.md, "Carrying what a hand holds"; the user, 2026-11-27: "they didn't hold their weapons
// in a natural way, for example End-Walker's sword is held in his arm ... when Ignis walk, the cross bow can go through
// his leg, as the Qin soldier walk the spear can go through his arm"). heldClashes() above leaves the holding arm out
// (a staff may lie along its forearm), which is where those three were: a blade up the forearm, a shaft up through the
// arm and shoulder. carryClashes() poses the figure standing, through a walk and through a run, and counts the holding
// arm too, all of it but the fist and the handle in it (points within `grip` metres of the grip).

/** The gaits a carry is tried in: standing, a walk (stride 0.9) and a run (stride 1.1, run 0.8), each at `phases`
 *  points of its cycle. */
export const CARRY_GAITS = [['stand', 0, 0], ['walk', .9, 0], ['run', 1.1, .8]];

/**
 * What a figure holds, through its stand, walk and run: [{ prop, hand, part, depth (m), gait, phase }], the deepest
 * clash of each prop with each body part; empty when everything held stays out of the body. pose(q) poses the figure
 * (ironFigure.js poseFigure(fig, q)); the figure is left standing.
 */
export function carryClashes(fig, pose, { phases = 12, margin = .02, grip = .25 } = {}) {
  if (!fig?.spec?.torso || !fig.handL) return [];
  const out = new Map(), S = () => fig.scale.x || 1, handAt = new T.Vector3();
  for (const [gait, stride, run] of CARRY_GAITS) for (let i = 0; i < (stride ? phases : 1); i++) {
    const phase = 2 * Math.PI * i / phases;
    pose({ x: 0, z: 0, yaw: 0, phase, stride, run });
    fig.updateWorldMatrix(true, true);
    const vols = bodyVolumes(fig), s = S();
    for (const v of vols) v.inv = new T.Matrix4().copy(v.o.matrixWorld).invert();
    for (const h of heldProps(fig)) {
      fig['hand' + h.hand].getWorldPosition(handAt);
      h.obj.traverse(m => {
        if (!m.isMesh || !shown(m)) return;
        const mat = m.material; if (!mat || mat.transparent || mat.blending === T.AdditiveBlending) return;
        for (const q of propSamples(m.geometry)) {
          _pt.copy(q).applyMatrix4(m.matrixWorld);
          const nearFist = _pt.distanceTo(handAt) < grip * s;
          for (const v of vols) {
            if (v.arm === h.hand && v.name.startsWith('fore') && nearFist) continue; // the handle in the fist
            _lp.copy(_pt).applyMatrix4(v.inv);
            const inside = Math.min(_lp.x - v.min[0], v.max[0] - _lp.x, _lp.y - v.min[1], v.max[1] - _lp.y, _lp.z - v.min[2], v.max[2] - _lp.z) * s;
            if (inside <= margin) continue;
            const key = `${h.name}|${v.name}`, was = out.get(key);
            if (!was || inside > was.depth) out.set(key, { prop: h.name, hand: h.hand, part: v.name, depth: +inside.toFixed(3), gait, phase: +phase.toFixed(2) });
          }
        }
      });
    }
  }
  pose({ x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
  return [...out.values()].sort((a, b) => b.depth - a.depth);
}

// ------------------------------------------------------------------ what a hand carries stays off the face
// (film/guides/CHARACTER_DESIGN.md, "Carrying what a hand holds"; the user, 2026-11-28, of a piglin whose axe haft ran
// across his face: "His arm should be more forward"; FACIAL_ACTING.md section 6: nothing between the lens and a face).
// carryClashes() keeps a held thing out of the body; it says nothing of the picture. A pole carried upright in front of
// the shoulder, inside the line of the head's side, crosses the face from every lens on its own side at about
// atan(out / ahead) off the front: from the cast page's three-quarter view, every spear, axe and sword. faceClear()
// poses the figure as carryClashes does and looks at its face from lenses round its front, at the eyes' height: the
// share of the face (the head's front, its features' rows) that a held thing hides from each lens.

/** The lenses a face is looked at from: straight on and 30 and 45 degrees to each side, at the eyes' height, 3 m away. */
export const FACE_LENSES = [0, 30, -30, 45, -45];

/**
 * What a figure holds, through its stand, walk and run, seen from lenses round its front: [{ prop, hand, angle (deg,
 * + to the figure's right), gait, phase, covered (0-1 of the face) }], the worst view of each prop that hides more than
 * `limit` of the face; empty when nothing held stands between a lens and the face. pose(q) poses the figure
 * (ironFigure.js poseFigure(fig, q)); the figure is left standing.
 */
export function faceClear(fig, pose, { angles = FACE_LENSES, dist = 3, grid = 9, phases = 6, limit = .1, rows = [.12, .9] } = {}) {
  const skull = fig?.skull; if (!skull?.geometry || !fig.handL) return [];
  skull.geometry.boundingBox ?? skull.geometry.computeBoundingBox();
  const { min, max } = skull.geometry.boundingBox;
  const ray = new T.Raycaster(), worst = new Map(), p = new T.Vector3(), cam = new T.Vector3(), dir = new T.Vector3(), mid = new T.Vector3();
  const yaw = new T.Quaternion(), fq = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  for (const [gait, stride, run] of CARRY_GAITS) for (let i = 0; i < (stride ? phases : 1); i++) {
    const phase = 2 * Math.PI * i / phases;
    pose({ x: 0, z: 0, yaw: 0, phase, stride, run });
    fig.updateWorldMatrix(true, true);
    const held = heldProps(fig).map(h => {
      const meshes = []; h.obj.traverse(m => { if (m.isMesh && shown(m)) { const mat = m.material; if (mat && !mat.transparent && mat.blending !== T.AdditiveBlending) meshes.push(m); } });
      return { ...h, meshes };
    }).filter(h => h.meshes.length);
    if (!held.length) break;
    // the face: the skull's front (-Z), the rows from the fringe down to the chin, in the world
    const pts = [];
    for (let a = 0; a < grid; a++) for (let b = 0; b < grid; b++) {
      const u = (a + .5) / grid, v = rows[0] + (rows[1] - rows[0]) * (b + .5) / grid;
      pts.push(skull.localToWorld(new T.Vector3(min.x + (max.x - min.x) * u, min.y + (max.y - min.y) * v, min.z - .001)));
    }
    skull.localToWorld(mid.set((min.x + max.x) / 2, min.y + (max.y - min.y) * .55, (min.z + max.z) / 2));
    // the way the face looks, on the ground (a run turns the shoulders, and the head with them)
    skull.getWorldQuaternion(fq); const fw = new T.Vector3(0, 0, -1).applyQuaternion(fq); fq.setFromAxisAngle(up, Math.atan2(-fw.x, -fw.z));
    for (const deg of angles) {
      // a lens in front of the face, turned `deg` round to the figure's right, level with the eyes
      cam.set(0, 0, -dist).applyQuaternion(yaw.setFromAxisAngle(up, -deg * Math.PI / 180)).applyQuaternion(fq).add(mid);
      for (const h of held) {
        let hid = 0;
        for (const q of pts) {
          dir.copy(q).sub(cam); const far = dir.length(); dir.divideScalar(far);
          ray.set(cam, dir); ray.far = far - .01;
          if (ray.intersectObjects(h.meshes, false).length) hid++;
        }
        const covered = hid / pts.length, key = h.name + '|' + h.hand;
        if (covered > limit && covered > (worst.get(key)?.covered ?? 0)) worst.set(key, { prop: h.name, hand: h.hand, angle: deg, gait, phase: +phase.toFixed(2), covered: +covered.toFixed(2) });
      }
    }
  }
  pose({ x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
  return [...worst.values()].sort((a, b) => b.covered - a.covered);
}
