// The whole body against the ground, for the skill tests' fallen, lying and sitting men (the user, 2026-12-15, on
// episode 2's clip 25: "the person's body fell into the floor"; the scout's SUNK, src/cinema/cineInto.js bodiesSunk).
// A.lowestOf (cineActing.js) reads the legs and boots only, so a man laid flat on his face by `grounded()` had his feet
// on the ground and his head, arms and chest 10-50 cm under it. This reads every part the scout reads: the rig's own boxes
// (pelvis, chest, head, thighs, shins, upper arms, forearms and fists), each corner in the world.
//
//   lowestBody(fig, { feet: true, headSink: 0 })  -> { y, part }   the lowest corner of any part (feet: false leaves the legs out; headSink: m the
//                                    head may be under the trunk's line, the rig's own lie: its head is a deeper box than its trunk; 'rig': half of how much
//                                    deeper it is, as the scout allows)
//   bodyUnder(fig, ground)           -> metres under `ground` (> 0: the body is that far in it; part: which)
//   groundBody(fig, ground, { rest = .005 })                lifts a fallen figure by what is under, as a whole (its group's y)
//
// A kit of the skill tests' own, not a shared default: cineActing.js lowestOf stays as it is for every other film.
const _p = [];
const boxes = fig => {
  const cache = (globalThis.__bodyGroundBoxes ??= new WeakMap()); if (cache.has(fig)) return cache.get(fig);
  const sp = fig.spec, To = sp?.torso, L = sp?.leg, A = sp?.arm; if (!To || !L) return [];
  const w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35), P = [];
  if (fig.torso) P.push({ name: 'pelvis', o: fig.torso, min: [-w, 0, -d], max: [w, waist, d] });
  if (fig.chest) P.push({ name: 'chest', o: fig.chest, min: [-w, 0, -d], max: [w, To.size[1] - waist, d] });
  if (fig.skull?.geometry) { const g = fig.skull.geometry; if (!g.boundingBox) g.computeBoundingBox(); P.push({ name: 'head', o: fig.skull, min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }); }
  const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5);
  for (const k of ['L', 'R']) {
    P.push({ name: 'thigh' + k, o: fig['leg' + k], min: [-lw, -up, -ld], max: [lw, 0, ld] }, { name: 'shin' + k, o: fig['shin' + k], min: [-lw, -(L.size[1] - up), -ld], max: [lw, 0, ld] });
    if (A?.size) { const aw = A.size[0] / 2, ad = A.size[2] / 2, aup = A.size[1] * (A.joint ?? .5); P.push({ name: 'upper arm ' + k, o: fig['arm' + k], min: [-aw, -aup, -ad], max: [aw, 0, ad] }, { name: 'forearm ' + k, o: fig['fore' + k], min: [-aw, -(A.size[1] - aup), -ad], max: [aw, 0, ad] }); }
  }
  const kept = P.filter(p => p.o?.isObject3D); cache.set(fig, kept); return kept;
};
export function lowestBody(fig, { feet = true, headSink = 0 } = {}) {
  fig.updateMatrixWorld(true); let y = Infinity, part = null;
  if (headSink === 'rig') headSink = Math.max(0, ((fig.spec?.head?.size?.[2] ?? 0) - (fig.spec?.torso?.size?.[2] ?? 0)) / 2) * (fig.scale?.x || 1);   // (the rig's own lie: what the scout allows)
  for (const p of boxes(fig)) {
    if (!feet && /^(shin|thigh)/.test(p.name)) continue;
    for (const x of [p.min[0], p.max[0]]) for (const yy of [p.min[1], p.max[1]]) for (const z of [p.min[2], p.max[2]]) {
      _p[0] = _p[0] ?? p.o.position.clone(); const w = _p[0].set(x, yy, z).applyMatrix4(p.o.matrixWorld);
      const wy = w.y + (p.name === 'head' ? headSink : 0); if (wy < y) { y = wy; part = p.name; }
    }
  }
  return { y, part };
}
export const bodyUnder = (fig, ground, opt) => { const l = lowestBody(fig, opt); return { under: ground - l.y, part: l.part }; };
/** Lift a fallen figure (a figure's own y) until no part of it is under `ground`; it rests `rest` into it. Returns the lift (m). */
export function groundBody(fig, ground, { rest = .005 } = {}) {
  const { under } = bodyUnder(fig, ground); if (under <= .012) return 0;
  fig.position.y += under - rest; fig.updateMatrixWorld(true); return under - rest;
}
/** The lowest corner of each part, { name: y }: to see which part of a body is in the ground. */
export function lowestByPart(fig) {
  fig.updateMatrixWorld(true); const out = {};
  for (const p of boxes(fig)) {
    let y = Infinity;
    for (const x of [p.min[0], p.max[0]]) for (const yy of [p.min[1], p.max[1]]) for (const z of [p.min[2], p.max[2]]) { _p[0] = _p[0] ?? p.o.position.clone(); y = Math.min(y, _p[0].set(x, yy, z).applyMatrix4(p.o.matrixWorld).y); }
    out[p.name] = +y.toFixed(3);
  }
  return out;
}
