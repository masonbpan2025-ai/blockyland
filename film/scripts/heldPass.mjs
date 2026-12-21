// HELD: a thing a figure holds goes into a block: a sword's point in the floor, a staff through a wall (the user on Broken
// Blocks episode 2, clip 3, 2026-12-09: "swords are inside the floor", the court's iron swords held blade-down with their
// points through the hall's quartz floor; the scout tested only three points of each body, never what it held).
//
// heldCandidates runs IN THE PAGE (page.evaluate(heldCandidates, { names })), on the frame the page last posed. For every
// shown figure of window.pilot.cast (only those named in `names`, when given) and every shown thing in its hands
// (fig.handR / fig.handL children, as cineHeld.js's heldThings reads them), every vertex of its meshes, where it is
// drawn (Mesh.getVertexPosition, skinning and morphs included). A vertex is a candidate when it and the six points 3 cm
// from it along the axes all lie in non-air voxels of the page's world (pilot.debug.stage.world or pilot.stage.world):
// 3 cm deep at least, so a thing resting on a floor or against a wall is not one. At most four a thing.
// In sight: a thing counts only where some of it can be seen. A figure behind a wall, a body lying behind a gate, has
// its sword in the ground unseen. When the scout's flicker pass has just drawn the frame (flickerPass.mjs leaves the
// nearest surface's depth as window.__scoutDepth), each vertex of the thing is projected and counted as seen when
// nothing nearer covers it (4 steps of a 24-bit buffer to spare); `seen` is that count, null when no depth was left.
// -> [{ who, held: [{ name, hand, seen, cands: [{ pts: [{ at: [x, y, z], id }] }] }] }], or { skipped } without a world.
//
// judgeHeld(found, solidAt) runs in node with the scout's solidAt (src/blocks.js: full cubes and model boxes; slabs,
// panes, plants, liquids... not solid): a thing is IN a block when all seven points of one candidate are solid.
// -> [{ who, name, hand, block, at }]
export function heldCandidates({ names = null } = {}) {
  const P = window.pilot, st = P?.debug?.stage ?? P?.stage ?? {}, world = st.world ?? P?.world;
  if (!world?.getVoxel) return { skipped: 'the page exposes no voxel world (pilot.debug.stage.world)' };
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D && shown(a) && (!names || names.includes(a.name)));
  const OFF = [[0, 0, 0], [.03, 0, 0], [-.03, 0, 0], [0, .03, 0], [0, -.03, 0], [0, 0, .03], [0, 0, -.03]];
  const vox = (x, y, z) => { try { return world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0; } catch { return 0; } };
  const D = window.__scoutDepth, cam = P.camera ?? st.camera;
  const sees = v => { if (!D || !cam) return 0; const n = v.clone().project(cam); if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1 || n.z > 1 || n.z < -1) return 0;
    const x = Math.min(D.w - 1, Math.floor((n.x + 1) / 2 * D.w)), y = Math.min(D.h - 1, Math.floor((n.y + 1) / 2 * D.h));
    return n.z * .5 + .5 <= D.z[y * D.w + x] + 4 / 16777216 ? 1 : 0; };
  const out = [];
  for (const a of cast) {
    a.updateMatrixWorld(true);
    const held = [];
    for (const [hand, grip] of [['R', a.handR], ['L', a.handL]]) {
      if (!grip?.isObject3D) continue;
      for (const prop of grip.children) {
        if (!shown(prop)) continue;
        const name = Object.entries(a.props ?? {}).find(([, v]) => v === prop)?.[0] ?? (prop.userData?.item || prop.name || 'a held thing');
        const cands = []; let seen = D && cam ? 0 : null;
        prop.traverse(o => {
          if (!o.isMesh || !shown(o)) return;
          const pos = o.geometry?.attributes?.position; if (!pos) return;
          const v = new o.position.constructor();
          for (let i = 0; i < pos.count; i++) {
            o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld);
            if (seen !== null) seen += sees(v);
            if (cands.length >= 4 || !vox(v.x, v.y, v.z)) continue;
            const pts = OFF.map(([dx, dy, dz]) => { const p = [v.x + dx, v.y + dy, v.z + dz]; return { at: p.map(c => +c.toFixed(3)), id: vox(...p) }; });
            if (pts.every(p => p.id)) cands.push({ pts });
          }
        });
        if (cands.length) held.push({ name, hand, seen, cands });
      }
    }
    if (held.length) out.push({ who: a.name, held });
  }
  return out;
}

export function judgeHeld(found, solidAt) {
  const res = [];
  for (const f of Array.isArray(found) ? found : []) for (const h of f.held) {
    if (h.seen === 0) continue; // (wholly out of sight)
    const c = h.cands.find(c => c.pts.every(p => solidAt(p.id, p.at)));
    if (c) res.push({ who: f.who, name: h.name, hand: h.hand, seen: h.seen, block: solidAt(c.pts[0].id, c.pts[0].at).name, id: c.pts[0].id, at: c.pts[0].at });
  }
  return res;
}

// GRIP: a thing a figure holds that is not in its fist (the user on Broken Blocks episode 2, clip 20, 2026-12-15, of two
// envoys whose banner poles stood in the air beside their fists: "there are multiple scenes where flags are floating
// instead of being held in hand. this kind of issue should never happen"; HELD above only looks for a thing in a block).
// gripInPage runs IN THE PAGE (page.evaluate(gripInPage, { names, fn: gripGaps.toString() })), on the frame the page last
// posed: src/cinema/cineGrip.js gripGaps, sent as its source, over window.pilot.cast and the page's scene: for every shown
// thing on a grip (and every thing of the world that declares its holder, userData.heldBy), the gap from its drawn
// geometry to its holder's fist (the hand's own box); and, as notes, small things of the world in a fist that declare
// no holder. Only figures named in `names` (those in the picture) are judged.
// -> { things: [{ who, hand, name, item, how, gap, exempt, fist }], notes: [{ who, hand, name, gap }] }, or { skipped }.
export function gripInPage({ names = null, fn, near = .05 }) {
  const P = window.pilot, st = P?.debug?.stage ?? P?.stage ?? {}, scene = P?.scene ?? st.scene ?? null;
  const cast = (Array.isArray(P?.cast) ? P.cast : Object.values(P?.cast ?? {})).filter(a => a?.isObject3D);
  if (!cast.length) return { skipped: 'the page exposes no cast (pilot.cast)' };
  const gripGaps = (0, eval)('(' + fn + ')');
  const r = gripGaps(cast, { scene, notes: true, near });
  const keep = x => !names || names.includes(x.who);
  return { things: r.things.filter(keep), notes: r.notes.filter(keep) };
}
// judgeGrip(res, limit) in node: a finding for each thing further than `limit` (cineGrip.js FIST_GAP, 3 cm) from its fist
// that does not float by the story (userData.floats). -> [{ who, name, hand, gap, how }]
export function judgeGrip(res, limit = .03) {
  return (res?.things ?? []).filter(x => !x.exempt && x.gap !== null && x.gap > limit).map(x => ({ who: x.who, name: x.name, item: x.item, hand: x.hand, gap: x.gap, how: x.how, fist: x.fist }));
}

// INTO: one person's body inside another's (the user on Broken Blocks episode 2, clip 21, 2026-12-15, of Haldor handing
// Galen the pointer: "Galen and Haldor's bodies are too close to each other and their arms got into the other person's
// body"; NEAR tests hips to hips only). intoInPage runs IN THE PAGE (page.evaluate(intoInPage, { names, fn:
// bodiesInto.toString(), t })), on the frame the page last posed: src/cinema/cineInto.js bodiesInto over
// window.pilot.cast, the crowd copies (pilot.copies()), the page's declared contacts (pilot.solidsAllow) and blows
// (pilot.impacts()), for pairs of whom one at least is named in `names` (in the picture). One record a pair: the deeper
// way round. A pair whose only contact is a hand on a hand or a fist's shallow hold on an arm (B-39) is one record with
// `hand` ('hand' | 'hold'): a note, not a finding. -> [{ a, b, part, into, depth, at, hand? }], or { skipped }.
export function intoInPage({ names = null, fn, t = null, tol = .05 }) {
  const P = window.pilot, cast = (Array.isArray(P?.cast) ? P.cast : Object.values(P?.cast ?? {})).filter(a => a?.isObject3D);
  if (!cast.length) return { skipped: 'the page exposes no cast (pilot.cast)' };
  const bodiesInto = (0, eval)('(' + fn + ')');
  const notes = [], all = bodiesInto(cast, { names, copies: P.copies?.() ?? [], allow: P.solidsAllow ?? [], impacts: P.impacts?.() ?? [], t, tol, notes }), best = new Map(), nb = new Map();
  for (const x of all) { const k = [x.a, x.b].sort().join('+'); if (!best.has(k) || x.depth > best.get(k).depth) best.set(k, x); }
  for (const x of notes) { const k = [x.a, x.b].sort().join('+'); if (best.has(k)) continue; if (!nb.has(k) || x.depth > nb.get(k).depth) nb.set(k, x); }
  return [...best.values(), ...nb.values()];   // (a hand's overlap, B-39, carries `hand`: a note, not a finding)
}

// SUNK and FLOAT: a body lying, sitting, kneeling or riding sunk into what it rests on, or a lying body over it (the
// user on Broken Blocks episode 2, clip 25, 2026-12-15, of a courier lying on the war room's carpet with his torso and
// legs under the floor: "the person's body fell into the floor"; SOLID skips anyone sitting, lying or riding).
// sunkInPage runs IN THE PAGE (page.evaluate(sunkInPage, { names, fn: bodiesSunk.toString(), solid: restBoxes(BLOCK_DEFS), t })):
// src/cinema/cineInto.js bodiesSunk over window.pilot.cast, the page's voxel world (pilot.debug.stage.world), its scene
// and its three.js (pilot.THREE: the Raycaster for its own floors, seats and saddles), the page's declared exceptions
// (pilot.sunkAllow: [{ who, from, to, why }], a body in water or mud). -> [{ who, kind: 'sunk' | 'float', how, part, depth | gap, at, on }]
export function sunkInPage({ names = null, fn, solid, t = null, tol = .08, floatTol = .05, rideTol = .14 }) {
  const P = window.pilot, st = P?.debug?.stage ?? P?.stage ?? {}, world = st.world ?? P?.world ?? null, scene = P?.scene ?? st.scene ?? null;
  const cast = (Array.isArray(P?.cast) ? P.cast : Object.values(P?.cast ?? {})).filter(a => a?.isObject3D);
  if (!cast.length) return { skipped: 'the page exposes no cast (pilot.cast)' };
  if (!world?.getVoxel && !P?.THREE) return { skipped: 'the page exposes neither a voxel world (pilot.debug.stage.world) nor pilot.THREE' };
  const bodiesSunk = (0, eval)('(' + fn + ')');
  const repose = P.theater ? x => { P.theater.seek(x); P.theater.renderFrame(x); } : x => P.renderFrame(x); // (a body still falling is not floating: its hips 0.2 s before)
  return bodiesSunk(cast, { world, solid, scene, THREE: P?.THREE ?? null, t, allow: P.sunkAllow ?? [], tol, floatTol, rideTol, names, repose });
}

// WORN: a thing worn on a body in a solid block or a seat: a sword sheathed at the hip hanging through the floor (the
// sweep of Broken Blocks episode 2, 2026-12-15: Bors's in clip 23, 34-38 cm deep the whole clip, Haldor's golden sword in
// clip 26; HELD above tests what is in a hand only). wornInPage runs IN THE PAGE (page.evaluate(wornInPage, { names, fn:
// wornInSolid.toString(), solid: restBoxes(BLOCK_DEFS) })), on the frame the page last posed: src/cinema/cineInto.js
// wornInSolid over window.pilot.cast (its props on the body, not in a hand, that hang from it: WORN_THINGS; meshes named
// scabbard, sheath, quiver, horn; anything marked userData.wornCheck), the page's voxel world by the blocks' rest boxes and its own closed meshes (seats,
// benches, floors), 3 cm deep as HELD. In sight as HELD: when the scout's flicker pass left its depth buffer
// (window.__scoutDepth), a thing none of whose vertices is seen is left out. pilot.sunkAllow (water, mud) honoured, as SUNK.
// -> [{ who, name, on, kind: 'block' | 'seat', block | mesh, depth?, at, seen }], or { skipped }.
export function wornInPage({ names = null, fn, solid = null, depth = .03, t = null }) {
  const P = window.pilot, st = P?.debug?.stage ?? P?.stage ?? {}, world = st.world ?? P?.world ?? null, scene = P?.scene ?? st.scene ?? null;
  const cast = (Array.isArray(P?.cast) ? P.cast : Object.values(P?.cast ?? {})).filter(a => a?.isObject3D);
  if (!cast.length) return { skipped: 'the page exposes no cast (pilot.cast)' };
  if (!world?.getVoxel && !P?.THREE) return { skipped: 'the page exposes neither a voxel world (pilot.debug.stage.world) nor pilot.THREE' };
  const D = window.__scoutDepth, cam = P.camera ?? st.camera;
  const sees = D && cam ? v => { const n = v.clone().project(cam); if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1 || n.z > 1 || n.z < -1) return 0;
    const x = Math.min(D.w - 1, Math.floor((n.x + 1) / 2 * D.w)), y = Math.min(D.h - 1, Math.floor((n.y + 1) / 2 * D.h));
    return n.z * .5 + .5 <= D.z[y * D.w + x] + 4 / 16777216 ? 1 : 0; } : null;
  const wornInSolid = (0, eval)('(' + fn + ')');
  return wornInSolid(cast, { world, solid, scene, THREE: P?.THREE ?? null, names, depth, t, allow: P.sunkAllow ?? [], sees });
}
