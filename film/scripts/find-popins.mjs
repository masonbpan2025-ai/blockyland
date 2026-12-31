#!/usr/bin/env node
// Figures that vanish or pop in (the user on The Age of Broken Blocks, episode 2, 2026-12-14: "Some soldiers just
// disappeared ... why do you make it disappear instead of keeping it there?"; "there are way too many cavalry and soldier
// randomly appearing and disappearing issues here. You need to come up with a systematic solution for this issue").
// Any clip, no hook in the clip: it steps the page frame by frame and compares what is DRAWN in one frame with the next.
//
//   node film/scripts/on-bundle.mjs <bundle> film/scripts/find-popins.mjs <page.html> --nodraw [--from=s] [--to=s]
//        [--out=<dir>] [--pairs=4] [--pair-at=t,..] [--edge=.06] [--far=90] [--near=1] [--tol=.6] [--min-parts=5] [--all]
//   (on the page's sources: node film/scripts/find-popins.mjs <page.html> --nodraw ...). Start it as a detached job.
//
// Each frame (pilot.renderFrame(t), posed and not drawn with --nodraw) it collects what the lens would draw:
//   - every figure Object3D (a cast member, anything with hips and a head, a horse: isHorse), by uuid, at its hips (across a cut also its head, chest and limbs), when
//     it and all its parents are visible and at least one of its meshes is on the camera's layers (or the compact layer);
//   - every instance of every InstancedMesh (count, not zero-scaled: cineCrowd's hidden prop), at its matrix's position,
//     unless three.js would cull the whole mesh (frustumCulled with a bounding sphere outside the lens: a stale sphere
//     hides a whole crowd as surely as a per-shot table).
// Inside a shot (no cut, the lens not jumping), each mesh's instances are matched to the next frame's, the nearest within
// a distance (`--tol`, 0.6 m; once a point's speed is known, 0.25 m + 0.75 x its last step: a galloping horse); a figure
// by its uuid. A point in the frame (`--edge` from its edge, `--near` m to `--far` m in front of the lens) with no partner
// in the next frame is a VANISH; the reverse is a POP-IN; a figure that moves more than the distance in one frame is a
// JUMP. A vanish with a pop-in of another mesh or figure at the same place in the same frame is a hand-off (a crowd copy
// replaced by a kit figure, a face changing expression) and is not reported. The points left are grouped by place (0.9 m):
// a group with a figure, or with --min-parts (5) different meshes (a crowd man is 8-15 parts, a horse 7), is a man; less is a small thing (a weapon laid down is 3)
// (an arrow, a dropped sword), counted, listed with --all; so is a man who stays while a few of his parts go (PARTS-GONE: in
// the frame he is said to be gone from, 3 parts and half as many as before are still drawn within 0.7 m: his hands hidden).
// Across a cut it compares places: a man drawn where both shots' lenses see (inside both frames) and nothing drawn there
// in the other shot's first or last frame is a CUT-VANISH or a CUT-POP-IN. A man hidden from the lens that should see him
// behind a solid block of the voxel world, or behind a nearer body (a figure's part, or parts of two crowd meshes, within
// 0.3 m of the line of sight), is marked `behind blocks` / `behind a body`, listed and not counted. A vanish followed by a pop-in at the same place
// within 5 frames is a BLINK.
// Between shots that are not neighbours (episode 3 B-20: a wide drew a hole where a close shot's left-out men belonged): the men who stand still through
// a shot's last frame are kept, and a later shot whose lens sees their place and draws nobody within 1.2 m on its first frame has a HOLE. A man may
// have walked off between the two, so judge each; --no-holes leaves them out. The sweep runs to the end tick itself, where the player stops.
// Prints one line per event (time, shot, kind, men, where, what), writes <out>/popins.json and, with --pairs=K, frame pairs
// (<out>/pair-NN.jpg: the frame before and after, the place circled) for the K worst. Exit 0 clean, 1 found, 2 failed.
// What is not a fault (judge each): a man walking out of the frame's edge (not reported: his point leaves the frame), a
// body hidden behind another or behind a mesh wall (not known here), a cut to another place (nothing seen in both).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { clipQuery, drawQuery } from './clipQuery.mjs';

const argv = process.argv.slice(2), [page_] = argv.filter(a => !a.startsWith('--'));
const opt = (k, d) => argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
if (!page_) { console.error('usage: node film/scripts/find-popins.mjs <page.html> [--nodraw] [--from=s] [--to=s] [--out=dir] [--pairs=6] [--all]'); process.exit(2); }
const O = { from: +opt('from', 0), to: opt('to') == null ? null : +opt('to'), edge: +opt('edge', .06), far: +opt('far', 90), minDepth: +opt('near', 1),
  tol: +opt('tol', .6), minParts: +opt('min-parts', 5), all: argv.includes('--all'), holes: !argv.includes('--no-holes'), pairs: +opt('pairs', 4), pairAt: (opt('pair-at') ?? '').split(',').filter(Boolean).map(Number) };
const OUT = path.resolve(opt('out', path.join('outputs', 'film-checks', 'popins', path.basename(page_, '.html'))));
const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);

// opaque full blocks of the game (src/blocks.js), for `behind blocks`
const { BLOCK_DEFS } = await import(pathToFileURL(path.resolve('src', 'blocks.js')).href);
const PARTIAL = /slab|stair|fence|wall|pane|door|trapdoor|carpet|snowLayer|chain|rod|sign|banner|button|pressurePlate|rail|bed|flowerPot|candle|head|torch|fan|crop|leaves|liquid|plant|portal/;
O.opaque = Object.entries(BLOCK_DEFS).filter(([, d]) => d && d.solid !== false && !d.transparent && (!d.shape || d.shape === 'cube') && !d.model
  && !Object.keys(d).some(k => PARTIAL.test(k) && d[k] === true) && !/glass|leaves|ice|bars/i.test(d.name ?? '')).map(([id]) => +id);

// ------------------------------------------------------------------------------------------------- in the page
function install(O) {
  const P = window.pilot, cam = P.camera, scene = P.scene, TH = P.THREE;
  const castSet = new Set((Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D));
  const isFig = o => castSet.has(o) || o.isHorse === true || (o.hips?.isObject3D && o.head?.isObject3D);
  const world = P.debug?.stage?.world ?? P.stage?.world ?? null, opaque = new Set(O.opaque);
  const shots = P.shots(), fps = P.story.fps ?? 30;
  const shotAt = t => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].at - 1e-6) k = i; return k; };
  const labels = new Map(); let groups = 0;
  const label = o => {
    if (labels.has(o.uuid)) return labels.get(o.uuid);
    let last = null, k = 0;                                 // consecutive instanced meshes of one capacity: one crowd (cineCrowd adds its parts, then its faces)
    scene.traverse(m => { if (!m.isInstancedMesh) return; const cap = m.instanceMatrix.count;
      if (!last || last.cap !== cap || last.parent !== m.parent) { last = { g: ++groups, cap, parent: m.parent }; k = 0; }
      if (!labels.has(m.uuid)) labels.set(m.uuid, `crowd${last.g}.${k} (cap ${cap}${m.name ? ' ' + m.name : ''})`); k++; });
    return labels.get(o.uuid) ?? `inst ${o.uuid.slice(0, 6)}`;
  };
  const PV = new TH.Matrix4(), FR = new TH.Frustum(), v = new TH.Vector3(), w = new TH.Vector3();
  function snap(t) {
    const r = P.renderFrame(t); scene.updateMatrixWorld(); cam.updateMatrixWorld();
    PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PV);
    const figs = new Map(), ims = new Map();
    (function walk(o, fig) {
      if (o.visible === false) return;
      if (o !== scene && isFig(o) && Math.abs(o.matrixWorld.determinant()) > 1e-9) { fig = o; figs.set(o.uuid, { o, drawn: false }); }
      if (o.isMesh && (o.layers.test(cam.layers) || (o.layers.mask & (1 << 30)))) {
        if (o.isInstancedMesh) {
          if (o.count > 0 && (!o.frustumCulled || FR.intersectsObject(o))) {
            const n = o.count, a = o.instanceMatrix.array, W = o.matrixWorld.elements, pts = new Float32Array(n * 3); let k = 0;
            const id = W[0] === 1 && W[5] === 1 && W[10] === 1 && !W[12] && !W[13] && !W[14] && !W[1] && !W[2] && !W[4] && !W[6] && !W[8] && !W[9];
            for (let i = 0; i < n; i++) { const b = i * 16;
              if (!(a[b] * a[b] + a[b + 1] * a[b + 1] + a[b + 2] * a[b + 2] + a[b + 5] * a[b + 5] + a[b + 4] * a[b + 4] + a[b + 6] * a[b + 6] > 1e-8)) continue;
              const x = a[b + 12], y = a[b + 13], z = a[b + 14];
              if (id) { pts[k++] = x; pts[k++] = y; pts[k++] = z; } else { pts[k++] = W[0] * x + W[4] * y + W[8] * z + W[12]; pts[k++] = W[1] * x + W[5] * y + W[9] * z + W[13]; pts[k++] = W[2] * x + W[6] * y + W[10] * z + W[14]; }
            }
            if (k) ims.set(o.uuid, { pts: pts.subarray(0, k), label: label(o) });
          }
        } else if (fig) figs.get(fig.uuid).drawn = true;
      }
      for (const c of o.children) walk(c, fig);
    })(scene, null);
    const F = [];
    for (const [id, f] of figs) if (f.drawn) { const o = f.o, pts = []; for (const b of [o, o.chest ?? o.torso, o.head, o.armL, o.armR, o.legL, o.legR, ...(Array.isArray(o.legs) ? o.legs : [])]) if (b?.isObject3D) { b.getWorldPosition(w); pts.push(w.x, w.y, w.z); }
      if (o.head?.isObject3D) { o.head.localToWorld(w.set(0, (o.spec?.head?.size?.[1] ?? .5) / 2, 0)); pts.push(w.x, w.y, w.z); }   // (the middle of the head, not its pivot at the neck: a face filling the frame covers what is behind it)
      (o.hips ?? o.torso ?? o).getWorldPosition(v); F.push({ id, x: v.x, y: v.y, z: v.z, pts, label: o.name || (o.isHorse ? 'horse' : 'figure') }); }
    return { t, shot: shotAt(t), pv: PV.elements.slice(), pos: cam.position.toArray(), dir: cam.getWorldDirection(v).toArray(), figs: F, ims, vel: new Map(), fvel: new Map() };
  }
  const view = (s, x, y, z) => { const e = s.pv, w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w < O.minDepth || w > O.far) return null;
    const nx = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w, ny = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w;
    return Math.abs(nx) <= 1 - O.edge && Math.abs(ny) <= 1 - O.edge ? [+nx.toFixed(3), +ny.toFixed(3), +w.toFixed(1)] : null; };
  const grid = (pts, c = 1) => { const g = new Map(); for (let i = 0; i < pts.length / 3; i++) { const k = Math.floor(pts[3 * i] / c) * 100003 + Math.floor(pts[3 * i + 2] / c); (g.get(k) ?? g.set(k, []).get(k)).push(i); } return g; };
  const near = (g, pts, x, y, z, tol, used, c = 1) => { let best = -1, bd = tol * tol; const r = Math.ceil(tol / c), cx = Math.floor(x / c), cz = Math.floor(z / c);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const q of g.get((cx + i) * 100003 + cz + j) ?? []) { if (used?.[q]) continue;
      const dx = pts[3 * q] - x, dy = pts[3 * q + 1] - y, dz = pts[3 * q + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = q; } }
    return best; };
  const hidden = (s, x, y, z) => { if (!world?.getVoxel) return false; const [cx, cy, cz] = s.pos, dx = x - cx, dy = y + .5 - cy, dz = z - cz, L = Math.hypot(dx, dy, dz);
    for (let d = .5; d < L - .7; d += .25) { const id = world.getVoxel(Math.floor(cx + dx * d / L), Math.floor(cy + dy * d / L), Math.floor(cz + dz * d / L)); if (id && opaque.has(id)) return true; } return false; };
  const covered = (s, x, y, z) => { const [cx, cy, cz] = s.pos, px = x - cx, py = y - cy, pz = z - cz, dp = Math.hypot(px, py, pz);
    const on = (qx, qy, qz, r) => { const ux = qx - cx, uy = qy - cy, uz = qz - cz, dq = Math.hypot(ux, uy, uz); return dq > .2 && dq < dp - 1 && (px * ux + py * uy + pz * uz) / (dp * dq) > Math.cos(Math.atan(r / dq)); };
    for (const f of s.figs) for (let i = 0; i < f.pts.length; i += 3) if (on(f.pts[i], f.pts[i + 1], f.pts[i + 2], .3)) return true;
    let n = 0; const ms = new Set(); for (const [id, M] of s.ims) for (let i = 0; i < M.pts.length; i += 3) if (on(M.pts[i], M.pts[i + 1], M.pts[i + 2], .25)) { n++; ms.add(id); if (n >= 3 && ms.size >= 2) return true; }
    return false; };
  // the points of the frame after `a`, matched mesh by mesh; returns the candidates of each kind
  function within(a, b) {
    const V = [], N = [];
    for (const [id, A] of a.ims) {
      const B = b.ims.get(id), va = a.vel.get(id), pa = A.pts;
      if (!B) { for (let i = 0; i < pa.length / 3; i++) { const w = view(a, pa[3 * i], pa[3 * i + 1], pa[3 * i + 2]); if (w) V.push({ x: pa[3 * i], y: pa[3 * i + 1], z: pa[3 * i + 2], what: A.label, mesh: id, ndc: w }); } continue; }
      const pb = B.pts, g = grid(pb), used = new Uint8Array(pb.length / 3), vb = new Float32Array(pb.length).fill(NaN);
      for (let i = 0; i < pa.length / 3; i++) {
        const x = pa[3 * i], y = pa[3 * i + 1], z = pa[3 * i + 2], ux = va?.[3 * i], known = ux === ux && va;
        const sp = known ? Math.hypot(va[3 * i], va[3 * i + 1], va[3 * i + 2]) : 0, tol = known ? Math.min(3, .25 + .75 * sp) : O.tol;
        const px = known ? x + va[3 * i] : x, py = known ? y + va[3 * i + 1] : y, pz = known ? z + va[3 * i + 2] : z;
        const j = near(g, pb, px, py, pz, tol, used);
        if (j >= 0) { used[j] = 1; vb[3 * j] = pb[3 * j] - x; vb[3 * j + 1] = pb[3 * j + 1] - y; vb[3 * j + 2] = pb[3 * j + 2] - z; continue; }
        const w = view(a, x, y, z); if (w) V.push({ x, y, z, what: A.label, mesh: id, ndc: w });
      }
      b.vel.set(id, vb);
      for (let j = 0; j < pb.length / 3; j++) if (!used[j]) { const w = view(b, pb[3 * j], pb[3 * j + 1], pb[3 * j + 2]); if (w) N.push({ x: pb[3 * j], y: pb[3 * j + 1], z: pb[3 * j + 2], what: B.label, mesh: id, ndc: w }); }
    }
    for (const [id, B] of b.ims) if (!a.ims.has(id)) { const pb = B.pts; for (let j = 0; j < pb.length / 3; j++) { const w = view(b, pb[3 * j], pb[3 * j + 1], pb[3 * j + 2]); if (w) N.push({ x: pb[3 * j], y: pb[3 * j + 1], z: pb[3 * j + 2], what: B.label, mesh: id, ndc: w }); } }
    const fb = new Map(b.figs.map(f => [f.id, f]));
    for (const f of a.figs) {
      const g = fb.get(f.id), fv = a.fvel.get(f.id), tol = fv ? Math.min(3, Math.max(.5, .25 + .75 * Math.hypot(...fv))) : Math.max(O.tol, .8);
      if (g) { b.fvel.set(f.id, [g.x - f.x, g.y - f.y, g.z - f.z]); const e = fv ?? [0, 0, 0]; if (Math.hypot(g.x - f.x - e[0], g.y - f.y - e[1], g.z - f.z - e[2]) <= tol) continue;
        const w = view(a, f.x, f.y, f.z), w2 = view(b, g.x, g.y, g.z); if (w || w2) V.push({ x: f.x, y: f.y, z: f.z, what: f.label, fig: f.id, jump: true, to: [g.x, g.y, g.z].map(q => +q.toFixed(2)), ndc: w ?? w2 }); continue; }
      const w = view(a, f.x, f.y, f.z); if (w) V.push({ x: f.x, y: f.y, z: f.z, what: f.label, fig: f.id, ndc: w });
    }
    const fa = new Set(a.figs.map(f => f.id));
    for (const g of b.figs) if (!fa.has(g.id)) { const w = view(b, g.x, g.y, g.z); if (w) N.push({ x: g.x, y: g.y, z: g.z, what: g.label, fig: g.id, ndc: w }); }
    // a hand-off: a vanish and a pop-in of ANOTHER mesh or figure at the same place in the same frame
    const key = p => p.mesh ?? p.fig, gn = grid(Float32Array.from(N.flatMap(p => [p.x, p.y, p.z]))), gv = grid(Float32Array.from(V.flatMap(p => [p.x, p.y, p.z])));
    const off = (p, L, g) => { const r = 1, cx = Math.floor(p.x), cz = Math.floor(p.z); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const q of g.get((cx + i) * 100003 + cz + j) ?? []) { const o = L[q];
      if (key(o) !== key(p) && Math.hypot(o.x - p.x, o.z - p.z) < 1 && Math.abs(o.y - p.y) < 2.5) return true; } return false; };
    return { V: V.filter(p => p.jump || !off(p, N, gn)), N: N.filter(p => !off(p, V, gv)) };
  }
  // across a cut: places seen by both lenses
  function across(a, b) {
    const all = s => { const L = []; for (const [, M] of s.ims) for (let i = 0; i < M.pts.length / 3; i++) L.push(M.pts[3 * i], M.pts[3 * i + 1], M.pts[3 * i + 2]); for (const f of s.figs) L.push(f.x, f.y, f.z, ...f.pts); return Float32Array.from(L); };
    const what = s => { const L = []; for (const [id, M] of s.ims) for (let i = 0; i < M.pts.length / 3; i++) L.push([M.label, id]); for (const f of s.figs) for (let k = 0; k <= f.pts.length / 3; k++) L.push([f.label, null, f.id]); return L; };
    const pa = all(a), pb = all(b), ga = grid(pa), gb = grid(pb), wa = what(a), wb = what(b), V = [], N = [];
    for (let i = 0; i < pa.length / 3; i++) { const x = pa[3 * i], y = pa[3 * i + 1], z = pa[3 * i + 2], w = view(a, x, y, z); if (!w || !view(b, x, y, z)) continue;
      if (near(gb, pb, x, y, z, O.tol) < 0) V.push({ x, y, z, what: wa[i][0], mesh: wa[i][1], fig: wa[i][2], ndc: w, ndc2: view(b, x, y, z) }); }
    for (let i = 0; i < pb.length / 3; i++) { const x = pb[3 * i], y = pb[3 * i + 1], z = pb[3 * i + 2], w = view(b, x, y, z); if (!w || !view(a, x, y, z)) continue;
      if (near(ga, pa, x, y, z, O.tol) < 0) N.push({ x, y, z, what: wb[i][0], mesh: wb[i][1], fig: wb[i][2], ndc: w, ndc2: view(a, x, y, z) }); }
    return { V, N };
  }
  // groups of points by place: one group a man (or a thing)
  function groupsOf(L, kind, a, b, judge) {
    const par = L.map((_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
    const g = grid(Float32Array.from(L.flatMap(p => [p.x, p.y, p.z])));
    L.forEach((p, i) => { const cx = Math.floor(p.x), cz = Math.floor(p.z); for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const q of g.get((cx + u) * 100003 + cz + w) ?? [])
      if (q > i && Math.hypot(L[q].x - p.x, L[q].z - p.z) < .9 && Math.abs(L[q].y - p.y) < 2.5) par[find(q)] = find(i); });
    const by = new Map(); L.forEach((p, i) => (by.get(find(i)) ?? by.set(find(i), []).get(find(i))).push(p));
    // (a man who stays while some of his parts go, his hands and weapon hidden: in the frame where he is said to be gone, at least 3 parts, and half as many
    //  as where he is whole, are still drawn within 0.7 m of the place)
    const within_ = kind === 'vanish' || kind === 'pop-in', G = new Map();
    const round = (s, x, y, z) => { let e = G.get(s); if (!e) { const L2 = []; for (const [, M] of s.ims) for (let i = 0; i < M.pts.length; i++) L2.push(M.pts[i]); const p = Float32Array.from(L2); G.set(s, e = { p, g: grid(p) }); } let n = 0;
      for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const q of e.g.get((Math.floor(x) + u) * 100003 + Math.floor(z) + w) ?? []) if (Math.hypot(e.p[3 * q] - x, e.p[3 * q + 1] - y, e.p[3 * q + 2] - z) < .7) n++; return n; };
    return [...by.values()].map(ps => {
      let partial = false; const parts = new Set(ps.map(p => p.mesh ?? p.fig)).size, fig = ps.find(p => p.fig), c = ['x', 'y', 'z'].map(k => +(ps.reduce((s, p) => s + p[k], 0) / ps.length).toFixed(2));
      if (within_ && !fig && parts >= O.minParts) { const [gone, whole] = kind === 'vanish' ? [b, a] : [a, b], left = round(gone, ...c); partial = left >= 3 && left >= .5 * round(whole, ...c); }
      const ex = c[1] + (fig ? 0 : .3), eye = judge === 'b' ? b : a;
      const proj = s => { const e = s.pv, [x, y, z] = c, w = e[3] * x + e[7] * y + e[11] * z + e[15]; return w > .1 ? [+((e[0] * x + e[4] * y + e[8] * z + e[12]) / w).toFixed(3), +((e[1] * x + e[5] * y + e[9] * z + e[13]) / w).toFixed(3), +w.toFixed(1)] : null; };
      return { kind: fig?.jump ? 'jump' : partial ? (kind === 'vanish' ? 'parts-gone' : 'parts-in') : kind, t: a.t, t2: b.t, shot: shots[a.shot]?.name, shot2: shots[b.shot]?.name, at: c, parts, man: !partial && (!!fig || parts >= O.minParts),
        who: fig ? fig.what : [...new Set(ps.map(p => p.what.replace(/\.\d+ \(/, ' (')))].join(', '), what: [...new Set(ps.map(p => p.what))].slice(0, 6), to: fig?.to,
        behind: hidden(eye, c[0], ex, c[2]) ? 'blocks' : covered(eye, c[0], ex, c[2]) ? 'a body' : false, ndcA: proj(a), ndcB: proj(b), depth: proj(eye)?.[2] ?? null };
    });
  }
  // the men standing still at the end of each shot, for the later shots that see their place
  const stood = []; let held = null;
  const keepStill = (a, b, k) => { const pa = [], g = []; for (const [id, M] of b.ims) { const A = a.ims.get(id); if (!A) continue; const ga = grid(A.pts); for (let i = 0; i < M.pts.length; i += 3) { const x = M.pts[i], y = M.pts[i + 1], z = M.pts[i + 2]; if (near(ga, A.pts, x, y, z, .02) >= 0 && view(b, x, y, z)) g.push({ x, y, z, what: M.label, mesh: id }); } }
    for (const p of g) pa.push(p); stood.push({ shot: k, snap: b, pts: pa }); };
  const holes = cur => { const all = []; for (const [, M] of cur.ims) for (const c of M.pts) all.push(c); for (const f of cur.figs) all.push(f.x, f.y, f.z, ...f.pts); const pc = Float32Array.from(all), gc = grid(pc), out = [];
    const any = p => { const cx = Math.floor(p.x), cz = Math.floor(p.z); for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) for (const q of gc.get((cx + u) * 100003 + cz + w) ?? []) if (Math.hypot(pc[3 * q] - p.x, pc[3 * q + 2] - p.z) < 1.2 && Math.abs(pc[3 * q + 1] - p.y) < 2.5) return true; return false; };
    for (const s of stood) { if (s.shot >= cur.shot - 1) continue; const L = s.pts.filter(p => view(cur, p.x, p.y, p.z) && !any(p)); if (L.length) out.push(...groupsOf(L, 'hole', s.snap, cur, 'b')); }
    return out; };
  let prev = null;
  window.__popins = {
    info: () => ({ fps, duration: P.story.duration, shots, world: !!world?.getVoxel, cast: castSet.size }),
    run(from, to) {
      const out = []; let frames = 0;
      for (let f = Math.round(from * fps); f <= Math.round(to * fps); f++) {
        const t = +(f / fps).toFixed(5), cur = snap(t); frames++;
        if (O.holes) { if (prev && held && cur.shot !== prev.shot) { keepStill(held, prev, prev.shot); out.push(...holes(cur)); } held = prev && prev.shot === cur.shot ? prev : null; }
        if (prev && Math.abs(cur.t - prev.t - 1 / fps) < 1e-4) {
          const turn = Math.acos(Math.max(-1, Math.min(1, cur.dir[0] * prev.dir[0] + cur.dir[1] * prev.dir[1] + cur.dir[2] * prev.dir[2]))) * 180 / Math.PI;
          const cut = cur.shot !== prev.shot || Math.hypot(cur.pos[0] - prev.pos[0], cur.pos[1] - prev.pos[1], cur.pos[2] - prev.pos[2]) > 2.5 || turn > 25;
          const r = cut ? across(prev, cur) : within(prev, cur);
          out.push(...groupsOf(r.V, cut ? 'cut-vanish' : 'vanish', prev, cur, cut ? 'b' : 'a'), ...groupsOf(r.N, cut ? 'cut-pop-in' : 'pop-in', prev, cur, cut ? 'a' : 'b'));
        }
        prev = cur;
      }
      return { out, frames };
    },
  };
}

// ------------------------------------------------------------------------------------------------- the run
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let events = [], info, frames = 0, code = 2, sweepS = 0;
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}${drawQuery()}export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame && window.pilot?.scene && window.pilot?.camera, null, { timeout: 900000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  await page.evaluate(`(${install.toString()})(${JSON.stringify(O)})`);
  info = await page.evaluate(() => window.__popins.info());
  const to = Math.min(O.to ?? Infinity, info.duration), s0 = Date.now();
  console.log(`[popins] ${page_}: ready after ${secs()} s; ${info.shots.length} shots, ${info.duration.toFixed(2)} s at ${info.fps} fps, ${info.cast} in the cast${info.world ? '' : ', no voxel world (no `behind blocks`)'}`);
  for (let a = O.from; a < to - 1e-6 || a === O.from; a += 5) {
    const r = await page.evaluate(([x, y]) => window.__popins.run(x, y), [a, a + 5 > to - 1e-6 ? to : a + 5 - 1 / info.fps]);
    events.push(...r.out); frames += r.frames;
    console.log(`[popins] ${Math.min(to, a + 5).toFixed(1)} / ${to.toFixed(1)} s swept (${frames} frames, ${((Date.now() - s0) / 1000).toFixed(0)} s); ${events.filter(e => e.man).length} men so far`);
  }
  sweepS = (Date.now() - s0) / 1000;
  // blinks: a vanish and a pop-in at one place within 5 frames
  const F = 1 / info.fps;
  for (const e of events) if (e.kind === 'vanish' && !e.blink) {
    const back = events.find(q => q.kind === 'pop-in' && !q.blink && q.t >= e.t2 - 1e-4 && q.t - e.t <= 5 * F + 1e-4 && Math.hypot(q.at[0] - e.at[0], q.at[2] - e.at[2]) < 1.2);
    if (back) { e.kind = 'blink'; e.frames = Math.round((back.t2 - e.t2) / F); back.blink = true; }
  }
  events = events.filter(e => !e.blink).sort((x, y) => x.t - y.t);
  const men = events.filter(e => e.man), small = events.filter(e => !e.man);
  // one line per frame and kind: a whole crowd switched off at once is one line
  const lines = new Map();
  for (const e of (O.all ? events : men)) { const k = `${e.t}|${e.kind}|${e.behind}`; (lines.get(k) ?? lines.set(k, []).get(k)).push(e); }
  for (const [, es] of lines) {
    const e = es[0], near_ = es.reduce((m, q) => (q.depth ?? 1e9) < (m.depth ?? 1e9) ? q : m, e);
    console.log(`  ${mmss(e.t)}${/^cut|hole/.test(e.kind) ? ' | ' + mmss(e.t2) : ''}  ${e.kind.padEnd(10)} ${String(es.length).padStart(3)} ${es.every(q => q.man) ? 'man/men' : 'thing(s)'} in "${e.kind === 'pop-in' ? e.shot2 : e.shot}"${/^cut|hole/.test(e.kind) ? ` -> "${e.shot2}"` : ''}`
      + `${e.behind ? ` (behind ${e.behind})` : ''}: nearest at [${near_.at.join(', ')}] ${near_.depth ?? '?'} m from the lens, ${near_.who}${near_.to ? ` -> [${near_.to.join(', ')}]` : ''}${near_.frames ? `, gone ${near_.frames} frame(s)` : ''}`);
  }
  const count = k => men.filter(e => e.kind === k && !e.behind).length;
  console.log(`[popins] swept ${frames} frames in ${sweepS.toFixed(0)} s (${(sweepS * 1000 / Math.max(1, frames)).toFixed(0)} ms a frame); ready to done ${secs()} s`);
  console.log(`[popins] men: ${count('vanish')} vanish, ${count('pop-in')} pop-in, ${count('blink')} blink, ${count('jump')} jump, ${count('cut-vanish')} cut-vanish, ${count('cut-pop-in')} cut-pop-in, ${count('hole')} hole; ${men.filter(e => e.behind).length} more behind blocks or a nearer body; ${small.length} small thing(s)${O.all ? '' : ' (--all lists them)'}`);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, 'popins.json'), JSON.stringify({ page: page_, options: { ...O, opaque: undefined }, frames, sweepSeconds: +sweepS.toFixed(1), shots: info.shots, events }, null, 1));
  // frame pairs of the worst: men, in sight, nearest the lens, one a shot and kind
  // --pair-at=t,..: the frame at t and the next drawn side by side whatever was found (a place a fix is judged at: the cut where men went before)
  const asked = O.pairAt.map(t => { const f = Math.round(t * info.fps); return { kind: 'frame pair', t: f / info.fps, t2: (f + 1) / info.fps, shot: info.shots.findLast(s => f / info.fps >= s.at - 1e-6)?.name, shot2: info.shots.findLast(s => (f + 1) / info.fps >= s.at - 1e-6)?.name, who: 'as asked', at: [] }; });
  if ((O.pairs > 0 && men.length) || asked.length) {
    const sharp = (await import('sharp')).default, seen = new Set(), picks = [...asked];
    for (const e of [...men].filter(e => !e.behind).sort((x, y) => (x.depth ?? 99) - (y.depth ?? 99))) { if (picks.length - asked.length >= O.pairs) break; const k = `${e.shot}|${e.kind}`; if (seen.has(k)) continue; seen.add(k); picks.push(e); }
    for (const [i, e] of picks.entries()) {
      const a = Buffer.from(await page.evaluate(t => window.pilot.capture(t), e.t), 'base64'), b = Buffer.from(await page.evaluate(t => window.pilot.capture(t), e.t2), 'base64');
      const W = 960, H = 540, ring = n => (n ? `<circle cx="${((n[0] + 1) / 2 * W).toFixed(0)}" cy="${((1 - n[1]) / 2 * H).toFixed(0)}" r="${Math.max(18, Math.min(90, 900 / (n[2] || 10))).toFixed(0)}" fill="none" stroke="#ff2b2b" stroke-width="4"/>` : '');
      const head = `${e.kind}: ${mmss(e.t)} "${e.shot}" | ${mmss(e.t2)} "${e.shot2}"; ${e.who.slice(0, 70)} at [${e.at.join(', ')}]`.replace(/[<&>"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
      const svg = `<svg width="${2 * W}" height="${H + 40}" xmlns="http://www.w3.org/2000/svg"><rect width="${2 * W}" height="40" fill="#000"/><text x="10" y="28" font-family="Arial" font-size="22" fill="#ffe45c">${head}</text>`
        + `<g transform="translate(0,40)">${ring(e.ndcA)}</g><g transform="translate(${W},40)">${ring(e.ndcB)}</g></svg>`;
      const [ia, ib] = await Promise.all([sharp(a).resize(W, H).toBuffer(), sharp(b).resize(W, H).toBuffer()]);
      const file = path.join(OUT, `pair-${String(i + 1).padStart(2, '0')}.jpg`);
      await sharp({ create: { width: 2 * W, height: H + 40, channels: 3, background: '#000' } }).composite([{ input: ia, left: 0, top: 40 }, { input: ib, left: W, top: 40 }, { input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 82 }).toFile(file);
      console.log(`[popins] pair ${path.relative(process.cwd(), file)}: ${e.kind} ${mmss(e.t)} "${e.shot}"`);
    }
  }
  console.log(men.some(e => !e.behind) ? `${men.filter(e => !e.behind).length} man/men vanish or pop in` : 'clean');
  code = men.some(e => !e.behind) ? 1 : 0;
} catch (e) { console.error('[popins] failed:', e.message); code = 2; }
finally { await browser.close(); await server.close(); }
process.exit(code);
