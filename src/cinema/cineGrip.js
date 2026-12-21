// A held thing must be IN its holder's fist (film/README.md, general guideline 6; film/guides/CHARACTER_DESIGN.md,
// "Holding things"). The user on Broken Blocks episode 2, clip 20, 2026-12-15, of two envoys whose banner poles stood in
// the air a hand's width and more beside their fists: "there are multiple scenes where flags are floating instead of
// being held in hand. this kind of issue should never happen" (S/clips/NOTES.md B-36). Nothing caught it: the grips
// check looked for a prop through its holder's body, by the wrong end or upside down, the scout's HELD for a prop in a
// block. A prop hung on a grip with an offset of its own is carried away from the fist the moment a carry turns it
// upright (ironFigure.js carryHeld turns a prop about its own origin, not about the fist).
//
//   gripGaps(figs, { scene, notes, near }) -> { things: [...], notes: [...] }
//
// For every shown figure of `figs` (an ironFigure rig: fig.handR / fig.handL grips) and every shown thing on a grip (a
// grip's children, as cineHeld.js heldThings reads them), the gap between the thing's drawn geometry (every triangle of
// its shown meshes, where it is drawn now) and the FIST: the hand's own box (fig.fistR / fig.fistL, makeFigure's
// spec.arm.hand: the cast kits' 0.22 x 0.12 x 0.22 m, a cube when wristFists turns it), as the rig places and turns
// it this frame; a rig with no hand box, the last arm's width of the forearm (spec.arm.size). The gap is 0 when any
// triangle meets the box, else the least distance from the box to any triangle (exact: edge to box, box corner to
// triangle), in metres.
//   A thing placed in the world, not hung on a grip (a film's deeds moved to the hand each frame), says whose fist it
//   is in: prop.userData.heldBy = { fig: <figure or its name>, hand: 'L' | 'R' } (null when it is put down): it is
//   measured the same way (how: 'declared').
//   A thing that floats over the hand by the story (a spell's light) says so: prop.userData.floats = '<why>': it is
//   measured and marked exempt, never a finding.
// notes: true also looks for small things of the world (a child of the scene, under 1.5 m across, not a figure's) that
// lie within `near` (0.05 m) of a shown fist and declare no holder: each is a note (not checked as held; declare it).
//
// Self-contained on purpose: no import and no reference outside its own body, so a tool can send it into a page as its
// source (film/scripts/heldPass.mjs gripCandidates, the scout's GRIP) and it runs on the page's own three.js objects.
// -> things: [{ who, hand, name, item, how: 'grip' | 'declared', gap, exempt, fist: [w, h, d] (m), at: [x, y, z] (the
//    fist's middle) }], notes: [{ who, hand, name, gap }]
/** m: a held thing whose drawn geometry comes no nearer its fist's box than this is not in the fist (cineHeld.js HELD_LIMITS.fist, the scout's GRIP). */
export const FIST_GAP = .03;
export function gripGaps(figs, { scene = null, notes = false, near = .05 } = {}) {
  const list = (Array.isArray(figs) ? figs : Object.values(figs ?? {})).filter(a => a?.isObject3D);
  const first = list[0] ?? scene; if (!first) return { things: [], notes: [] };
  const V = first.position.constructor, M = first.matrixWorld.constructor, Q = first.quaternion.constructor;
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const _p = new V(), _q = new Q(), _s = new V(), _v = new V(), _A = new M();
  const r3 = x => +x.toFixed(3);
  // ---- the fist: a frame (place and turn, no scale: metres) and a box in it
  function fistOf(fig, k) {
    const mesh = fig['fist' + k];
    let min, max;
    if (mesh?.isMesh && mesh.geometry?.attributes?.position) {
      const g = mesh.geometry; if (!g.boundingBox) g.computeBoundingBox();
      mesh.updateWorldMatrix(true, false); mesh.matrixWorld.decompose(_p, _q, _s);
      const b = g.boundingBox, S = [_s.x, _s.y, _s.z];
      min = [b.min.x, b.min.y, b.min.z].map((x, i) => x * S[i]); max = [b.max.x, b.max.y, b.max.z].map((x, i) => x * S[i]);
    } else {
      const fore = fig['fore' + k], a = fig.spec?.arm; if (!fore?.isObject3D || !a?.size) return null;
      fore.updateWorldMatrix(true, false); fore.matrixWorld.decompose(_p, _q, _s);
      const below = a.size[1] * (1 - (a.joint ?? .5)), w = a.size[0], d = a.size[2], S = [_s.x, _s.y, _s.z];
      min = [-w / 2, -below, -d / 2].map((x, i) => x * S[i]); max = [w / 2, -below + Math.max(w, d), d / 2].map((x, i) => x * S[i]);
    }
    const F = new M().compose(_p.clone(), _q.clone(), new V(1, 1, 1));
    return { inv: F.clone().invert(), min, max, h: max.map((x, i) => (x - min[i]) / 2), c: max.map((x, i) => (x + min[i]) / 2), at: _p.toArray().map(r3), size: max.map((x, i) => r3(x - min[i])) };
  }
  // ---- distances in the fist's frame
  const boxD2 = (x, y, z, B) => { const dx = Math.max(B.min[0] - x, 0, x - B.max[0]), dy = Math.max(B.min[1] - y, 0, y - B.max[1]), dz = Math.max(B.min[2] - z, 0, z - B.max[2]); return dx * dx + dy * dy + dz * dz; };
  const segD2 = (a, b, B) => { // the squared distance to a box is convex along a segment: a ternary search finds its least
    let lo = 0, hi = 1; const f = t => boxD2(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, B);
    for (let i = 0; i < 32; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (f(m1) <= f(m2)) hi = m2; else lo = m1; }
    return Math.min(f(0), f(1), f((lo + hi) / 2));
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ptTriD2 = (p, a, b, c) => { // Ericson, Real-Time Collision Detection 5.1.5
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); let q;
    if (d1 <= 0 && d2 <= 0) q = a;
    else { const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
      if (d3 >= 0 && d4 <= d3) q = b;
      else { const vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
        else { const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
          if (d6 >= 0 && d5 <= d6) q = c;
          else { const vb = d5 * d2 - d1 * d6;
            if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
            else { const va = d3 * d6 - d5 * d4;
              if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
              else { const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]; } } } } } }
    const d = sub(p, q); return dot(d, d);
  };
  const triHitsBox = (a, b, c, B) => { // Akenine-Moller's separating axes: the box's three, the triangle's normal, the nine crosses
    const v0 = sub(a, B.c), v1 = sub(b, B.c), v2 = sub(c, B.c), h = B.h, e = [sub(v1, v0), sub(v2, v1), sub(v0, v2)];
    for (let i = 0; i < 3; i++) if (Math.min(v0[i], v1[i], v2[i]) > h[i] || Math.max(v0[i], v1[i], v2[i]) < -h[i]) return false;
    const n = cross(e[0], e[1]), r = h[0] * Math.abs(n[0]) + h[1] * Math.abs(n[1]) + h[2] * Math.abs(n[2]); if (Math.abs(dot(n, v0)) > r) return false;
    for (const ed of e) for (let i = 0; i < 3; i++) {
      const ax = i === 0 ? [0, -ed[2], ed[1]] : i === 1 ? [ed[2], 0, -ed[0]] : [-ed[1], ed[0], 0];
      const p0 = dot(ax, v0), p1 = dot(ax, v1), p2 = dot(ax, v2), rr = h[0] * Math.abs(ax[0]) + h[1] * Math.abs(ax[1]) + h[2] * Math.abs(ax[2]);
      if (Math.min(p0, p1, p2) > rr || Math.max(p0, p1, p2) < -rr) return false;
    }
    return true;
  };
  const corners = B => { const o = []; for (const x of [B.min[0], B.max[0]]) for (const y of [B.min[1], B.max[1]]) for (const z of [B.min[2], B.max[2]]) o.push([x, y, z]); return o; };
  // ---- the least gap from a thing's shown triangles to a fist (0 when one meets it)
  function gapTo(prop, B) {
    let best = Infinity; const C = corners(B);
    prop.updateWorldMatrix(true, true);
    prop.traverse(o => {
      if (best === 0 || !o.isMesh || o.isInstancedMesh || !shown(o)) return;
      const g = o.geometry, pos = g?.attributes?.position; if (!pos) return;
      _A.multiplyMatrices(B.inv, o.matrixWorld);
      // the mesh's own box, in the fist's frame: no triangle of it is nearer than that box is
      if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox; let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { _v.set(x, y, z).applyMatrix4(_A); const q = [_v.x, _v.y, _v.z]; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i]); hi[i] = Math.max(hi[i], q[i]); } }
      const ax = [0, 1, 2].map(i => Math.max(B.min[i] - hi[i], 0, lo[i] - B.max[i])); if (dot(ax, ax) >= best * best) return;
      const skin = o.isSkinnedMesh || !!g.morphAttributes?.position;
      const P = new Float64Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        if (skin) { o.getVertexPosition(i, _v); _v.applyMatrix4(_A); } else _v.fromBufferAttribute(pos, i).applyMatrix4(_A);
        P[3 * i] = _v.x; P[3 * i + 1] = _v.y; P[3 * i + 2] = _v.z;
      }
      const idx = g.index, n = idx ? idx.count : pos.count, at = i => { const j = idx ? idx.getX(i) : i; return [P[3 * j], P[3 * j + 1], P[3 * j + 2]]; };
      for (let i = 0; i + 2 < n && best > 0; i += 3) {
        const a = at(i), b = at(i + 1), c = at(i + 2);
        const tl = [0, 1, 2].map(k => Math.max(B.min[k] - Math.max(a[k], b[k], c[k]), 0, Math.min(a[k], b[k], c[k]) - B.max[k]));
        if (dot(tl, tl) >= best * best) continue;
        if (triHitsBox(a, b, c, B)) { best = 0; break; }
        let d2 = Math.min(segD2(a, b, B), segD2(b, c, B), segD2(c, a, B));
        for (const p of C) d2 = Math.min(d2, ptTriD2(p, a, b, c));
        best = Math.min(best, Math.sqrt(d2));
      }
    });
    return best;
  }
  const nameOf = (fig, prop) => Object.entries(fig.props ?? {}).find(([, v]) => v === prop)?.[0] ?? (prop.userData?.item || prop.name || (() => { let m = null; prop.traverse(o => { if (!m && o.isMesh && o.name) m = o.name; }); return m; })() || 'a held thing');
  const hasMesh = o => { let y = false; o.traverse(x => { if (!y && x.isMesh && shown(x)) y = true; }); return y; };
  const things = [], fists = new Map();
  const fist = (fig, k) => { const key = fig.uuid + k; if (!fists.has(key)) fists.set(key, fistOf(fig, k)); return fists.get(key); };
  for (const fig of list) {
    if (!shown(fig)) continue;
    for (const k of ['R', 'L']) {
      const grip = fig['hand' + k]; if (!grip?.isObject3D) continue;
      for (const prop of grip.children) {
        if (!shown(prop) || !hasMesh(prop)) continue;
        const B = fist(fig, k); if (!B) continue;
        const gap = gapTo(prop, B);
        things.push({ who: fig.name, hand: k, name: nameOf(fig, prop), item: prop.userData?.item ?? '', how: 'grip', gap: Number.isFinite(gap) ? r3(gap) : null, exempt: prop.userData?.floats ?? null, fist: B.size, at: B.at });
      }
    }
  }
  // ---- things placed in the world that say whose fist they are in; and (notes) small things by a fist that say nothing
  if (scene?.isObject3D) {
    const figSet = new Set(list), byName = new Map(list.map(f => [f.name, f]));
    const declared = []; scene.traverse(o => { if (o.userData?.heldBy) declared.push(o); });
    for (const prop of declared) {
      const hb = prop.userData.heldBy, fig = hb.fig?.isObject3D ? hb.fig : byName.get(hb.fig ?? hb.who), k = hb.hand === 'L' ? 'L' : 'R';
      if (!fig || !figSet.has(fig) || !shown(fig) || !shown(prop) || !hasMesh(prop)) continue;
      const B = fist(fig, k); if (!B) continue;
      const gap = gapTo(prop, B);
      things.push({ who: fig.name, hand: k, name: prop.userData.item || prop.name || 'a thing in the world', item: prop.userData.item ?? '', how: 'declared', gap: Number.isFinite(gap) ? r3(gap) : null, exempt: prop.userData.floats ?? null, fist: B.size, at: B.at });
    }
    if (notes) {
      const out = [], live = list.filter(shown).flatMap(fig => ['R', 'L'].map(k => [fig, k, fist(fig, k)]).filter(x => x[2]));
      for (const c of scene.children) {
        if (figSet.has(c) || !shown(c) || c.userData?.heldBy || c.isLight || c.isCamera || !hasMesh(c)) continue;
        // its world box, from its shown meshes' own boxes (a figure's subtree, a horse with its rider, a set: too big or skipped)
        let inFig = false; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        c.updateWorldMatrix(true, true);
        c.traverse(o => {
          if (inFig) return; if (figSet.has(o) || o.handR) { inFig = true; return; }
          if (!o.isMesh || !shown(o) || !o.geometry?.attributes?.position) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox;
          for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { _v.set(x, y, z).applyMatrix4(o.matrixWorld); const q = [_v.x, _v.y, _v.z]; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i]); hi[i] = Math.max(hi[i], q[i]); } }
        });
        if (inFig || !(hi[0] >= lo[0]) || Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) > 1.5) continue;
        for (const [fig, k, B] of live) {
          const d = [0, 1, 2].map(i => Math.max(lo[i] - B.at[i], 0, B.at[i] - hi[i])); if (Math.hypot(...d) > near + .25) continue;
          const gap = gapTo(c, B); if (gap <= near) out.push({ who: fig.name, hand: k, name: c.userData?.item || c.name || 'a thing of the world', gap: r3(gap) });
        }
      }
      return { things, notes: out };
    }
  }
  return { things, notes: [] };
}
