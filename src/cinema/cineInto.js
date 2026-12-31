// One person's body inside another's (film/README.md, general guideline 6 and "Safe distance on paths"; the scout's
// INTO). The user on Broken Blocks episode 2, clip 21, 2026-12-15, of the `pass` shot where Haldor hands Galen the
// pointer: "Galen and Haldor's bodies are too close to each other and their arms got into the other person's body,
// violating the planning safe space room to avoid collision rule in the guideline" (S/clips/NOTES.md B-37). The scout's
// NEAR tested hips to hips only: an arm, a hand or a head reaching into someone else was never tested.
//
//   bodiesInto(figs, { names, copies, allow, impacts, t, tol, hold, notes }) -> [{ a, b, part, into, depth, at }]
//
// For every pair of shown people of `figs` (ironFigure rigs: spec.torso, spec.arm, spec.leg) of whom one at least is
// named in `names` (those in the picture; all when null), every part of one (its pelvis and chest, head, upper legs,
// shins, upper arms, forearms and fists, by the rig's own boxes in their bones' frames, as the pose bends them; and
// every thing in its hands, by its own geometry) is sampled (points over each box's faces every 6 cm or less; a held thing
// by its vertices, or a grid through a plain box) and tested against the other's parts: a point more than `tol`
// (INTO_DEPTH, 5 cm) inside one of them is a finding. depth: how far the deepest point is inside (m), part and into: the
// two parts, at: that point. A crowd copy ({ key, x, z, y? } of pilot.copies()) is a standing body 0.3 m across and
// 1.5 m tall at its place.
// Hands are not counted (the user, 2026-12-16, S/clips/NOTES.md B-39: "small amount of body overlapping is acceptable. For
//   example, there can be an overlap between the hands"): a fist in another person's fist, at any depth; and a fist's
//   shallow hold, `hold` (HOLD_DEPTH, 10 cm) or less into a forearm or an upper arm (a sleeve, a wrist, a shoulder it
//   holds), either way round. Each such pair's deepest is pushed onto `notes` (an array, when given) with its `hand`:
//   'hand' or 'hold'. Still counted: an arm, a head, a trunk, a leg, or a held weapon or shield in another body, and a
//   fist in a head, a trunk or a leg, or deeper than `hold` in an arm (what the eye reads as one body inside another).
// Not reported: a body lying down (gait.lie) and what touches it (the fallen; a body carried); a contact the page
//   declares (allow: pilot.solidsAllow, [{ a, b, from, to, why }], either order, a and b optional); a held thing in a
//   body within 0.15 s of a blow the page declares (impacts: pilot.impacts(), [{ t, by }]: a blade 1-8 cm in a body on a
//   hit frame is meant). A part's own fist on its own sleeve is not a pair: only two people make one.
// Self-contained on purpose (as cineGrip.js gripGaps): a tool sends its source into a page (film/scripts/heldPass.mjs
// intoInPage, the scout's INTO) and it runs on the page's own three.js objects.
/** m: a part of one person deeper than this inside another's part is a finding (a hand laid on a sleeve or a shoulder
 *  presses 1-3 cm into the box of the arm it rests on: calibrated 2026-12-15 on episode 2's fights, clips 13-16, and the
 *  skill tests' bundles). */
export const INTO_DEPTH = .05;
/** m: a fist this deep or less in another person's forearm or upper arm is a hold, not a finding (B-39). */
export const HOLD_DEPTH = .10;
export function bodiesInto(figs, { names = null, copies = [], allow = null, impacts = null, t = null, tol = .05, step = .06, hold = .10, notes = null } = {}) {
  const list = (Array.isArray(figs) ? figs : Object.values(figs ?? {})).filter(a => a?.isObject3D);
  if (!list.length) return [];
  const V = list[0].position.constructor, M = list[0].matrixWorld.constructor;
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const people = list.filter(f => shown(f) && f.spec?.torso && f.spec?.arm && f.spec?.leg && f.hips && f.chest && !f.userData?.gait?.lie);
  if (people.length < 2 && !copies?.length) return [];
  const _v = new V(), r3 = x => +x.toFixed(3);
  // ---- a person's parts: boxes in their bones' frames (the rig's own measure: cineBodies.js bodyVolumes, and the fists)
  function parts(fig) {
    const cache = (globalThis.__intoParts ??= new WeakMap()); if (cache.has(fig)) return cache.get(fig);
    const sp = fig.spec, To = sp.torso, L = sp.leg, A = sp.arm, w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35);
    const P = [{ name: 'pelvis', o: fig.torso, min: [-w, 0, -d], max: [w, waist, d] }, { name: 'chest', o: fig.chest, min: [-w, 0, -d], max: [w, To.size[1] - waist, d] }];
    if (fig.skull?.geometry) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push({ name: 'head', o: fig.skull, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }); }
    const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5), aw = A.size[0] / 2, ad = A.size[2] / 2, aup = A.size[1] * (A.joint ?? .5);
    for (const k of ['L', 'R']) {
      P.push({ name: 'thigh' + k, o: fig['leg' + k], min: [-lw, -up, -ld], max: [lw, 0, ld] }, { name: 'shin' + k, o: fig['shin' + k], min: [-lw, -(L.size[1] - up), -ld], max: [lw, 0, ld] });
      P.push({ name: 'upper arm ' + k, o: fig['arm' + k], min: [-aw, -aup, -ad], max: [aw, 0, ad] }, { name: 'forearm ' + k, o: fig['fore' + k], min: [-aw, -(A.size[1] - aup), -ad], max: [aw, 0, ad] });
      const fist = fig['fist' + k]; if (fist?.geometry) { const g = fist.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push({ name: 'fist ' + k, o: fist, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }); }
    }
    for (const p of P) { // the sample points of a part, in its own frame: a grid over the box's faces, a step or less apart (a box wholly inside another is found the other way round)
      const n = [0, 1, 2].map(i => Math.max(2, Math.min(12, Math.ceil((p.max[i] - p.min[i]) / step) + 1))); p.pts = [];
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) if (!i || !j || !l || i === n[0] - 1 || j === n[1] - 1 || l === n[2] - 1) p.pts.push([p.min[0] + (p.max[0] - p.min[0]) * i / (n[0] - 1), p.min[1] + (p.max[1] - p.min[1]) * j / (n[1] - 1), p.min[2] + (p.max[2] - p.min[2]) * l / (n[2] - 1)]);
    }
    const kept = P.filter(p => p.o?.isObject3D); cache.set(fig, kept); return kept;
  }
  // this frame: each part's world matrix, its inverse, its scale on each axis, its world box; and the person's sample points in the world
  function posed(fig) {
    fig.updateWorldMatrix(true, true);
    const P = parts(fig).filter(p => shown(p.o)), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], pts = [];
    for (const p of P) {
      const e = p.o.matrixWorld.elements; p.s = [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])];
      p.inv = new M().copy(p.o.matrixWorld).invert(); p.lo = [Infinity, Infinity, Infinity]; p.hi = [-Infinity, -Infinity, -Infinity];
      for (const q of p.pts) { _v.set(q[0], q[1], q[2]).applyMatrix4(p.o.matrixWorld); const w = [_v.x, _v.y, _v.z]; pts.push({ w, part: p.name }); for (let i = 0; i < 3; i++) { p.lo[i] = Math.min(p.lo[i], w[i]); p.hi[i] = Math.max(p.hi[i], w[i]); lo[i] = Math.min(lo[i], w[i]); hi[i] = Math.max(hi[i], w[i]); } }
    }
    // what its hands hold: a plain box (few vertices) by a grid through it, any other mesh by its vertices (at most 240)
    for (const k of ['R', 'L']) for (const prop of fig['hand' + k]?.children ?? []) {
      if (!shown(prop)) continue;
      const name = 'held ' + (Object.entries(fig.props ?? {}).find(([, v]) => v === prop)?.[0] ?? (prop.userData?.item || prop.name || 'thing'));
      prop.traverse(m => {
        if (!m.isMesh || !shown(m) || !m.geometry?.attributes?.position) return;
        const mat = m.material; if (!mat || mat.transparent) return;
        const g = m.geometry, pos = g.attributes.position; if (!g.boundingBox) g.computeBoundingBox();
        const b = g.boundingBox, local = [];
        if (pos.count <= 80) { const sz = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], n = sz.map(x => Math.max(2, Math.min(12, Math.ceil(x / step) + 1)));
          for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) local.push([b.min.x + sz[0] * i / (n[0] - 1), b.min.y + sz[1] * j / (n[1] - 1), b.min.z + sz[2] * l / (n[2] - 1)]); }
        else { const st = Math.max(1, Math.floor(pos.count / 240)); for (let i = 0; i < pos.count; i += st) local.push([pos.getX(i), pos.getY(i), pos.getZ(i)]); }
        for (const q of local) { _v.set(q[0], q[1], q[2]).applyMatrix4(m.matrixWorld); const w = [_v.x, _v.y, _v.z]; pts.push({ w, part: name, held: true }); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], w[i]); hi[i] = Math.max(hi[i], w[i]); } }
      });
    }
    return { fig, P, pts, lo, hi };
  }
  const allowed = (a, b) => (allow ?? []).some(w => (t === null || (t >= (w.from ?? -Infinity) && t <= (w.to ?? Infinity))) && (!w.a || w.a === a || w.a === b) && (!w.b || w.b === a || w.b === b) && (!w.a || !w.b || (w.a === a && w.b === b) || (w.a === b && w.b === a)));
  const blowNear = by => t !== null && (impacts ?? []).some(m => Math.abs(m.t - t) <= .15 && (m.by === undefined || m.by === null || m.by === by));
  const P = people.map(posed), out = [];
  const inBox = (pt, A, B) => !(pt[0] < A[0] || pt[1] < A[1] || pt[2] < A[2] || pt[0] > B[0] || pt[1] > B[1] || pt[2] > B[2]);
  for (const A of P) for (const B of P) {
    if (A === B || (names && !names.includes(A.fig.name) && !names.includes(B.fig.name)) || allowed(A.fig.name, B.fig.name)) continue;
    if (A.hi.some((x, i) => x < B.lo[i]) || A.lo.some((x, i) => x > B.hi[i])) continue; // (their world boxes apart)
    let worst = null, note = null;
    for (const s of A.pts) {
      if (!inBox(s.w, B.lo, B.hi) || (s.held && blowNear(A.fig.name))) continue;
      for (const p of B.P) {
        if (!inBox(s.w, p.lo, p.hi)) continue;
        _v.set(s.w[0], s.w[1], s.w[2]).applyMatrix4(p.inv); const q = [_v.x, _v.y, _v.z];
        let depth = Infinity; for (let i = 0; i < 3; i++) depth = Math.min(depth, (q[i] - p.min[i]) * p.s[i], (p.max[i] - q[i]) * p.s[i]);
        if (depth <= tol) continue;
        const fa = s.part.startsWith('fist'), fb = p.name.startsWith('fist'), arm = n => n.startsWith('forearm') || n.startsWith('upper arm');
        const hand = fa && fb ? 'hand' : ((fa && arm(p.name)) || (fb && arm(s.part))) && depth <= hold ? 'hold' : null;   // (B-39: hands may overlap)
        const rec = { a: A.fig.name, b: B.fig.name, part: s.part, into: p.name, depth: r3(depth), at: s.w.map(r3) };
        if (hand) { if (!note || depth > note.depth) note = { ...rec, hand }; } else if (!worst || depth > worst.depth) worst = rec;
      }
    }
    if (worst) out.push(worst);
    if (note && Array.isArray(notes)) notes.push(note);
  }
  // ---- a crowd copy: a standing body 0.3 m across, 1.5 m tall (its place is all a page gives of it)
  for (const c of copies ?? []) {
    if (!Number.isFinite(c.x) || !Number.isFinite(c.z)) continue;
    for (const A of P) {
      if ((names && !names.includes(A.fig.name)) || allowed(A.fig.name, `copy ${c.key}`)) continue;
      const y0 = c.y ?? -Infinity; let worst = null;
      for (const s of A.pts) {
        if (s.held && blowNear(A.fig.name)) continue;
        const d = .15 - Math.hypot(s.w[0] - c.x, s.w[2] - c.z); if (d <= tol || s.w[1] < y0 || s.w[1] > (c.y ?? s.w[1]) + 1.5) continue;
        if (!worst || d > worst.depth) worst = { a: A.fig.name, b: `crowd copy ${c.key ?? '?'}`, part: s.part, into: 'body', depth: r3(d), at: s.w.map(r3) };
      }
      if (worst) out.push(worst);
    }
  }
  return out;
}

// ------------------------------------------------------------------ a body resting on a surface: in it, or over it
// The user on Broken Blocks episode 2, clip 25, 2026-12-15, at 0:08 (`hs`), of a courier lying on the war room's carpet
// with his torso and legs under the floor: "the person's body fell into the floor" (S/clips/NOTES.md B-38). The scout's
// SOLID tests a standing body only (three points: thigh, chest, head); a figure sitting, lying or riding was never tested.
//
//   bodiesSunk(figs, { world, solid, scene, THREE, t, allow, tol, floatTol, rideTol, names, repose }) -> [{ who, kind, part, depth | gap, at, on, how }]
//
// A figure that RESTS: lying (gait.lie, or its trunk tipped more than 60 degrees from upright: the fallen), sitting
// (gait.sit, gait.sitFloor), kneeling (gait.kneel) or riding (gait.ride). Its parts (the rig's boxes, as bodiesInto
// samples them; for a lying body the points within 0.3 m of its lowest, for a rider its pelvis alone: legs astride a
// horse's barrel are not a seat) are tested against what is under them:
//   the voxel world (world.getVoxel; solid: { id: [[x0, y0, z0, x1, y1, z1], ...] } in block units, the rest boxes of each
//   block a body can lie on, from src/blocks.js: a full cube, a slab's or a stair's lower half, a carpet's 1/16, a
//   model's boxes; restBoxes() makes it), and the page's own meshes (a hand-made floor, a bench, a bier, a saddle:
//   every opaque mesh of the scene not a person's, of 3000 triangles or fewer, 0.45 m across or more, whose box is round
//   the point; with THREE, the page's three.js, for its Raycaster).
//   sunk:   a point inside a solid more than `tol` (8 cm; a rider's pelvis `rideTol`, 14 cm) in from its nearest way
//           out: the top of the solid's stack, or a side with nothing beside it (an arm against a step is as deep as it
//           is past the step's face); a mesh: the ray straight up from the point leaves it through an upward face within
//           1.2 m and the ray down meets its underside first (a closed thing round the point, not a sheet or a card over
//           it). depth: the deepest. A lying body's head is
//           allowed what the rig's own lie puts under the surface (half of what the head is deeper than the trunk: 10 cm
//           on the cast kits; the game's sleeping head sinks into its pillow so).
//   float:  a LYING body, still, whose lowest point is more than `floatTol` (5 cm) above the nearest surface under it (a
//           block's rest box, a mesh's upward face). gap: that height.
// Not reported: a figure the page declares in water, mud or snow (allow: pilot.sunkAllow, [{ who, from, to, why }]); a
//   body over its surface that is still moving (repose(t), a function that poses the film at t: the hips 0.2 s before
//   more than 5 cm from where they are: a man falling from his saddle). A weapon, a tool or a horse's body is not a surface;
//   a rider's pelvis is tested against his saddle (a mesh named saddle under a horse, isHorse) and the blocks.
/** m: a resting body's point deeper than this under its surface's top is sunk (a pose presses a box 1-3 cm into the
 *  floor it lies on); a lying body whose lowest point is higher than SUNK_LIMITS.float over its surface floats. */
// (sunk: the riding kit's fall lays a rider down with his head or shin 6-7 cm under the grass in the horse-riding test, past
//  the rig's own lie; a body is reported past 8 cm. ride: the riding kit's own seat puts a rider's pelvis box 6-11 cm under
//  the top of the saddle's seat in the horse-riding, horse-archery and hammer-anvil tests, 2026-12-15; reported past 14 cm)
export const SUNK_LIMITS = { sunk: .08, float: .05, ride: .14 };
/**
 * What a viewer sees: an INTO, SUNK or FLOAT is a finding when one of its people stands at least a fifth of the picture's
 * height (size, a share of the frame's height: head top to feet, or to the hips of a lying body) and it lasts 0.3 s or
 * more (last). Smaller or shorter ones are listed apart, as far or brief: a fight's blade on a body and a shield edge on a
 * neighbour's arm at the march last a frame or two, and a rank 30 m off is a few pixels. (Measured on the skill tests'
 * bundles and episode 2's fight clips, 2026-12-15: every pair the fight kits put blade to blade or board to arm met for
 * 0.1-0.2 s; the faults the user saw lasted seconds, in a medium shot.)
 */
export const IN_VIEW = { size: .2, last: .3 };
/** A stretch of a finding is in view by IN_VIEW: { size, from, to } (seconds; step, the sampling step, counts the last sample). */
export function inView(f, step = .1, lim = IN_VIEW) { return (f.size ?? 1) >= lim.size && f.to - f.from + step >= lim.last - 1e-6; }
export function bodiesSunk(figs, { world = null, solid = null, scene = null, THREE = null, t = null, allow = null, tol = .08, floatTol = .05, rideTol = .14, names = null, step = .06, repose = null } = {}) {
  const list = (Array.isArray(figs) ? figs : Object.values(figs ?? {})).filter(a => a?.isObject3D);
  if (!list.length) return [];
  const V = list[0].position.constructor, _v = new V(), r3 = x => +x.toFixed(3);
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const people = list.filter(f => f.spec?.torso && f.spec?.leg && f.hips && f.chest);
  const personSet = new Set(people);
  // ---- who rests, and how
  const restOf = f => {
    const g = f.userData?.gait ?? {};
    if (g.ride) return 'ride';
    if (g.lie) return 'lie';
    f.updateWorldMatrix(true, true);
    const e = (f.chest ?? f.torso).matrixWorld.elements, up = e[5] / Math.hypot(e[4], e[5], e[6]);
    if (up < .5) return 'lie';                                     // (the trunk more than 60 degrees from upright: fallen)
    if (g.sit || g.sitFloor) return 'sit';
    if (g.kneel) return 'kneel';
    return null;
  };
  // ---- the rig's boxes (as bodiesInto's)
  function parts(fig) {
    const cache = (globalThis.__sunkParts ??= new WeakMap()); if (cache.has(fig)) return cache.get(fig);
    const sp = fig.spec, To = sp.torso, L = sp.leg, A = sp.arm, w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35);
    const P = [{ name: 'pelvis', o: fig.torso, min: [-w, 0, -d], max: [w, waist, d] }, { name: 'chest', o: fig.chest, min: [-w, 0, -d], max: [w, To.size[1] - waist, d] }];
    if (fig.skull?.geometry) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push({ name: 'head', o: fig.skull, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }); }
    const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5);
    for (const k of ['L', 'R']) {
      P.push({ name: 'thigh' + k, o: fig['leg' + k], min: [-lw, -up, -ld], max: [lw, 0, ld] }, { name: 'shin' + k, o: fig['shin' + k], min: [-lw, -(L.size[1] - up), -ld], max: [lw, 0, ld] });
      if (A?.size) { const aw = A.size[0] / 2, ad = A.size[2] / 2, aup = A.size[1] * (A.joint ?? .5); P.push({ name: 'upper arm ' + k, o: fig['arm' + k], min: [-aw, -aup, -ad], max: [aw, 0, ad] }, { name: 'forearm ' + k, o: fig['fore' + k], min: [-aw, -(A.size[1] - aup), -ad], max: [aw, 0, ad] }); }
    }
    for (const p of P) {
      const n = [0, 1, 2].map(i => Math.max(2, Math.min(12, Math.ceil((p.max[i] - p.min[i]) / step) + 1))); p.pts = [];
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) if (!i || !j || !l || i === n[0] - 1 || j === n[1] - 1 || l === n[2] - 1) p.pts.push([p.min[0] + (p.max[0] - p.min[0]) * i / (n[0] - 1), p.min[1] + (p.max[1] - p.min[1]) * j / (n[1] - 1), p.min[2] + (p.max[2] - p.min[2]) * l / (n[2] - 1)]);
    }
    const kept = P.filter(p => p.o?.isObject3D); cache.set(fig, kept); return kept;
  }
  // ---- the voxel world: the rest boxes of the block at a point, and the top of the solid stack the point is in
  const vox = (x, y, z) => { try { return world?.getVoxel?.(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0; } catch { return 0; } };
  const boxesAt = (x, y, z) => { const id = vox(x, y, z); return id ? solid?.[id] ?? null : null; };
  const inBoxes = (B, fx, fy, fz) => B?.find(b => fx >= b[0] && fx <= b[3] && fy >= b[1] && fy <= b[4] && fz >= b[2] && fz <= b[5]) ?? null;
  const fr = v => v - Math.floor(v);
  function voxelDepth(x, y, z) { // how far in the solid it is (0: not in one): under the top of its stack, or, nearer, in
    //                              from a side with nothing beside it (an arm laid against a step is 2 cm in, not a step deep)
    let b = inBoxes(boxesAt(x, y, z), fr(x), fr(y), fr(z)); if (!b) return 0;
    const b0 = b; let top = Math.floor(y) + b[4];
    for (let k = 0; k < 4 && b[4] >= 1; k++) { const nb = inBoxes(boxesAt(x, top + .001, z), fr(x), 0, fr(z)); if (!nb) break; b = nb; top = Math.floor(top + .001) + nb[4]; }
    let d = top - y;
    for (const [dx, dz, s] of [[-1, 0, fr(x) - b0[0]], [1, 0, b0[3] - fr(x)], [0, -1, fr(z) - b0[2]], [0, 1, b0[5] - fr(z)]]) {
      if (s >= d) continue;
      const nx = x + dx * (s + .002), nz = z + dz * (s + .002);
      if (!inBoxes(boxesAt(nx, y, nz), fr(nx), fr(y), fr(nz))) d = s;
    }
    return d;
  }
  function voxelGapBelow(x, y, z) { // the height over the nearest rest box under the point (Infinity: none within 2 m)
    for (let yy = Math.floor(y); yy >= Math.floor(y - 2); yy--) { const B = boxesAt(x, yy + .5, z); if (!B) continue;
      const tops = B.filter(b => fr(x) >= b[0] && fr(x) <= b[3] && fr(z) >= b[2] && fr(z) <= b[5]).map(b => yy + b[4]).filter(v => v <= y + .001);
      if (tops.length) return y - Math.max(...tops); }
    return Infinity;
  }
  // ---- the page's own meshes: those near a body, opaque, small enough to cast rays at; not a person's (bodiesInto's), not
  //      a weapon or a tool (a sword dropped under a body is not its floor), not a horse's body (a horse is not a floor:
  //      only its saddle, for a rider)
  const meshes = [], ITEM = /sword|axe|bow|arrow|shield|spear|trident|mace|crossbow|pickaxe|shovel|hoe|staff|banner|torch/i;
  if (scene?.isObject3D && THREE) {
    const walk = (o, horse) => { for (const c of o.children) { if (c.visible === false || personSet.has(c) || c.handR || c.isLight || c.isCamera || c.isPoints || c.isLine || c.isSprite) continue;
      if (c.userData?.item || c.userData?.kind || c.userData?.hold || ITEM.test(c.name ?? '')) continue;
      const h = horse || c.isHorse;
      if (c.isMesh && !c.isInstancedMesh && c.geometry?.attributes?.position && (!h || /saddle/i.test(c.name ?? ''))) { const m = Array.isArray(c.material) ? c.material[0] : c.material, g = c.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
        if (m && !m.transparent && m.side !== THREE.BackSide && tris <= 3000) { if (!g.boundingBox) g.computeBoundingBox(); c.updateWorldMatrix(true, false);
          const b = new THREE.Box3().copy(g.boundingBox).applyMatrix4(c.matrixWorld);   // (a thing under 0.45 m across, a scroll or a cup, is no floor or seat)
          if (h || Math.max(b.max.x - b.min.x, b.max.z - b.min.z) >= .45) meshes.push({ m: c, saddle: !!h, b }); } }
      walk(c, h); } };
    walk(scene, false);
  }
  const rc = THREE ? new THREE.Raycaster() : null, UP = THREE ? new THREE.Vector3(0, 1, 0) : null, DOWN = THREE ? new THREE.Vector3(0, -1, 0) : null, _n = THREE ? new THREE.Vector3() : null;
  let riding = false; // (a rider's pelvis is tested against saddles; anyone else's body against floors and seats)
  const near = (p, below, above) => meshes.filter(({ b, saddle }) => saddle === riding && p.x >= b.min.x - .01 && p.x <= b.max.x + .01 && p.z >= b.min.z - .01 && p.z <= b.max.z + .01 && b.max.y >= p.y - below && b.min.y <= p.y + above).map(x => x.m);
  const cast = (c, p, dir, far) => { // both sides of every face (a ray from inside a box meets its faces from behind), put back at once
    const mats = new Map(); for (const m of c) for (const x of Array.isArray(m.material) ? m.material : [m.material]) if (x && !mats.has(x)) { mats.set(x, x.side); x.side = THREE.DoubleSide; }
    try { rc.set(p, dir); rc.far = far; return rc.intersectObjects(c, false); } finally { for (const [x, side] of mats) x.side = side; }
  };
  function meshDepth(p) { // the ray up from a point inside a closed mesh leaves it through an upward face
    if (!rc) return { d: 0 }; const c = near(p, 0, 1.2); if (!c.length) return { d: 0 };
    const h = cast(c, p, UP, 1.2)[0]; if (!h?.face) return { d: 0 };
    _n.copy(h.face.normal).transformDirection(h.object.matrixWorld); if (_n.y <= .5) return { d: 0 };
    // (and the ray down meets the same mesh's underside first: a closed thing round the point, not a card or a sheet over it)
    const b = cast([h.object], p, DOWN, 2.5)[0]; if (!b?.face) return { d: 0 };
    _n.copy(b.face.normal).transformDirection(b.object.matrixWorld); return _n.y < -.5 ? { d: h.distance, on: h.object.name || h.object.parent?.name || 'a mesh' } : { d: 0 };
  }
  function meshGapBelow(p) {
    if (!rc) return { g: Infinity }; const c = near(p, 2, 0); if (!c.length) return { g: Infinity };
    for (const h of cast(c, p, DOWN, 2)) { if (!h.face) continue; _n.copy(h.face.normal).transformDirection(h.object.matrixWorld); if (_n.y > .3) return { g: h.distance, on: h.object.name || h.object.parent?.name || 'a mesh' }; }
    return { g: Infinity };
  }
  const allowed = who => (allow ?? []).some(w => (!w.who || w.who === who) && (t === null || (t >= (w.from ?? -Infinity) && t <= (w.to ?? Infinity))));
  const out = [];
  for (const fig of people) {
    if (!shown(fig) || (names && !names.includes(fig.name)) || allowed(fig.name)) continue;
    const how = restOf(fig); if (!how) continue;
    riding = how === 'ride';
    fig.updateWorldMatrix(true, true);
    const P = parts(fig).filter(p => shown(p.o) && (how !== 'ride' || p.name === 'pelvis'));
    const W = []; for (const p of P) for (const q of p.pts) { _v.set(q[0], q[1], q[2]).applyMatrix4(p.o.matrixWorld); W.push({ x: _v.x, y: _v.y, z: _v.z, part: p.name }); }
    if (!W.length) continue;
    const low = Math.min(...W.map(w => w.y)), test = how === 'lie' ? W.filter(w => w.y <= low + .3) : W;
    // (the rig's own lie: a head deeper than the trunk lies with the back of it that much under the surface the trunk lies
    //  on, as the game's sleeping player's head sinks into its pillow: ironFigure.js q.lie sets the trunk on the ground)
    const S = fig.scale?.x || 1, headIn = how === 'lie' ? Math.max(0, ((fig.spec.head?.size?.[2] ?? 0) - fig.spec.torso.size[2]) / 2) * S : 0;
    let worst = null;
    for (const w of test) {
      let d = voxelDepth(w.x, w.y, w.z), on = d > 0 ? `block ${vox(w.x, w.y, w.z)}` : null;
      if (d <= tol) { const m = meshDepth(new V(w.x, w.y, w.z)); if (m.d > d) { d = m.d; on = m.on; } }
      if (w.part === 'head') d -= headIn;
      if (d > (how === 'ride' ? rideTol : tol) && (!worst || d > worst.depth)) worst = { who: fig.name, kind: 'sunk', how, part: w.part, depth: r3(d), at: [w.x, w.y, w.z].map(r3), on };
    }
    if (worst) { out.push(worst); continue; }
    if (how !== 'lie') continue;
    // floating: the lowest points of a lying body over the nearest surface (a block, a mesh, another body)
    // (each point's height over what is under it, 0 when it is in a solid; a head's counted from where the rig's lie puts it)
    let gap = Infinity, on = null;
    for (const w of W.filter(w => w.y <= low + (w.part === 'head' ? .02 : headIn + .02))) {
      const p = new V(w.x, w.y, w.z), own = w.part === 'head' ? headIn : 0;
      const inD = Math.max(voxelDepth(w.x, w.y, w.z), meshDepth(p).d);   // (in a solid: touching; a head as far over its lie as it is less deep than it)
      if (inD > 0) { const g = Math.max(0, own - inD); if (g < gap) { gap = g; on = 'touching'; } }
      else { const v = voxelGapBelow(w.x, w.y, w.z) + own; if (v < gap) { gap = v; on = 'the voxel ground'; }
        const m = meshGapBelow(p); if (m.g + own < gap) { gap = m.g + own; on = m.on; } }
      if (gap <= floatTol) break;
    }
    if (gap > floatTol && Number.isFinite(gap)) out.push({ who: fig.name, kind: 'float', how, part: 'its lowest point', gap: r3(gap), at: [0, 0, 0], on, fig });
  }
  // a body over its surface that is still falling (a rider struck from his saddle, a man thrown) does not float: with
  // repose(t) (poses the film at t), the hips 0.2 s before are looked at, and a body that moved more than 5 cm is left out
  if (repose && t !== null && out.some(x => x.kind === 'float')) {
    const was = new Map(), now = new Map(), at = f => { f.updateWorldMatrix(true, true); return f.hips.getWorldPosition(new V()); };
    for (const x of out) if (x.kind === 'float') now.set(x.fig, at(x.fig));
    repose(Math.max(0, t - .2)); for (const f of now.keys()) was.set(f, at(f)); repose(t);
    for (let i = out.length - 1; i >= 0; i--) { const x = out[i]; if (x.kind === 'float' && now.get(x.fig).distanceTo(was.get(x.fig)) > .05) out.splice(i, 1); }
  }
  for (const x of out) delete x.fig;
  return out;
}
/** The rest boxes of every block a body can lie, sit or kneel on (src/blocks.js BLOCK_DEFS), in block units: a full
 *  cube; a slab's and a stair's lower half; a carpet's 1/16; a snow layer's 1/8; a model's own boxes. Liquids, plants,
 *  fences, panes, doors, signs, torches and anything else not solid: none. -> { id: [[x0, y0, z0, x1, y1, z1], ...] } */
export function restBoxes(BLOCK_DEFS) {
  const out = {};
  for (const [id, d] of Object.entries(BLOCK_DEFS ?? {})) {
    if (!d || d.liquid) continue;
    if (d.carpet || /carpet/i.test(d.name ?? '')) { out[id] = [[0, 0, 0, 1, 1 / 16, 1]]; continue; }
    if (d.slab || d.stair) { out[id] = [[0, 0, 0, 1, .5, 1]]; continue; }
    if (d.snowLayer) { out[id] = [[0, 0, 0, 1, .125, 1]]; continue; }
    if (d.solid === false || ['fence', 'fenceGate', 'wall', 'pane', 'door', 'trapdoor', 'chain', 'rod', 'sign', 'wallSign', 'hangingSign', 'banner', 'button', 'pressurePlate', 'rail', 'flowerPot', 'candle', 'head', 'wallHead', 'wallTorch', 'wallFan', 'pointedDripstone', 'caveVines', 'waterPlant', 'crop', 'plant', 'portal', 'endPortal'].some(k => d[k]) || /leaves|torch/i.test(d.name ?? '')) continue;
    if (d.model?.boxes) { out[id] = d.model.boxes.map(b => b.map(v => v / 16)); continue; }
    if (d.shape && d.shape !== 'cube') continue;
    out[id] = [[0, 0, 0, 1, 1, 1]];
  }
  return out;
}

// ------------------------------------------------------------------ a thing worn on a body, in a solid: WORN
// HELD (film/scripts/heldPass.mjs) tests what is in a hand only. The sweep of episode 2's clips 23 and 26, 2026-12-15,
// found two swords sheathed at the hip hanging straight down through the floor, nothing in a hand: Bors's in clip 23,
// 34-38 cm deep the whole clip; Haldor's golden sword in clip 26, 27-39 cm.
//
//   wornInSolid(figs, { world, solid, scene, THREE, names, depth, lie, t, allow, sees }) -> [{ who, name, on, kind, block | mesh, depth, at, seen }]
//
// A worn thing: a thing that hangs from the body or stands off it, not in a hand: a figure's prop (fig.props) whose
// key, name or game item is a weapon, a board, a quiver, a scabbard, a horn, a pouch, a tool, a torch... (WORN_THINGS: a
// sheathed sword, a quiver, a shield on the back, a horn at the belt), a mesh of the figure named scabbard, sheath,
// quiver or horn, or anything marked userData.wornCheck. Not what lies on the body's outline (a helmet, hair, a crown,
// anything on the head; a cape, a buckle, armour): those go down with the body, and a body in the ground is SUNK's.
// For a figure that lies (gait.lie, or its trunk tipped more than 60 degrees: the fallen) a thing counts only deeper
// than `lie` (8 cm, SUNK's own tolerance): a sword on the hip of a man on the ground lies on the ground with him.
// Not reported, as SUNK: a figure the page declares in water, mud or snow (allow: pilot.sunkAllow, [{ who, from, to, why }]). Every vertex where it is drawn (getVertexPosition) is tested as HELD tests a held thing: in a
// solid block when it and the six points `depth` (WORN_DEPTH, 3 cm) from it along the axes are all in its block's
// rest boxes (solid: restBoxes(); a full cube when none is given); in a seat, a bench or a page's own floor when it is
// at least `depth` inside a closed opaque mesh of the scene (not a person's, a horse's or a weapon; 0.45 m across or
// more; 3000 triangles or fewer): the ray up leaves it through an upward face and the ray down through a downward one,
// both `depth` away or more. One finding a thing; its depth the deepest of its vertices in it (in a block: under the top of
// the stack of solid blocks it is in; in a mesh: to the mesh's nearer face up or down), `at` that vertex. sees(v) (optional): 1 when the vertex is seen;
// a thing none of whose vertices is seen is left out (the scout's depth buffer, as HELD).
// Self-contained (its source is sent into a page: heldPass.mjs wornInPage).
export const WORN_DEPTH = .03;
export const WORN_THINGS = /sword|blade|sabre|saber|dagger|knife|axe|mace|hammer|club|bow|quiver|arrow|shield|board|buckler|scabbard|sheath|horn|spear|lance|pike|staff|banner|flag|standard|torch|lantern|pouch|purse|bag|flask|drum|stick|pick|shovel|hoe|scroll|book|map|weapon|tool/i;   // (written again inside wornInSolid, whose source is sent into a page)
export function wornInSolid(figs, { world = null, solid = null, scene = null, THREE = null, names = null, depth = .03, lie = .08, t = null, allow = null, sees = null } = {}) {
  const list = (Array.isArray(figs) ? figs : Object.values(figs ?? {})).filter(a => a?.isObject3D);
  if (!list.length) return [];
  const V = list[0].position.constructor;
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const vox = (x, y, z) => { try { return world?.getVoxel?.(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0; } catch { return 0; } };
  const fr = v => v - Math.floor(v);
  const inBlock = (x, y, z) => { const id = vox(x, y, z); if (!id) return 0; const B = solid ? solid[id] : [[0, 0, 0, 1, 1, 1]]; if (!B) return 0;
    const fx = fr(x), fy = fr(y), fz = fr(z); return B.some(b => fx >= b[0] && fx <= b[3] && fy >= b[1] && fy <= b[4] && fz >= b[2] && fz <= b[5]) ? id : 0; };
  const OFF = [[depth, 0, 0], [-depth, 0, 0], [0, depth, 0], [0, -depth, 0], [0, 0, depth], [0, 0, -depth]];
  const under = (x, y, z) => { let top = Math.floor(y); for (let k = 0; k < 8 && inBlock(x, top + 1.001, z); k++) top++;   // (the top of the stack it is in)
    const id = vox(x, top, z), B = solid ? solid[id] : [[0, 0, 0, 1, 1, 1]], fx = fr(x), fz = fr(z);
    const hi = Math.max(0, ...(B ?? []).filter(b => fx >= b[0] && fx <= b[3] && fz >= b[2] && fz <= b[5]).map(b => b[4])); return top + (hi || 1) - y; };
  // the seats, benches and floors of the page: closed opaque meshes not a person's, a horse's or a weapon
  const rigs = new Set(list.filter(a => a.hips && a.spec)), seats = [], ITEM = /sword|axe|bow|arrow|shield|spear|trident|mace|crossbow|pickaxe|shovel|hoe|staff|banner|torch/i;
  if (scene?.isObject3D && THREE) {
    const walk = o => { for (const c of o.children) { if (c.visible === false || rigs.has(c) || c.hips || c.isHorse || c.isLight || c.isCamera || c.isPoints || c.isLine || c.isSprite) continue;
      if (c.userData?.item || c.userData?.kind || c.userData?.hold || ITEM.test(c.name ?? '')) continue;
      if (c.isMesh && !c.isInstancedMesh && c.geometry?.attributes?.position) { const m = Array.isArray(c.material) ? c.material[0] : c.material, g = c.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
        if (m && !m.transparent && m.side !== THREE.BackSide && tris <= 3000) { if (!g.boundingBox) g.computeBoundingBox(); c.updateWorldMatrix(true, false);
          const b = new THREE.Box3().copy(g.boundingBox).applyMatrix4(c.matrixWorld); if (Math.max(b.max.x - b.min.x, b.max.z - b.min.z) >= .45) seats.push({ m: c, b }); } }
      walk(c); } };
    walk(scene);
  }
  const rc = THREE && seats.length ? new THREE.Raycaster() : null, UP = THREE ? new THREE.Vector3(0, 1, 0) : null, DOWN = THREE ? new THREE.Vector3(0, -1, 0) : null, _n = THREE ? new THREE.Vector3() : null;
  const castAt = (m, p, dir) => { const mats = new Map(); for (const x of Array.isArray(m.material) ? m.material : [m.material]) if (x && !mats.has(x)) { mats.set(x, x.side); x.side = THREE.DoubleSide; }
    try { rc.set(p, dir); rc.far = 3; return rc.intersectObject(m, false)[0] ?? null; } finally { for (const [x, s] of mats) x.side = s; } };
  const label = m => { for (let x = m, n = 0; x && n < 6; x = x.parent, n++) if (x.name) return x === m ? x.name : `a mesh of ${x.name}`; const ch = []; for (let x = m; x && ch.length < 5; x = x.parent) ch.push(x.type); const mt = [].concat(m.material)[0]; return `a ${ch.join(' < ')} (${mt?.name || mt?.type})`; };
  const inSeat = p => { if (!rc) return null;
    for (const { m, b } of seats) { if (p.x < b.min.x || p.x > b.max.x || p.y < b.min.y || p.y > b.max.y || p.z < b.min.z || p.z > b.max.z) continue;
      const u = castAt(m, p, UP); if (!u?.face) continue; _n.copy(u.face.normal).transformDirection(m.matrixWorld); if (_n.y <= .5) continue;
      const d = castAt(m, p, DOWN); if (!d?.face) continue; _n.copy(d.face.normal).transformDirection(m.matrixWorld); if (_n.y >= -.5) continue;
      const k = Math.min(u.distance, d.distance); if (k >= depth) return { mesh: label(m), depth: +k.toFixed(3) }; }
    return null; };
  const out = [];
  for (const a of list) {
    if (!shown(a) || (names && !names.includes(a.name)) || !a.hips) continue;
    if ((allow ?? []).some(w => (!w.who || w.who === a.name) && (t === null || (t >= (w.from ?? -Infinity) && t <= (w.to ?? Infinity))))) continue;
    a.updateMatrixWorld(true);
    const hands = [a.handR, a.handL].filter(Boolean);
    const inHand = o => { for (let x = o; x && x !== a; x = x.parent) if (hands.includes(x)) return true; return false; };
    const mine = o => { for (let x = o; x; x = x.parent) if (x === a) return true; return false; };
    const things = new Map();
    const onHead = o => { for (let x = o; x && x !== a; x = x.parent) if (x === a.head) return true; return false; };
    const hangs = (o, k = '') => o.userData?.wornCheck || /sword|blade|sabre|saber|dagger|knife|axe|mace|hammer|club|bow|quiver|arrow|shield|board|buckler|scabbard|sheath|horn|spear|lance|pike|staff|banner|flag|standard|torch|lantern|pouch|purse|bag|flask|drum|stick|pick|shovel|hoe|scroll|book|map|weapon|tool/i.test([k, o.name, o.userData?.item, o.userData?.gameItem, o.userData?.mcSword ? 'sword' : ''].filter(x => typeof x === 'string').join(' '));
    for (const [k, v] of Object.entries(a.props ?? {})) if (v?.isObject3D && !things.has(v) && mine(v) && !inHand(v) && !onHead(v) && hangs(v, k) && shown(v)) things.set(v, k);
    a.traverse(o => { if (o.isMesh && !things.has(o) && (o.userData?.wornCheck || /scabbard|sheath|quiver|horn/i.test(o.name ?? '')) && !inHand(o) && !onHead(o) && shown(o)) things.set(o, o.name || 'a worn thing'); });
    const g = a.userData?.gait ?? {}, e = (a.chest ?? a.torso ?? a).matrixWorld.elements, lies = !!g.lie || e[5] / Math.hypot(e[4], e[5], e[6]) < .5, deep = lies ? Math.max(lie, depth) : depth;
    // (a thing inside another listed thing is the other's: a sword's tip marker, a quiver's arrows)
    for (const t of [...things.keys()]) for (let x = t.parent; x && x !== a; x = x.parent) if (things.has(x)) { things.delete(t); break; }
    for (const [thing, name] of things) {
      let hit = null, seen = sees ? 0 : null; const v = new V();
      thing.traverse(o => {
        if (!o.isMesh || !shown(o)) return; const pos = o.geometry?.attributes?.position; if (!pos) return;
        for (let i = 0; i < pos.count; i++) {
          (o.getVertexPosition ? o.getVertexPosition(i, v) : v.fromBufferAttribute(pos, i)).applyMatrix4(o.matrixWorld);
          if (seen !== null) seen += sees(v);
          const at = () => [v.x, v.y, v.z].map(c => +c.toFixed(3)), id = inBlock(v.x, v.y, v.z);
          if (id) { if (hit?.kind !== 'seat' && OFF.every(([dx, dy, dz]) => inBlock(v.x + dx, v.y + dy, v.z + dz))) { const d = +under(v.x, v.y, v.z).toFixed(3); if (!hit || d > hit.depth) hit = { kind: 'block', block: id, depth: d, at: at() }; } continue; }
          if (hit?.kind === 'block') continue;
          const s = inSeat(v); if (s && (!hit || s.depth > hit.depth)) hit = { kind: 'seat', ...s, at: at() };
        }
      });
      const on = { legR: 'right leg', legL: 'left leg', torso: 'body', body: 'body', hips: 'hips', head: 'head', armR: 'right arm', armL: 'left arm' }, part = Object.keys(on).find(k => a[k] === thing.parent);
      if (hit && hit.depth > deep && seen !== 0) out.push({ who: a.name, name, on: part ? on[part] : thing.parent?.name || 'body', ...hit, lies, seen });
    }
  }
  return out;
}

// ------------------------------------------------------------------ a head in a wall: FACE
// The user on Broken Blocks episode 3, clip 12, 2026-12-28, of two masons bent over the wall they lay: "their face are in
// the stone". SOLID tests the middle of a head only, so a face in a wall passed; and the wall was no block of the world but
// an instanced mesh of the film's own (a house that rises block by block), which no check read.
//
//   headsInSolid(figs, { world, solid, scene, names, tol, t, allow }) -> [{ who, depth, at, in }]
//
// The skull's box (fig.skull; hair and hats not counted), a grid over its faces, against the world's blocks by their rest
// boxes (solid: restBoxes(); a full cube when none is given) and the film's own shown boxes: every BoxGeometry mesh of the
// scene, instanced or not, whose box is .5 m or more on two sides and .1 m on the third, not a person's, a horse's or a
// weapon's. depth: the shortest way out of all solids along an axis (a wall of many blocks is one wall); the deepest point
// of a head is its record, and it is reported past `tol` (HEAD_DEPTH). Not reported: a lying body, by its gait or a trunk tipped
// more than 60 degrees (the ground is SUNK's),
// and a head the page declares (allow: pilot.headsAllow, [{ who, from, to, why }]). Self-contained: its source is sent into a page.
export const HEAD_DEPTH = .03;
export function headsInSolid(figs, { world = null, solid = null, scene = null, names = null, tol = .03, step = .07, t = null, allow = null } = {}) {
  const list = (Array.isArray(figs) ? figs : Object.values(figs ?? {})).filter(a => a?.isObject3D);
  if (!list.length) return [];
  const V = list[0].position.constructor, M = list[0].matrixWorld.constructor, _p = new V();
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const ok = w => (allow ?? []).some(a => a.who === w && (t === null || (t >= (a.from ?? -Infinity) && t <= (a.to ?? Infinity))));
  const heads = list.filter(f => shown(f) && f.skull?.geometry && !f.userData?.gait?.lie && (!names || names.includes(f.name)) && !ok(f.name));
  if (!heads.length) return [];
  const lies = f => { const e = (f.chest ?? f.hips)?.matrixWorld?.elements; return !!e && e[5] / Math.hypot(e[4], e[5], e[6]) < .5; };   // (its trunk tipped more than 60 degrees: a body on the ground, SUNK's)
  const posed = heads.filter(f => { f.updateWorldMatrix(true, true); return !lies(f); }).map(f => { const g = f.skull.geometry; if (!g.boundingBox) g.computeBoundingBox();
    return { f, b: g.boundingBox, c: g.boundingBox.min.clone().add(g.boundingBox.max).multiplyScalar(.5).applyMatrix4(f.skull.matrixWorld) }; });
  // the film's own boxes within 2.5 m of a head
  const rigs = new Set(list), ITEM = /sword|axe|bow|arrow|shield|spear|trident|mace|shovel|hoe|staff|banner|torch/i, boxes = [];
  const add = (m, mw, name) => { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const e = mw.elements, b = g.boundingBox;
    const s = [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])], z = [(b.max.x - b.min.x) * s[0], (b.max.y - b.min.y) * s[1], (b.max.z - b.min.z) * s[2]].sort((x, y) => x - y);
    if (!(z[0] >= .1 && z[1] >= .5)) return;
    const c = b.min.clone().add(b.max).multiplyScalar(.5).applyMatrix4(mw), r = Math.hypot(...z) / 2; if (!posed.some(h => h.c.distanceTo(c) < r + .8)) return;
    boxes.push({ inv: new M().copy(mw).invert(), b, name }); };
  const walk = o => { for (const c of o.children) { if (c.visible === false || rigs.has(c) || c.hips || c.isHorse || c.isLight || c.isCamera || c.userData?.item || ITEM.test(c.name ?? '')) continue;
    if (c.isMesh && c.geometry?.type === 'BoxGeometry') { const mat = [].concat(c.material)[0];
      if (mat && !mat.transparent) { c.updateWorldMatrix(true, false);
        if (c.isInstancedMesh) { const l = new M(); for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, l); add(c, new M().multiplyMatrices(c.matrixWorld, l), c.name || 'a block of the film\'s own'); } }
        else add(c, c.matrixWorld, c.name || 'a box of the film\'s own'); } }
    walk(c); } };
  if (scene?.isObject3D) walk(scene);
  const inAny = (x, y, z) => {
    let id = 0; try { id = world?.getVoxel?.(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0; } catch { id = 0; }
    if (id) { const B = solid ? solid[id] : [[0, 0, 0, 1, 1, 1]], fx = x - Math.floor(x), fy = y - Math.floor(y), fz = z - Math.floor(z); if (B?.some(b => fx >= b[0] && fx <= b[3] && fy >= b[1] && fy <= b[4] && fz >= b[2] && fz <= b[5])) return `block ${id}`; }
    for (const q of boxes) { _p.set(x, y, z).applyMatrix4(q.inv); if (_p.x > q.b.min.x && _p.x < q.b.max.x && _p.y > q.b.min.y && _p.y < q.b.max.y && _p.z > q.b.min.z && _p.z < q.b.max.z) return q.name; }
    return null; };
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], out = [];
  for (const { f, b } of posed) {
    const lo = b.min.toArray(), hi = b.max.toArray(), e = f.skull.matrixWorld.elements, s = Math.hypot(e[0], e[1], e[2]);
    const n = [0, 1, 2].map(i => Math.max(2, Math.ceil((hi[i] - lo[i]) * s / step) + 1)), q = new V(); let worst = null;
    for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) {
      if (i && j && l && i < n[0] - 1 && j < n[1] - 1 && l < n[2] - 1) continue;
      q.set(lo[0] + (hi[0] - lo[0]) * i / (n[0] - 1), lo[1] + (hi[1] - lo[1]) * j / (n[1] - 1), lo[2] + (hi[2] - lo[2]) * l / (n[2] - 1)).applyMatrix4(f.skull.matrixWorld);
      const name = inAny(q.x, q.y, q.z); if (!name) continue;
      let d = 0; const free = r => DIR.some(k => !inAny(q.x + k[0] * r, q.y + k[1] * r, q.z + k[2] * r));
      while (d < .5 && !free(d + .01)) d += .01;
      if (d >= tol && (!worst || d > worst.depth)) worst = { who: f.name, depth: +d.toFixed(2), at: [q.x, q.y, q.z].map(v => +v.toFixed(2)), in: name };
    }
    if (worst) out.push(worst);
  }
  return out;
}
