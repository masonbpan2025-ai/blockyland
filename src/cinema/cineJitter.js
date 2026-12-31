// JITTER: a lens that shakes as no camera does (the user on Broken Blocks episode 2, clip 15's rout, 2026-12-16: "the
// camera shakes in an unnatural way here"; NOTES B-40). That lens followed a median of the running men taken afresh every
// frame: the median hopped from man to man, and the lens's place jumped 0.6-1.6 m for a frame, every few frames, on a
// path that otherwise moved a steady 44 cm a frame.
//
// lensJitter(track, o) judges the lens of every frame, as film/scripts/lensPass.mjs lensTrackInPage reads it:
//   track = { fps, t: [s], shot: [index into shots], pos: [[x, y, z]], quat: [[x, y, z, w]], fov: [vertical degrees],
//             depth: [m, the distance to the nearest figure in the picture, or null], shots: [{ at, end, name }],
//             impacts: [{ t }], allow: [{ from, to, why }] }
// For each frame i inside a shot, with the frames before and after it in the same shot:
//   place   a(i) = p(i+1) - 2 p(i) + p(i-1): how much the lens's velocity changes at that frame, metres a frame a frame;
//           on the screen, its part across the view over the shot's depth (the median of the frames' depths; `depth` 10
//           m when the page gives none), as an angle over the vertical field of view: a share of the picture's height
//   aim     the same of its rotation: w(i) the turn from frame i to i+1 as a vector (its axis times its angle) and
//           b(i) = w(i) - w(i-1), over the field of view (an aim that jerks moves the whole picture)
//   fov     the same of the field of view, in degrees (a zoom that pumps)
// A smooth move changes its velocity smoothly: a dolly eased over 2 s makes about 1.7 mm/frame^2 a metre of travel, and
// the acceleration of one frame is nearly that of the next; even a swoop of 4 m in 5 frames (an orbit over a head on
// the strike) speeds up for two frames and slows for two. A jitter REVERSES it at once: a lens that hops 30 cm to a new
// median and back makes +30 cm, -60 cm, +30 cm on three frames running. So a frame's ZIGZAG is the smaller of its
// acceleration and the next frame's when that points the other way (`within` 1 frame; their dot product below zero),
// and it counts only when it is at least `spiky` (half) of the largest acceleration within 3 frames: the middle of an
// eased swing, where its acceleration turns from + to -, is small beside the swing's own. A frame whose zigzag is over
// a limit (`screen` 0.6% of the picture's height, by the place or by the aim, or `fov` 0.25 degrees of zoom, each a
// frame a frame) is a spike; spikes within `gap` (4) frames of each other are one jerk.
// Not judged: the `pad` (2) frames each side of a cut, or of a lens jump (a move over 2.5 m or a turn over 25 degrees in
// one frame, or a move 20 times the frames' either side and over 0.5 m: a cut inside a shot, as film/scripts/
// find-popins.mjs reads one); a stretch the page declares hand-held (pilot.lensAllow: [{ from, to, why }]); and an
// impactCam's shake (src/cinema/cineCamera.js): from 2 frames before a blow the page declares (pilot.impacts()) to
// `shakeAfter` (0.8 s) after it (its kick decays as exp(-7.5 s) and its tremor as exp(-6 s): under 1% of the kick by then).
// A page that declares no blows (an episode's clip) still shakes by impactCam: a jerk is its SHAKE, not judged, when
//   - it begins with impactCam's punch-in: the field of view drops on the jerk's first frames and comes back as
//     exp(-5.2 s) (no follower changes the zoom);
//   - or impactCam's kick and tremor explain the frames from the jerk to the next one (shakeFit: R^2 `shakeFit` 0.8 or
//     more, on all of them and on the frames 2.5 frames past the hit: a shake rings on, a hop to a new median does not);
//   - or it rings within `shakeAfter` of such a jerk and is no bigger than it.
// A shot is a JITTER finding with `events` (2) jerks or more; a lone jerk is a JOLT note, listed with its size, and a
// lens jump inside a shot (a cut the shot list does not name) a JUMP note.
// STOP: a lens that has travelled steadily for `stopHold` (15) frames, half a second, each step within `stopKeep` (0.75)
// to 1/0.75 of its last (not braking already), and stops dead within `stopIn` (2) frames, to `stopTo` (5%) of it or less, and stays stopped for
// `stopRest` (6) frames; or one that starts as hard from rest into such a run (a START). Counted when the picture's own
// speed changes by `stopScreen` (1%) of its height a frame or more (the place across the view over the depth, and along
// it as the scale it gives). The user's clip 15, 2026-12-16: `struck`'s travelling lens went from 17.5 m/s to 0 in
// two frames (58.5, 29.4, 0.2 cm a frame); fixed, it brakes over 12 frames. A whip, a swoop, a pull-out or a pan that
// lands on a face eases in and out or runs for less than half a second, as the camera-shots kit's do: not a stop; nor
// is the aim's turn (a whip that stops on a face is the kit's own; `stopAim` judges it too). Not judged: as for
// JITTER, and from 3 frames before to `stopNear` (0.15 s) after a blow or a shake (a hit-stop).
// Returns { shots: [{ i, name, at, end, frames, judged, depth, events, jolt, shake, jumps, stops, place, aim, fov,
// screen, smooth, found, stop, why, whyStop }], found, stopped }.
export const JITTER = {
  screen: .6, fov: .25, spiky: .5, within: 1, gap: 4, pad: 2, depth: 10,
  jumpMove: 2.5, jumpTurn: 25, jumpRatio: 20, jumpMin: .5, shakeBefore: 2 / 30, shakeAfter: .8, shakeFit: .8, events: 2,
  stopScreen: 1, stopTo: .05, stopIn: 2, stopHold: 15, stopKeep: .75, stopRest: 6, stopNear: .15, stopAim: false,
};

const D = 180 / Math.PI;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The turn from rotation q0 to q1 (quaternions [x, y, z, w]) as a vector: its axis (world) times its angle in radians. */
export function turnOf(q0, q1) {
  const [ax, ay, az, aw] = q1, bx = -q0[0], by = -q0[1], bz = -q0[2], bw = q0[3];
  let x = aw * bx + ax * bw + ay * bz - az * by, y = aw * by - ax * bz + ay * bw + az * bx, z = aw * bz + ax * by - ay * bx + az * bw, w = aw * bw - ax * bx - ay * by - az * bz;
  if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
  const s = Math.hypot(x, y, z); if (s < 1e-12) return [0, 0, 0];
  const ang = 2 * Math.atan2(s, w); return [x / s * ang, y / s * ang, z / s * ang];
}
/** The lens's view direction (its -z) of a rotation [x, y, z, w]. */
function forward([x, y, z, w]) { return [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))]; }

// ---- impactCam's own shake (src/cinema/cineCamera.js), per unit of its amplitude, d = t - t0 after the hit: the kick
// along its direction (its phase left free, cosine and sine: two drums struck 10-20 ms apart ring as one kick a little
// later), and the tremor (world x, y, z) that rides on it
const KICK = d => Math.exp(-d * 7.5) * Math.cos(d * 34), KICKS = d => Math.exp(-d * 7.5) * Math.sin(d * 34);
const TREMOR = (d, t0) => { const e = .45 * Math.exp(-d * 6); return [e * (Math.sin(d * 61.3 + t0) + Math.sin(d * 23.1)) * .5, e * (Math.sin(d * 47.9 + 1.3 + t0) + Math.sin(d * 17.3)) * .35, e * (Math.sin(d * 53.1 + 2.1) + Math.sin(d * 29.7 + t0)) * .5]; };
function solve(M, v) { // Gaussian elimination with partial pivoting (small systems)
  const n = v.length, A = M.map((r, i) => [...r, v[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((r, i) => r[n] / r[i]);
}
// least squares of y(i, c) (rows, C components) on basis(i, c) (k values) and a constant per component; R^2 against the
// constants alone (what the lens's own smooth move explains is not credited), and the same fit's R^2 on the rows `tail`
// picks (0 when they are under 4)
function fitR2(rows, C, k, basis, y, tail) {
  const m = k + C, N = Array.from({ length: m }, () => new Array(m).fill(0)), V = new Array(m).fill(0);
  for (const i of rows) for (let c = 0; c < C; c++) {
    const row = [...basis(i, c), ...Array.from({ length: C }, (_, j) => +(j === c))], v = y(i, c);
    for (let a = 0; a < m; a++) { V[a] += row[a] * v; for (let b = 0; b < m; b++) N[a][b] += row[a] * row[b]; }
  }
  const x = solve(N, V); if (!x) return { r2: 0, tail: 0 };
  const score = rs => {
    if (rs.length < 4) return 0;
    const mu = new Array(C).fill(0); let res = 0, ss = 0;
    for (const i of rs) for (let c = 0; c < C; c++) mu[c] += y(i, c) / rs.length;
    for (const i of rs) for (let c = 0; c < C; c++) { const bs = basis(i, c), v = y(i, c); let p = x[k + c]; for (let a = 0; a < k; a++) p += x[a] * bs[a]; res += (v - p) ** 2; ss += (v - mu[c]) ** 2; }
    return ss < 1e-14 ? 0 : 1 - res / ss;
  };
  return { r2: score(rows), tail: score(rows.filter(tail)) };
}
const second = (f, t, i) => f(t[i + 1]) - 2 * f(t[i]) + f(t[i - 1]);
/**
 * How well one impactCam hit explains the lens's place accelerations (`acc`: [x, y, z] a frame, null across a cut)
 * from 2 frames before i0 (a jerk's first spike) to `until` (a frame index; at most `span` s on): its time searched to
 * 1/8 of a frame within a frame of i0, fitting the kick (a direction with its cosine and its sine: 6), the tremor (1)
 * and a steady acceleration of the lens's own move (3). Returns { r2: the smaller of the R^2 on all the frames and on
 * those 2.5 frames and more past the hit, t0 }.
 */
export function shakeFit(t, acc, i0, { fps = 30, span = .7, until = Infinity } = {}) {
  const F = 1 / fps, rows = [];
  for (let i = Math.max(1, i0 - 2); i < t.length - 1 && i <= until && t[i] <= t[i0] + span; i++) { if (!acc[i]) { if (i > i0) break; continue; } rows.push(i); }
  if (rows.length < 8) return { r2: 0 };
  let best = { r2: -Infinity };
  for (let k = 1; k <= 16; k++) {
    const t0 = t[i0] - F + k * F / 8, at = (f, tt) => tt < t0 ? 0 : f(tt - t0);
    const f = fitR2(rows, 3, 7, (i, c) => { const k2 = second(tt => at(KICK, tt), t, i), s2 = second(tt => at(KICKS, tt), t, i), b = [0, 0, 0, 0, 0, 0, second(tt => tt < t0 ? 0 : TREMOR(tt - t0, t0)[c], t, i)]; b[c] = k2; b[3 + c] = s2; return b; },
      (i, c) => acc[i][c], i => t[i] >= t0 + 2.5 * F);
    const r2 = Math.min(f.r2, f.tail); if (r2 > best.r2) best = { r2, t0 };
  }
  return best;
}
/**
 * Does the jerk at i0 begin with impactCam's punch-in? The field of view drops by over 0.4% (and over 0.03 degrees) from
 * one frame to the next within a frame of i0, and then comes back, each frame's step a little smaller than the one
 * before (exp(-5.2 s): 0.84 of it at 30 frames a second), for 4 frames or more.
 */
export function punchAt(fov, i0, n = fov.length) {
  for (let k = Math.max(0, i0 - 1); k <= i0 + 1 && k + 6 < n; k++) {
    const drop = fov[k] - fov[k + 1]; if (!(drop > Math.max(.03, fov[k] * .004))) continue;
    let ok = 0; for (let j = k + 1; j < k + 6 && j + 2 < n; j++) { const s1 = fov[j + 1] - fov[j], s2 = fov[j + 2] - fov[j + 1]; if (s1 > 0 && s2 > 0 && s2 < s1 * 1.05 && s2 > s1 * .5) ok++; else break; }
    if (ok >= 4) return true;
  }
  return false;
}

export function lensJitter(track, o = {}) {
  const L = { ...JITTER, ...o }, n = track?.t?.length ?? 0, fps = track?.fps ?? 30, F = 1 / fps;
  const shots = track?.shots ?? [], impacts = track?.impacts ?? [], allow = track?.allow ?? [];
  if (n < 3) return { shots: [], found: [], stopped: [] };
  const { t, pos, quat, fov, shot } = track;
  // ---- steps between frames: a cut (another shot, or a lens jump) breaks the chain
  const move = [], turn = [], brk = [];
  for (let i = 0; i + 1 < n; i++) { move.push(sub(pos[i + 1], pos[i])); turn.push(turnOf(quat[i], quat[i + 1])); }
  for (let i = 0; i + 1 < n; i++) {
    const m = len(move[i]), r = len(turn[i]) * D, nb = [i - 2, i - 1, i + 1, i + 2].filter(k => k >= 0 && k < n - 1 && shot[k] === shot[i] && shot[k + 1] === shot[i]);
    const mN = nb.length ? Math.max(...nb.map(k => len(move[k]))) : 0, rN = nb.length ? Math.max(...nb.map(k => len(turn[k]) * D)) : 0;
    brk.push(shot[i] !== shot[i + 1] || m > L.jumpMove || r > L.jumpTurn || (m > L.jumpMin && m > L.jumpRatio * mN) || (r > 5 && r > L.jumpRatio * rN));
  }
  const near = new Array(n).fill(false);
  for (let i = 0; i + 1 < n; i++) if (brk[i]) for (let k = i - L.pad + 1; k <= i + L.pad; k++) if (k >= 0 && k < n) near[k] = true;
  const declared = ti => impacts.some(h => ti >= h.t - L.shakeBefore && ti <= h.t + L.shakeAfter), allowed = ti => allow.some(a => ti >= a.from - 1e-6 && ti <= a.to + 1e-6);
  // ---- second differences (null where the triple crosses a break)
  const A = new Array(n).fill(null), B = new Array(n).fill(null), Z = new Array(n).fill(null);
  for (let i = 1; i + 1 < n; i++) {
    if (brk[i - 1] || brk[i]) continue;
    A[i] = sub(move[i], move[i - 1]); B[i] = sub(turn[i], turn[i - 1]).map(x => x * D); Z[i] = fov[i + 1] - 2 * fov[i] + fov[i - 1];
  }
  const has = (V, j) => j >= 0 && j < n && V[j] !== null && V[j] !== undefined;
  const zig = (V, i, mag = len) => {
    if (!has(V, i)) return 0; const m = mag(V[i]); if (!m) return 0; let best = 0;
    for (let j = i + 1; j <= i + L.within; j++) if (has(V, j)) { const opp = typeof V[i] === 'number' ? V[i] * V[j] < 0 : dot(V[i], V[j]) < 0; if (opp) best = Math.max(best, Math.min(m, mag(V[j]))); }
    if (!best) return 0;
    let peak = 0; for (let j = i - 3; j <= i + 3; j++) if (has(V, j)) peak = Math.max(peak, mag(V[j]));
    return best >= L.spiky * peak ? best : 0;
  };
  const med = a => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
  const out = [];
  for (let s = 0; s < shots.length; s++) {
    const fr = []; for (let i = 0; i < n; i++) if (shot[i] === s) fr.push(i);
    const dep = Math.max(.5, med(fr.map(i => track.depth?.[i]).filter(x => Number.isFinite(x) && x > 0)) || L.depth);
    const sh = { i: s, name: shots[s].name, at: shots[s].at, end: shots[s].end, frames: fr.length, judged: 0, depth: +dep.toFixed(1), events: [], jolt: [], shake: [], jumps: [], stops: [], stop: false, whyStop: '', place: 0, aim: 0, fov: 0, screen: 0, smooth: { place: 0, aim: 0 }, found: false, why: '' };
    // the place's acceleration across the view (its part along the view barely moves the picture), as a share of the picture's height
    const onScreen = (i, a) => { const f = forward(quat[i]), k = dot(A[i], f), x = len([A[i][0] - k * f[0], A[i][1] - k * f[1], A[i][2] - k * f[2]]); return Math.atan(a * x / Math.max(len(A[i]), 1e-12) / dep) * D / Math.max(fov[i], 1e-3) * 100; };
    const spikes = [], calm = { place: [], aim: [] };
    for (const i of fr) {
      if (!A[i] || near[i] || allowed(t[i])) continue;
      const fv = Math.max(fov[i], 1e-3), zp = zig(A, i), zpS = zp ? onScreen(i, zp) : 0, za = zig(B, i) / fv * 100, zf = zig(Z, i, Math.abs), ex = declared(t[i]);
      if (!ex) sh.judged++;
      if (zpS >= L.screen || za >= L.screen || zf >= L.fov) spikes.push({ i, t: t[i], place: zp, placeS: zpS, aim: za, fov: zf, ex });
      else if (!ex) { calm.place.push(len(A[i])); calm.aim.push(len(B[i]) / fv * 100); }
    }
    for (const i of fr) if (i + 1 < n && brk[i] && shot[i + 1] === s) sh.jumps.push({ t: t[i + 1], move: +len(move[i]).toFixed(2), turn: +(len(turn[i]) * D).toFixed(1) });
    sh.smooth = { place: +(med(calm.place) * 1000).toFixed(2), aim: +med(calm.aim).toFixed(3) }; // (the shot's own smooth motion: mm/frame^2, % of the picture a frame^2)
    // ---- jerks: spikes within `gap` frames of each other
    const ev = [];
    for (const p of spikes) { const e = ev.at(-1); if (e && p.i - e.i1 <= L.gap) { e.i1 = p.i; e.to = p.t; e.n++; e.place = Math.max(e.place, p.place); e.placeS = Math.max(e.placeS, p.placeS); e.aim = Math.max(e.aim, p.aim); e.fov = Math.max(e.fov, p.fov); e.ex = e.ex && p.ex; } else ev.push({ i0: p.i, i1: p.i, from: p.t, to: p.t, n: 1, place: p.place, placeS: p.placeS, aim: p.aim, fov: p.fov, ex: p.ex }); }
    const size = e => Math.max(e.placeS / L.screen, e.aim / L.screen, e.fov / L.fov);
    // ---- an impactCam's shake the page does not declare: its punch-in, its fit, or its ring
    let last = null;
    ev.forEach((e, k) => {
      if (e.ex) return;
      if (punchAt(fov, e.i0, n)) e.shake = 'punch';
      else { const f = shakeFit(t, A, e.i0, { fps, until: (ev[k + 1]?.i0 ?? Infinity) - 2 }); if (f.r2 >= L.shakeFit) { e.shake = 'fit'; e.r2 = f.r2; } }
      if (!e.shake && last && e.from - last.from <= L.shakeAfter && size(e) <= size(last)) e.shake = 'ring';
      if (e.shake && e.shake !== 'ring') last = e;
    });
    const pack = e => ({ from: +e.from.toFixed(3), to: +e.to.toFixed(3), spikes: e.n, screen: +Math.max(e.placeS, e.aim).toFixed(2), place: +(e.place * 100).toFixed(1), aim: +e.aim.toFixed(2), fov: +e.fov.toFixed(2), ...(e.shake ? { by: e.shake } : {}), ...(e.r2 ? { r2: +e.r2.toFixed(2) } : {}) });
    const counted = ev.filter(e => !e.ex && !e.shake);
    sh.shake = ev.filter(e => !e.ex && e.shake).map(pack);
    sh.events = counted.map(pack);
    sh.place = +(Math.max(0, ...counted.map(e => e.place)) * 100).toFixed(1); sh.aim = +Math.max(0, ...counted.map(e => e.aim)).toFixed(2); sh.fov = +Math.max(0, ...counted.map(e => e.fov)).toFixed(2);
    sh.screen = +Math.max(0, ...counted.map(e => Math.max(e.placeS, e.aim))).toFixed(2);
    sh.found = counted.length >= L.events;
    if (!sh.found && counted.length) sh.jolt = sh.events;
    // ---- STOP and START: a steady run that ends, or begins, within `stopIn` frames
    const hits = [...impacts.map(h => h.t), ...ev.filter(e => !e.ex && e.shake).map(e => e.from)];
    const quiet = k => !near[k] && !near[k + 1] && !allowed(t[k]) && !hits.some(h => t[k] >= h - 3 * F && t[k] <= h + L.stopNear);
    const steps = fr.filter(k => k + 1 < n && shot[k + 1] === s && !brk[k]), inShot = new Set(steps);
    const spd = { place: new Map(), aim: new Map() };
    for (const k of steps) {
      const f = forward(quat[k]), m = move[k], along = dot(m, f), across = len([m[0] - along * f[0], m[1] - along * f[1], m[2] - along * f[2]]), fv = Math.max(fov[k], 1e-3);
      spd.place.set(k, Math.hypot(Math.atan(across / dep) * D / fv * 100, 50 * Math.abs(along) / dep)); spd.aim.set(k, len(turn[k]) * D / fv * 100);
    }
    for (const of of L.stopAim ? ['place', 'aim'] : ['place']) {
      const v = k => inShot.has(k) ? spd[of].get(k) : null;
      let skip = -1;
      for (const k of steps) {
        if (k <= skip) continue;
        const v0 = v(k); if (!(v0 > 0)) continue;
        for (const kind of ['stop', 'start']) {
          const dir = kind === 'stop' ? 1 : -1, run = Array.from({ length: L.stopHold }, (_, j) => v(k - dir * j)), rest = v(k + dir * L.stopIn);
          const still = Array.from({ length: L.stopRest }, (_, j) => v(k + dir * (L.stopIn + j)));   // (and it stays at rest)
          if (run.some(x => x === null || x < L.stopKeep * v0 || x * L.stopKeep > v0) || rest === null || rest > L.stopTo * v0 || v0 - rest < L.stopScreen || still.some(x => x === null || x > 2 * L.stopTo * v0)) continue;
          const from = kind === 'stop' ? k : k - L.stopIn, to = kind === 'stop' ? k + L.stopIn : k;
          let ok = true; for (let j = from; j <= to; j++) if (!quiet(j)) ok = false; if (!ok) continue;
          const m = kind === 'stop' ? [k, k + 1, k + 2] : [k - 2, k - 1, k];
          sh.stops.push({ t: +t[kind === 'stop' ? k + 1 : k].toFixed(3), kind, of, from: +(kind === 'stop' ? v0 : rest).toFixed(2), to: +(kind === 'stop' ? rest : v0).toFixed(2), frames: L.stopIn, speeds: m.map(j => of === 'place' ? +(len(move[j]) * fps).toFixed(2) : +(len(turn[j]) * D * fps).toFixed(1)) });
          skip = k + L.stopIn + 1;
        }
      }
    }
    sh.stop = sh.stops.length > 0;
    if (sh.stop) sh.whyStop = sh.stops.map(x => `the lens's ${x.of === 'place' ? 'travel' : 'turn'} ${x.kind === 'stop' ? 'stops' : 'starts'} within ${x.frames} frames at ${x.t.toFixed(2)} s: the picture's motion ${x.from}% -> ${x.to}% of its height a frame (${x.speeds.join(', ')} ${x.of === 'place' ? 'm/s' : 'deg/s'})`).join('; ');
    if (sh.found) sh.why = `${counted.length} jerks in ${(counted.at(-1).to - counted[0].from + F).toFixed(2)} s: the picture jumps up to ${sh.screen}% of its height in a frame (the lens's place ${sh.place} cm/frame^2 at ${sh.depth} m, its aim ${sh.aim}%${sh.fov ? `, its zoom ${sh.fov} deg` : ''}); between them it moves by ${sh.smooth.place} mm/frame^2`;
    out.push(sh);
  }
  return { shots: out, found: out.filter(s => s.found), stopped: out.filter(s => s.stop) };
}

// HELD JITTER: a held thing that jumps in its holder's hand (the user on Broken Blocks episode 3, clip 23 at 0:39,
// 2026-12-21: "this soldier's sword flickers and changed positions quickly. We saw this issue before"; B-30). The rig's
// last guard turned a grazing blade 17 degrees out of its holder, about one axis on one frame and another on the next.
//
// heldJitter(track, o) judges every held thing, frame by frame, as heldTrack (cineHeld.js) or the scout's undrawn pass
// (film/scripts/lensPass.mjs) reads it:
//   track = { fps, things: [{ who, name, hand, n: [frame numbers], shot: [index], q: [[x, y, z, w]] (its rotation in its
//             own hand), c: [[x, y, z, w]] (its rotation against the holder's chest), tip: [[x, y, z]] (its far end against
//             the chest, m) }], shots: [{ name }], impacts: [{ t }], allow: [{ who, from, to, why }] }
// A thing held is fixed in its fist, or turned in it as smoothly as the arm moves (a pole kept upright). A blow moves the
// HAND: the thing's angle to it stays, and its tip speeds up and slows down over 3 frames or more. So these are jumps:
//   step      it turns `turn` (6) degrees or more in the hand in one frame, over `lone` (3) times what it turns in the frame
//             before and in the frame after
//   reverse   it turns `turn` or more in the hand one way and, the next frame, `turn` or more back
//   tip       with the hand itself: the tip goes `tip` (0.1 m) or more one way and, the next frame, as much back, or goes
//             2 x `tip` in one frame over `lone` + 1 times the frames either side
// A turn in the hand counts only as far as the thing is seen to turn: a wrist that takes over from a carry at the same
// angle changes the hand and not the thing (the lesser of its turn in the hand and its turn against the chest). Not
// judged: a cut (only frames of one shot that follow one another are compared), a thing let go, picked up or changing
// hands (a new stretch), what the page allows (pilot.heldAllow), and the tip within `near` (3) frames of a declared blow.
// Returns [{ who, name, hand, shot, from, to, jumps, kinds, turn (deg), tip (m), text }], jumps within `gap` (15) frames joined.
export const HELD_JITTER = { turn: 6, tip: .1, lone: 3, near: 3, gap: 15 };
export function heldJitter(track, o = {}) {
  const L = { ...HELD_JITTER, ...o }, F = 1 / (track?.fps ?? 30), found = [];
  for (const th of track?.things ?? []) {
    const { n, shot, q, c, tip } = th, w = [], u = [], v = [];
    for (let i = 0; i + 1 < n.length; i++) { const next = n[i + 1] === n[i] + 1 && shot[i] === shot[i + 1]; w.push(next ? turnOf(q[i], q[i + 1]).map(x => x * D) : null); u.push(next ? len(turnOf(c[i], c[i + 1])) * D : 0); v.push(next ? sub(tip[i + 1], tip[i]) : null); }
    // (what is seen to turn: the turn in the hand, no more than the turn against the chest)
    const seen = i => w[i] ? Math.min(len(w[i]), u[i]) : null, back = (a, b) => dot(a, b) < -.5 * len(a) * len(b);
    let open = null;
    for (let i = 0; i < w.length; i++) {
      if (!w[i]) continue; const t = n[i + 1] * F, a = seen(i), kinds = [];
      if ((track.allow ?? []).some(x => (!x.who || x.who === th.who) && t >= x.from - 1e-6 && t <= x.to + 1e-6)) continue;
      const pair = i + 1 < w.length && w[i + 1], before = i > 0 && w[i - 1], both = pair && before; // (a step is judged with a frame either side: not at a cut)
      if (a >= L.turn && both && a > L.lone * Math.max(len(w[i - 1]), len(w[i + 1]))) kinds.push('step');
      if (a >= L.turn && pair && seen(i + 1) >= L.turn && back(w[i], w[i + 1])) kinds.push('reverse');
      if (!(track.impacts ?? []).some(h => Math.abs(h.t - t) <= (L.near + .5) * F)) {
        const m = len(v[i]);
        if ((pair && m >= L.tip && len(v[i + 1]) >= L.tip && back(v[i], v[i + 1])) || (both && m >= 2 * L.tip && m > (L.lone + 1) * Math.max(len(v[i - 1]), len(v[i + 1])))) kinds.push('tip');
      }
      if (!kinds.length) continue;
      if (open && n[i + 1] - open.last <= L.gap && open.s === shot[i]) { open.jumps++; open.last = n[i + 1]; } else { open = { s: shot[i], first: n[i + 1], last: n[i + 1], jumps: 1, kinds: new Set(), turn: 0, tip: 0 }; found.push({ th, open }); }
      for (const k of kinds) open.kinds.add(k); open.turn = Math.max(open.turn, a); open.tip = Math.max(open.tip, len(v[i]));
    }
  }
  return found.map(({ th, open: e }) => {
    const r = { who: th.who, name: th.name, hand: th.hand, shot: track.shots?.[e.s]?.name ?? null, from: +(e.first * F).toFixed(3), to: +(e.last * F).toFixed(3), jumps: e.jumps, kinds: [...e.kinds], turn: +e.turn.toFixed(1), tip: +e.tip.toFixed(3) };
    r.text = `it jumps in the ${r.hand === 'L' ? 'left' : 'right'} hand ${r.jumps} time${r.jumps > 1 ? 's' : ''}: up to ${r.turn} degrees and ${(r.tip * 100).toFixed(0)} cm at its tip from one frame to the next (${r.kinds.join(', ')})`; return r;
  }).sort((a, b) => a.from - b.from);
}
