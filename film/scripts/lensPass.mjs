// The lens and the bodies of every frame, posed and never drawn: the scout's JITTER, STOP and FROZEN
// (film/scripts/scout-shots.mjs) and the sweep's (film/scripts/grip-sweep.mjs) read it; src/cinema/cineJitter.js
// lensJitter and src/cinema/cineStill.js stillFound judge it.
//
// lensTrackInPage runs IN THE PAGE (page.evaluate(lensTrackInPage, { from, to, fps, still })): every frame from `from` to
// `to` (seconds; the whole film by default) posed with pilot.renderFrame(t), the page's renderer's render() made a no-op
// while it runs (a film on ?draw=off poses without drawing anyway; a Theater page at its Fast quality poses the frame at
// exactly t and draws it once, which is skipped). Read at each frame:
//   the lens  its place, its rotation (a quaternion), its vertical field of view, the shot the frame is in
//             (pilot.shots()), and the depth of the picture: the distance to the nearest shown figure of pilot.cast whose
//             chest is inside the view, 1.5 m or more off (the subject a travelling lens keeps still; null when none is);
//   the still (FROZEN; `still`, on by default) each shown figure of pilot.cast whose pose has not changed (every joint's
//             rotation within `rot` degrees, its place within `pos` m, of the frame its stillness began), in view (its
//             chest in the picture), its height in the picture (a share of the picture's height: head top, hips and feet),
//             and whether it lies (its hips tipped over 60 degrees, or userData.gait.lie); and the crowd's copies the
//             same way: every instanced mesh of the scene that moves at all in the pass and whose pieces are a body
//             part's size (0.06 to 1.5 m), each copy's piece unchanged (its matrix within the same limits), grouped by
//             the copy's index (one man's pieces share it) and nearness (1.2 m): 3 meshes or more still together are a
//             still man (wide: how far his pieces' middles spread across, tall: up; beast: the crowd's own word, cineCrowd.js modelCrowd's
//             userData.crowd, 'beast' for a horse's copy: a man and a horse are never one; src/cinema/cineStill.js tells a
//             horse from a man by it, or by wide and tall on a page without it). Runs of 10 frames
//             or more, cut at the shots, are returned: { who, from, to, frames, size, lying, at, hidden } (hidden: the set
//             stands between the lens and him at the run's first, middle and last frames; read for runs of 1 s or more).
//   the held  (HELD JITTER; `heldFn`: heldTracker.toString() of src/cinema/cineHeld.js, off without it) what every shown
//             figure of pilot.cast has in its hands, while it is in the picture: its rotation in the hand and against the
//             chest and its far end's place (src/cinema/cineJitter.js heldJitter judges it; out.held, and out.heldAllow:
//             the jumps the page means, pilot.heldAllow: [{ who, from, to, why }]).
// With it, what the judges need from the page: its blows (pilot.impacts(): an impactCam's shake follows them) and the
// other hits its impactCam is kicked by (pilot.shakes(): a volley's landings, a fall; the same { t, weight }), its scene
// clock (pilot.sceneTime(t): the scene's seconds at film time t, through slow motion and hit-stops; FROZEN counts a
// stillness's length on it), the
// stretches it declares hand-held (pilot.lensAllow: [{ from, to, why }]) and the people it declares still
// (pilot.stillAllow: [{ who, from, to, why }]: a corpse, a statue, a sleeper; who 'copies' for the crowd's).
export async function lensTrackInPage({ from = 0, to = null, fps = null, still = true, rot = .2, pos = .005, minSize = .06, minRun = 10, sampleMin = 1, heldFn = null } = {}) {
  const P = window.pilot, cam = P.camera ?? P.debug?.stage?.camera ?? P.stage?.camera;
  if (!cam || typeof P.renderFrame !== 'function') return { skipped: 'the page has no pilot.camera or pilot.renderFrame' };
  const R = P.renderer ?? P.debug?.stage?.renderer ?? P.stage?.renderer ?? null, FPS = fps ?? P.story?.fps ?? P.fps ?? 30;
  const dur = P.story?.duration ?? (P.shots?.() ?? []).at(-1)?.end ?? 0, shots = (P.shots?.() ?? []).map(s => ({ at: s.at, end: s.end, name: s.name }));
  const shotOf = t => { let k = -1; for (let i = 0; i < shots.length; i++) if (t >= shots[i].at - 1e-6) k = i; return k; };
  const out = { fps: FPS, duration: dur, shots, t: [], shot: [], pos: [], quat: [], fov: [], depth: [] };
  const sceneT = typeof P.sceneTime === 'function' ? P.sceneTime : null; if (sceneT) out.clock = [];   // (the scene's clock: slow motion and hit-stops)
  const V3 = cam.position.constructor, Q = cam.quaternion.constructor, scene = P.scene ?? P.debug?.stage?.scene ?? P.stage?.scene ?? null;
  const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const w = new V3(), u = new V3();
  // a point's place in the picture: { x, y } (-1..1) and whether it is in front of the lens and inside the frame
  const ndc = p => { u.copy(p).applyMatrix4(cam.matrixWorldInverse); const front = u.z < -cam.near; u.copy(p).project(cam); return { x: u.x, y: u.y, inside: front && Math.abs(u.x) <= 1 && Math.abs(u.y) <= 1 }; };
  const depthOf = p => {
    const d = [];
    for (const a of cast) { if (!shown(a)) continue; a.getWorldPosition(w); w.y += 1.1; if (ndc(w).inside) d.push(w.distanceTo(p)); }
    const far = d.filter(x => x >= 1.5); return far.length ? +Math.min(...far).toFixed(2) : null;
  };
  // ---- FROZEN: the cast's joints, and the crowd's instanced pieces
  const rotTol = Math.cos(rot * Math.PI / 360), runs = [], open = new Map();   // (rotTol: |dot| of two unit quaternions rot degrees apart)
  const mark = (key, k, ok, info) => {
    const r = open.get(key);
    if (ok) { if (r && r.k1 === k - 1) { r.k1 = k; r.size = Math.max(r.size, info.size); r.lying = r.lying && info.lying; if (info.wide !== undefined) { r.wide = Math.max(r.wide, info.wide); r.tall = Math.max(r.tall, info.tall); } } else { if (r) close(key); open.set(key, { ...info, k0: k, k1: k }); } }
    else if (r) close(key);
  };
  const close = key => { const r = open.get(key); open.delete(key); if (r && r.k1 - r.k0 + 1 >= minRun) runs.push({ who: r.who, ...(r.wide !== undefined ? { wide: r.wide, tall: r.tall } : {}), ...(r.beast !== undefined ? { beast: r.beast } : {}), from: +(r.k0 / FPS).toFixed(3), to: +(r.k1 / FPS).toFixed(3), frames: r.k1 - r.k0 + 1, size: +r.size.toFixed(3), lying: r.lying, at: r.at }); };
  const joints = new Map(), anchor = new Map();
  for (const a of cast) { const js = []; a.traverse(o => { if (o !== a && !o.isMesh && !o.isLine && !o.isPoints && !o.isLight && !o.isCamera) js.push(o); }); joints.set(a, js); }
  const figureStill = (a, k) => {
    a.getWorldPosition(w); const js = joints.get(a), qs = js.map(o => o.quaternion), an = anchor.get(a);
    let same = !!an && an.n === js.length && an.p.distanceTo(w) <= pos;
    if (same) for (let i = 0; i < js.length; i++) { const q = qs[i], b = an.q[i]; if (Math.abs(q.x * b.x + q.y * b.y + q.z * b.z + q.w * b.w) < rotTol) { same = false; break; } }
    if (!same) { anchor.set(a, { k, n: js.length, p: w.clone(), q: qs.map(q => new Q().copy(q)) }); return false; }
    return k > an.k;
  };
  const sizeOf = a => {   // (its height in the picture: head top, hips and feet, the longest span, a share of the picture's height)
    const pts = [a.head ? a.head.localToWorld(new V3(0, (a.spec?.head?.size?.[1] ?? .5) / 2, 0)) : null, a.hips?.getWorldPosition(new V3()) ?? null, a.getWorldPosition(new V3())].filter(Boolean)
      .map(p => { u.copy(p).applyMatrix4(cam.matrixWorldInverse); return u.z < -cam.near ? p.clone().project(cam) : null; }).filter(Boolean);
    let s = 0; for (const p of pts) for (const q of pts) s = Math.max(s, Math.hypot((p.x - q.x) * (cam.aspect ?? 1.78), p.y - q.y) / 2); return s;
  };
  const lyingOf = a => { if (a.userData?.gait?.lie || a.userData?.gait === 'lie') return true; const h = a.hips ?? a; h.updateWorldMatrix?.(true, false); const e = h.matrixWorld.elements, l = Math.hypot(e[4], e[5], e[6]) || 1; return e[5] / l < Math.cos(Math.PI / 3); };
  // the crowd: instanced meshes of body-part-sized pieces; each copy's piece against its anchor
  const meshes = new Map();   // im -> { anchor: Float32Array, since: Int32Array, moved: bool, part: bool }
  const findMeshes = () => { if (!scene) return; scene.traverse(o => { if (!o.isInstancedMesh || meshes.has(o)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, s = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z];
    meshes.set(o, { anchor: new Float32Array(o.instanceMatrix.array.length), since: new Int32Array(o.instanceMatrix.count ?? (o.instanceMatrix.array.length / 16)).fill(-1), moved: false, part: Math.min(...s) >= .06 && Math.max(...s) <= 1.5, n: 0 }); }); };
  const crowdStill = k => {
    const idx = new Set();   // the copy indices with a still piece (an army's meshes draw one man at one index: cineCrowd.js modelCrowd)
    for (const [im, st] of meshes) {
      if (!st.part) continue;
      const n = shown(im) ? im.count : 0, a = im.instanceMatrix.array;
      if (n !== st.n) { for (let j = st.n; j < n; j++) st.since[j] = -1; st.n = n; }
      if (!st.still || st.still.length < n) st.still = new Uint8Array(Math.max(n, st.since.length));
      for (let j = 0; j < n; j++) {
        const o = j * 16; let same = st.since[j] >= 0; st.still[j] = 0;
        if (same) for (let e = 0; e < 16; e++) { const d = Math.abs(a[o + e] - st.anchor[o + e]); if (d > (e >= 12 ? pos : .0035)) { same = false; break; } }
        if (!same) { if (st.since[j] >= 0) st.moved = true; for (let e = 0; e < 16; e++) st.anchor[o + e] = a[o + e]; st.since[j] = k; continue; }
        if (k > st.since[j]) { st.still[j] = 1; idx.add(j); }
      }
    }
    // every piece of such an index (still or not, of the meshes that move at all; a piece hidden by a zero matrix is no
    // man), joined by nearness (1.2 m): a man is still when 3 meshes or more are in him and none of his pieces moved
    // (an arm that swings, a crossbow that looses: he acts); his key is his place
    const tan = Math.tan((cam.fov ?? 40) * Math.PI / 360), cp = cam.getWorldPosition(new V3()), now = new Set();
    for (const j of idx) {
      const l = [];
      for (const [im, st] of meshes) {
        if (!st.part || !st.moved || j >= st.n) continue;
        const a = im.instanceMatrix.array, o = j * 16, yl = Math.hypot(a[o + 4], a[o + 5], a[o + 6]); if (yl < 1e-4) continue;
        w.set(a[o + 12], a[o + 13], a[o + 14]).applyMatrix4(im.matrixWorld);
        l.push({ im, x: w.x, y: w.y, z: w.z, up: a[o + 5] / yl, still: st.still[j] === 1, kind: im.userData?.crowd });
      }
      const seen = new Set();
      for (const p0 of l) {
        if (seen.has(p0) || !p0.still) continue;
        const man = [p0]; seen.add(p0);
        for (let i = 0; i < man.length; i++) for (const q of l) if (!seen.has(q) && q.kind === p0.kind && Math.hypot(q.x - man[i].x, q.y - man[i].y, q.z - man[i].z) <= 1.2) { seen.add(q); man.push(q); }
        if (man.some(m => !m.still) || new Set(man.map(m => m.im)).size < 3) continue;
        const n = man.length; w.set(man.reduce((s, m) => s + m.x, 0) / n, man.reduce((s, m) => s + m.y, 0) / n, man.reduce((s, m) => s + m.z, 0) / n);
        const key = `copies@${j}@${Math.round(w.x * 2)},${Math.round(w.y * 2)},${Math.round(w.z * 2)}`; now.add(key);
        const v = ndc(w), size = 1.8 / (2 * Math.max(.1, w.distanceTo(cp)) * tan);
        let wide = 0, lo = Infinity, hi = -Infinity; for (const a of man) { lo = Math.min(lo, a.y); hi = Math.max(hi, a.y); for (const b of man) wide = Math.max(wide, Math.hypot(a.x - b.x, a.z - b.z)); }   // (a horse's pieces spread 1.5-2 m, a man's under 0.8; a rider on his horse stands over 2.2 m)
        mark(key, k, v.inside && size >= minSize, { who: 'copies', wide: +wide.toFixed(2), tall: +(hi - lo).toFixed(2), ...(p0.kind ? { beast: p0.kind === 'beast' } : {}), size, lying: man.reduce((s, m) => s + m.up, 0) / n < .5, at: [+w.x.toFixed(1), +w.y.toFixed(1), +w.z.toFixed(1)] });
      }
    }
    for (const key of [...open.keys()]) if (key.startsWith('copies@') && !now.has(key)) close(key);
  };
  // a still run is seen, not only inside the frame: split at the shots' cuts, each piece of `sampleMin` s or more is posed
  // again at its first, middle and last frames and a ray cast from the lens to the man (his middle and 0.6 m above it)
  // against the set and the cast (every shown mesh but the instanced crowds' and his own; the see-through left out): `hidden` when
  // every ray is stopped short of him by 0.6 m (a raider behind the wall is no frozen man in the picture)
  const seenRuns = async () => {
    const parts = [];
    for (const r of runs) {
      const cuts = shots.length ? shots.map(x => [Math.max(r.from, x.at), Math.min(r.to, x.end - .5 / FPS)]).filter(([a, b]) => b - a >= (minRun - 1) / FPS - 1e-6) : [[r.from, r.to]];
      for (const [a, b] of cuts) parts.push({ ...r, from: +a.toFixed(3), to: +b.toFixed(3), frames: Math.round((b - a) * FPS) + 1 });
    }
    runs.length = 0; runs.push(...parts);
    const Ray = P.THREE?.Raycaster; if (!Ray || !scene) return;
    const own = new Map(); for (const a of cast) { const m = new Set(); a.traverse(o => { if (o.isMesh) m.add(o); }); own.set(a.name, m); }   // (the cast hide what stands behind them, never themselves)
    const at = new Map();
    for (const r of runs) { if (r.to - r.from + 1 / FPS < sampleMin - 1e-6) continue; r.hidden = true; for (const t of [r.from, (r.from + r.to) / 2, r.to]) { const k = Math.round(t * FPS); if (!at.has(k)) at.set(k, []); at.get(k).push(r); } }
    const ray = new Ray(), dir = new V3(), cp = new V3(), tgt = new V3();
    let n = 0;
    for (const [k, list] of [...at.entries()].sort((x, y) => x[0] - y[0])) {
      P.renderFrame(k / FPS); scene.updateMatrixWorld(); cam.updateMatrixWorld(); cam.getWorldPosition(cp);   // (the draw that would update the world matrices is skipped)
      const occ = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && shown(o) && !(o.material?.transparent && (o.material.opacity ?? 1) < .9)) occ.push(o); });
      for (const r of list) {
        if (!r.hidden) continue;
        for (const up of [0, .6]) {
          tgt.set(r.at[0], r.at[1] + up, r.at[2]); const d = tgt.distanceTo(cp); dir.subVectors(tgt, cp).normalize();
          ray.set(cp, dir); ray.near = cam.near ?? .1; ray.far = Math.max(.1, d - .6);
          const mine = own.get(r.who); if (!ray.intersectObjects(occ, false).some(h => !mine?.has(h.object))) { r.hidden = false; break; }
        }
      }
      if (++n % 20 === 0) await new Promise(r => setTimeout(r, 0));
    }
  };
  const keep = R?.render, held = heldFn ? (0, eval)('(' + heldFn + ')')() : null; if (R) R.render = () => {};
  try {
    const k0 = Math.max(0, Math.ceil(from * FPS - 1e-6)), k1 = Math.floor((to ?? dur) * FPS + 1e-6);
    for (let k = k0; k <= k1; k++) {
      const t = k / FPS; P.renderFrame(t); cam.updateMatrixWorld();
      const p = cam.getWorldPosition(cam.position.clone()), q = cam.getWorldQuaternion(cam.quaternion.clone());
      if (sceneT) out.clock.push(+(+sceneT(t)).toFixed(4));
      out.t.push(+t.toFixed(4)); out.shot.push(shotOf(t)); out.pos.push([p.x, p.y, p.z].map(x => +x.toFixed(5))); out.quat.push([q.x, q.y, q.z, q.w].map(x => +x.toFixed(7))); out.fov.push(+(cam.fov ?? 0).toFixed(4)); out.depth.push(depthOf(p));
      held?.add(k, shotOf(t), cast, x => { const v = ndc(x); return v.inside; });
      if (still) {
        scene?.updateMatrixWorld();   // (the draw that would update the world matrices is skipped)
        if (k === k0 || k % 30 === 0) findMeshes();
        for (const a of cast) {
          if (!shown(a)) { anchor.delete(a); mark('cast@' + a.name, k, false); continue; }
          a.updateMatrixWorld(true); const s = figureStill(a, k);
          if (!s) { mark('cast@' + a.name, k, false); continue; }
          (a.chest ?? a.hips ?? a).getWorldPosition(w);
          const v = ndc(w), size = v.inside ? sizeOf(a) : 0;
          mark('cast@' + a.name, k, v.inside && size >= minSize, { who: a.name, size, lying: lyingOf(a), at: [+w.x.toFixed(1), +w.y.toFixed(1), +w.z.toFixed(1)] });
        }
        crowdStill(k);
      }
      if (k % 30 === 0) await new Promise(r => setTimeout(r, 0));
    }
    for (const key of [...open.keys()]) close(key);
    if (still && runs.length) await seenRuns();
  } finally { if (R) R.render = keep; }
  out.impacts = [...(P.impacts?.() ?? []), ...(P.shakes?.() ?? [])].filter(i => Number.isFinite(i?.t)).map(i => ({ t: +i.t.toFixed(4), weight: i.weight ?? null })).sort((a, b) => a.t - b.t);
  out.allow = (P.lensAllow ?? []).filter(a => Number.isFinite(a?.from) && Number.isFinite(a?.to)).map(a => ({ from: a.from, to: a.to, why: a.why ?? '' }));
  if (held) { out.held = held.things(); out.heldAllow = (P.heldAllow ?? []).filter(a => Number.isFinite(a?.from) && Number.isFinite(a?.to)); }
  if (still) { out.still = runs; out.stillAllow = (P.stillAllow ?? []).filter(a => a?.who).map(a => ({ who: a.who, from: a.from ?? 0, to: Number.isFinite(a.to) ? a.to : 1e9, why: a.why ?? '' })); }
  return out;
}
