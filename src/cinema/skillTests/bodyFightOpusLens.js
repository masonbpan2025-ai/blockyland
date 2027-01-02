// The body-fight skill test, tag opus: the lens of a shot at a frame, and the hall's plan as plain boxes (for the study
// sheets; the film builds the same plan out of the game's blocks: bodyFightOpusFilm.js).
const slopeAt = (a, j, n) => { if (j <= 0 || j >= n - 1) return 0; const p = (a[j][1] - a[j - 1][1]) / (a[j][0] - a[j - 1][0]), q = (a[j + 1][1] - a[j][1]) / (a[j + 1][0] - a[j][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
/** A smooth curve through [frame, value] pairs, with no overshoot. */
export function curve(a, f) {
  const n = a.length; if (n === 1 || f <= a[0][0]) return a[0][1]; if (f >= a[n - 1][0]) return a[n - 1][1];
  let i = 0; while (a[i + 1][0] <= f) i++; const H = a[i + 1][0] - a[i][0], u = (f - a[i][0]) / H, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[i][1] + (u3 - 2 * u2 + u) * H * slopeAt(a, i, n) + (-2 * u3 + 3 * u2) * a[i + 1][1] + (u3 - u2) * H * slopeAt(a, i + 1, n);
}
/** A shot's lens at a frame: { pos, look, fov, roll (rad) }, y from the floor. shot.place: where its take is set down. */
export function lensAt(shot, f) {
  const K = shot.cam, at = g => curve(K.map(k => [k[0], g(k)]), f), P = shot.place, v = j => { const p = [0, 1, 2].map(i => at(k => k[j][i])); if (!P) return p; const q = (P.rot ?? 0) * Math.PI / 180, x = p[0], z = p[2]; return [P.x + x * Math.cos(q) + z * Math.sin(q), p[1], P.z - x * Math.sin(q) + z * Math.cos(q)]; };
  return { pos: v(1), look: v(2), fov: at(k => k[3] ?? 36), roll: at(k => k[4] ?? 0) * Math.PI / 180 };
}

/** The hall: along x, the lit wall at -z, the plain wall at +z; pillars in two rows; two walls of tiles that break. */
export const HALL = {
  x0: -40, x1: 32, z0: -6, z1: 7, height: 5,
  pillars: { every: 5, rows: [-3.5, 5.5], size: 1, from: -37.5 },
  // the pier he is driven back on (row 5: her fist goes through it), and the wall across the hall he is kicked into (row 20)
  pier: { x: 5.03, z0: -2.0, z1: .25, height: 3.5, thick: .3 },
  wall: { x: 14.5, z0: -3, z1: 3, height: 4, thick: .5 },
};
export function setBoxes() {
  const H = HALL, out = [], L = H.x1 - H.x0, mid = (H.x0 + H.x1) / 2;
  out.push({ size: [L, H.height, .2], at: [mid, H.height / 2, H.z0 - .1], color: '#5a6a60' }, { size: [L, .9, .1], at: [mid, 1.75, H.z0 + .06], color: '#d8d8c0' }, { size: [L, H.height, .2], at: [mid, H.height / 2, H.z1 + .1], color: '#6a6a58' });
  const P = H.pillars; for (let x = P.from; x < H.x1; x += P.every) for (const z of P.rows) out.push({ size: [P.size, H.height, P.size], at: [x, H.height / 2, z], color: '#8a9080' });
  const a = H.pier, b = H.wall;
  out.push({ size: [a.thick, a.height, a.z1 - a.z0], at: [a.x + a.thick / 2, a.height / 2, (a.z0 + a.z1) / 2], color: '#c8c0a8' }, { size: [b.thick, b.height, b.z1 - b.z0], at: [b.x + b.thick / 2, b.height / 2, (b.z0 + b.z1) / 2], color: '#c8c0a8' });
  return out;
}
