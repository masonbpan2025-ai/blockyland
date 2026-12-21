// The Battle of Wallsford's plan (clip 27's `plan` shot, the hammer-and-anvil test's S01): the lines of what is to come, drawn on the field from high above
// as ribbons laid on the ground, each drawn out from its start to its arrowhead in its own second (INVENTIONS I-71: a ribbon of colour on the land, no
// word on it; Jin's moves in Jin's rust red, Chu's expected one in Chu's teal). And the lens from above that every phase's still is drawn with (PLAN.md 5).
import * as T from 'three';
import { at, standY } from './field.js';

/** The plan's lines (the place's own coordinates): the path, its colour, when it draws (s from the shot's start) and over how long. */
export const PLAN_LINES = [
  { id: 'anvil', path: [[-46, 0], [-26, 0]], color: 0xc8452a, at: 1.0, len: .8, width: 3.2 },                                          // the anvil's push on the centre (Jin)
  { id: 'lower', path: [[-92, -88], [-101, -74], [-86, -64], [-52, -58], [-10, -50], [30, -40], [45, -33]], color: 0xc8452a, at: 1.7, len: 1.3, width: 3.4 },   // the Lower Army out of the north-west hills into Chu's right wing
  { id: 'upper', path: [[-50, 44], [-70, 54], [-96, 62], [-112, 70]], color: 0xc8452a, at: 2.9, len: .9, width: 2.6, dash: true }, // the Upper Army's feigned flight south-west
  { id: 'chuLeft', path: [[46, 34], [10, 44], [-30, 54], [-70, 62]], color: 0x2aa6ae, at: 3.6, len: .9, width: 2.6 },                 // Chu's left after it
  { id: 'central', path: [[-96, 96], [-92, 82], [-80, 68], [-66, 62]], color: 0xc8452a, at: 4.3, len: .8, width: 3.2 },              // the Central Army out of the fold into its flank
];
const lift = .35;
/** The ground's height under a ribbon point: the highest block within a metre, so the ribbon is never under a block. */
const groundAt = (x, z) => Math.max(standY(x, z), standY(x + 1, z), standY(x - 1, z), standY(x, z + 1), standY(x, z - 1));
function ribbon({ path, color, width, dash }) {
  // the path resampled every 1.5 m; each piece a quad (two triangles) across the way; the head a triangle twice as wide
  const pts = []; for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.5)); for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
  pts.push(path.at(-1));
  const pos = [], segs = [];
  const P = (x, z) => { const [wx, , wz] = at(x, 0, z); return [wx, groundAt(x, z) + lift, wz]; };
  const headLen = width * 2.2, total = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  let run = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L * width / 2, nz = (bx - ax) / L * width / 2;
    run += L; if (run > total - headLen) break;
    if (dash && Math.floor(run / 4) % 2) { segs.push(pos.length / 3); continue; }
    const a1 = P(ax + nx, az + nz), a2 = P(ax - nx, az - nz), b1 = P(bx + nx, bz + nz), b2 = P(bx - nx, bz - nz);
    pos.push(...a1, ...a2, ...b1, ...b2, ...a2, ...b2); segs.push(pos.length / 3);
  }
  // the arrowhead: from the point headLen back from the end
  const e = pts.at(-1); let b = pts[pts.length - 2]; for (let i = pts.length - 2; i >= 0; i--) { b = pts[i]; if (Math.hypot(e[0] - b[0], e[1] - b[1]) >= headLen) break; }
  const L = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, ux = (e[0] - b[0]) / L, uz = (e[1] - b[1]) / L, W = width * 1.25;
  pos.push(...P(b[0] - uz * W, b[1] + ux * W), ...P(b[0] + uz * W, b[1] - ux * W), ...P(e[0], e[1])); segs.push(pos.length / 3);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: .82, depthWrite: false, side: T.DoubleSide, fog: false }));
  m.renderOrder = 3; m.frustumCulled = false; m.name = 'plan line'; m.userData.segs = segs;
  return m;
}
/**
 * The plan's lines in the scene. createPlan(scene) -> { group, draw(s) } where s is the seconds since the shot's start: each line is drawn out over its
 * `len` from its `at`, piece by piece, its head last; draw(null) hides them all.
 */
export function createPlan(scene) {
  const group = new T.Group(); group.name = 'the plan (I-71)'; scene.add(group);
  const lines = PLAN_LINES.map(L => { const m = ribbon(L); group.add(m); return { L, m }; });
  function draw(s) {
    group.visible = s !== null && s !== undefined;
    if (!group.visible) return;
    for (const { L, m } of lines) {
      const k = Math.min(1, Math.max(0, (s - L.at) / L.len)), segs = m.userData.segs, n = Math.floor(k * (segs.length - 1));
      const count = k <= 0 ? 0 : k >= 1 ? segs.at(-1) : segs[Math.max(0, n)];
      m.geometry.setDrawRange(0, count); m.visible = count > 0;
    }
  }
  return { group, draw, lines };
}
/** The lens from high above (a phase's still and the plan shot): looking down on (x, z) from `up` m, tipped so the frame's top is north. */
export function topLens(x, z, { up = 210, fov = 55, tip = .21 } = {}) {
  const [wx, , wz] = at(x, 0, z);
  return { pos: new T.Vector3(wx, up, wz + up * tip), look: new T.Vector3(wx, 4, wz), fov };
}
