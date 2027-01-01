// The Horde's men on the ground (clip 9, round 02, B-11, 2026-12-18; "raiders simply went through the wall"): every man has his OWN route, laid out from the set's own footprints
// and nothing else: the palisade and its posts, the ram's frame and trunk, the houses, the hay, the wheat. No formation walks through the gate: the host stands massed outside as 22
// blocks of 3 x 5, and at the burst the men leave it one after another, each timed to reach the pinch beside the ram's frame at his own slot, and pass the gate in four lanes (two a
// side, shoulder to shoulder, one every 0.2 s a lane): a stream that funnels into the gateway. Inside they run along the yard's north and south sides (round the fights), take the
// ring's places round the huddle's ground (an open ring, its gap to the east where the lens stands), and when the families break (`closeAt`) walk in on it, each on his own beat.
// Pure (no three, no page): `node` can audit the routes against a blocked grid (`audit9.mjs`). Place coordinates (metres, Westmarch's own; the gate's plane is x -40..-39).
import { cadence, strideOf } from '../../../../cineArmyBattle.js';

const PI = Math.PI, TAU = 2 * PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
const dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

/** The ram's footprint (the frame on its wheels, and the trunk's line out of it to the gate): place rectangles [x0, z0, x1, z1] a man may not stand in. */
export const RAM_RECTS = [[-46.6, -1.2, -41.1, 2.2], [-46.6, 0.0, -39.8, 1.0]];
/** The gate's two leaves swung in (field.js buildLeaves: hinged at z -2 and 3 on x -39.5, 2.5 m long, .3 thick, lying along +x at the open angle up to 1.56 rad): solids from the burst on (the gate is shut, and nobody inside it, before). */
export const LEAF_RECTS = [[-39.7, -2.25, -36.8, -1.72], [-39.7, 2.72, -36.8, 3.25]];

/** A way across the yard that keeps off every solid (inflated .5 m) and out of `keep` (rectangles [x0, z0, x1, z1], grown by `grow` m: the fights' ground), found on a 0.5 m grid and pulled straight. */
function makeRouter(blocked, keep) {
  const X0 = -44, Z0 = -37, NX = 190, NZ = 148, C = .5, grids = new Map();
  const gridOf = grow => { const q = Math.round(grow * 2); if (grids.has(q)) return grids.get(q); const g = new Uint8Array(NX * NZ);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = X0 + (i + .5) * C, z = Z0 + (j + .5) * C;
      let b = false; for (const [a, d] of [[0, 0], [.62, 0], [-.62, 0], [0, .62], [0, -.62], [.45, .45], [-.45, -.45], [.45, -.45], [-.45, .45]]) if (blocked(x + a, z + d)) { b = true; break; }
      if (!b) for (const [x0, z0, x1, z1] of keep) if (x > x0 - q / 2 && x < x1 + q / 2 && z > z0 - q / 2 && z < z1 + q / 2) { b = true; break; }
      g[i * NZ + j] = b ? 1 : 0; }
    grids.set(q, g); return g; };
  const cellOf = (x, z) => [clamp(Math.floor((x - X0) / C), 0, NX - 1), clamp(Math.floor((z - Z0) / C), 0, NZ - 1)];
  const free = (g, x, z) => { const [i, j] = cellOf(x, z); return !g[i * NZ + j]; };
  const los = (g, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let k = 0; k <= n; k++) if (!free(g, lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n))) return false; return true; };
  // the cells a man can reach from the gate's inside at all (no spot in a house's room)
  const seen = (() => { const g = gridOf(0), s = new Uint8Array(NX * NZ), q = [cellOf(-34, .5)]; s[q[0][0] * NZ + q[0][1]] = 1;
    for (let n = 0; n < q.length; n++) { const [i, j] = q[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NX || y >= NZ || s[x * NZ + y] || g[x * NZ + y]) continue; s[x * NZ + y] = 1; q.push([x, y]); } } return s; })();
  const reach = (x, z) => { const [i, j] = cellOf(x, z); return !!seen[i * NZ + j]; };
  const route = function (from, to, grow = 0) {
    const g = gridOf(grow); if (los(g, from, to)) return [to];
    const [si, sj] = cellOf(...from), [ti, tj] = cellOf(...to), N = NX * NZ, cost = new Float32Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), closed = new Uint8Array(N), open = [], push = (n, f) => { open.push([f, n]); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
    const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === i) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top[1]; };
    const s = si * NZ + sj, t = ti * NZ + tj; cost[s] = 0; push(s, 0);
    while (open.length) { const n = pop(); if (closed[n]) continue; closed[n] = 1; if (n === t) break; const ni = Math.floor(n / NZ), nj = n % NZ;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const a = ni + di, b = nj + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const m = a * NZ + b; if (g[m] && m !== t) continue;
        const c = cost[n] + (di && dj ? 1.414 : 1); if (c < cost[m]) { cost[m] = c; prev[m] = n; push(m, c + Math.hypot(a - ti, b - tj)); } } }
    if (prev[t] < 0) return null;
    const cells = []; for (let n = t; n >= 0; n = prev[n]) cells.push([X0 + (Math.floor(n / NZ) + .5) * C, Z0 + (n % NZ + .5) * C]); cells.reverse(); cells[0] = from; cells[cells.length - 1] = to;
    const out = []; let a = 0; while (a < cells.length - 1) { let b = cells.length - 1; while (b > a + 1 && !los(g, cells[a], cells[b])) b--; out.push(cells[b]); a = b; }
    return out;
  };
  route.reach = reach; return route;
}

export function planHorde({ tBurst, closeAt, hc = [4.5, .5], gate = [-40, .5], blocked = () => false, wedge = 60 * PI / 180, count = 330, keep = [[-33, -17, -23, 12]], extras = [], chase = null, slotStep = .2, slotPair = .09 }) {
  // (a man's own line: the router's corners moved sideways by his own amount where the ground is clear, so no two share one line)
  const clear = (x, z) => !blocked(x, z) && ![[.65, 0], [-.65, 0], [0, .65], [0, -.65]].some(([a, b]) => blocked(x + a, z + b)) && !keep.some(([x0, z0, x1, z1]) => x > x0 - .5 && x < x1 + .5 && z > z0 - .5 && z < z1 + .5) && !RAM_RECTS.some(([x0, z0, x1, z1]) => x > x0 - .5 && x < x1 + .5 && z > z0 - .5 && z < z1 + .5);
  const lineClear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .4); for (let k = 0; k <= n; k++) if (!clear(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n))) return false; return true; };
  const shift = (from, via, amt) => { const pts = [from, ...via], out = [from]; for (let i = 1; i < pts.length; i++) { let q = pts[i];
      if (i < pts.length - 1) { const a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, cand = [q[0] - dz / L * amt, q[1] + dx / L * amt]; if (lineClear(out.at(-1), cand) && lineClear(cand, b)) q = cand; }
      out.push(q); } return out.slice(1); };
  const router = makeRouter((x, z) => blocked(x, z) || RAM_RECTS.concat(LEAF_RECTS).some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1), keep);
  const RANKS = [{ x: -49.5, zs: 11 }, { x: -57.5, zs: 11 }], at = [];
  for (const [r, { x, zs }] of RANKS.entries()) for (let j = 0; j < zs; j++) at.push({ r, x: x + (hs(r, j) - .5) * 1.2, z: gate[1] + (j - (zs - 1) / 2) * 4.7 + (hs(r + 3, j) - .5) * .8 });
  const units = at.sort((a, b) => a.r - b.r || Math.abs(a.z - gate[1]) - Math.abs(b.z - gate[1])).map((u, k) => ({ ...u, k }));
  const men = [];
  for (const u of units) for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
    const id = u.k * 15 + row * 3 + col, h = n => hs(id, n);
    men.push({ id, k: u.k, torch: u.k % 2 === 1, row, x0: u.x - row * 1.4 + (h(1) - .5) * .5, z0: u.z + (col - 1) * 1.25 + (h(2) - .5) * .5 + (row % 2 ? .35 : 0),
      v: 5.7 + 1.0 * h(3), vClose: 2.2 + .6 * h(4), tall: lerp(.96, 1.04, h(5)), ph0: h(6) * TAU, h });
  }
  // the full figures that stand with the host at the ram (the crew, the leader): each at his own mark, in the stream like the rest (`extras`: [{ x, z, v, lane, delay }])
  const ex = extras.map((e, i) => { const id = 1000 + i, h = n => hs(id, n); return { id, k: -1, torch: false, row: 0, extra: i, x0: e.x, z0: e.z, v: e.v ?? 5.8, vClose: 2.4, tall: 1, ph0: h(6) * TAU, h, laneFix: e.lane, delay: e.delay ?? 0, side: e.z < gate[1] ? -1 : 1 }; });
  // ---- the way in: each man's side (north z < gate, south), his lane, the length of his way to the pinch, and his slot
  men.sort((a, b) => a.z0 - b.z0);
  const nNorth = Math.round(men.length / 2);
  men.forEach((m, i) => { m.side = i < nNorth ? -1 : 1; });
  men.push(...ex);
  for (const m of men) {
    const k1 = m.id % 2;                                                                             // (the lane: .85 m or 1.6 m clear of the trunk's line)
    m.lane = m.laneFix ?? .95 + .5 * k1; const s = m.side;
    m.creep = m.extra !== undefined ? [[1, 0], [2, 0]] : [[tBurst - 9 + 3 * m.h(7), .7], [tBurst - 4 + 2 * m.h(8), .65]];
    m.c = m.extra !== undefined ? [m.x0, m.z0] : [m.x0 + 1.35, m.z0];
    const pts = [m.c];
    if (m.c[0] < -47.4) pts.push([-47.6 - .5 * m.h(9), gate[1] + s * (4.0 + .4 * m.h(10))]);          // (round the ram's frame, never across it)
    pts.push([-42.0, gate[1] + s * 3.5], [-40.9, gate[1] + s * 2.75], [-40.3, gate[1] + s * m.lane]);
    m.toPinch = pts; m.dA = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  }
  for (const side of [-1, 1]) {
    const L = men.filter(m => m.side === side).sort((a, b) => a.dA - b.dA);
    L.forEach((m, n) => { const slot = tBurst + .9 + Math.floor(n / 2) * slotStep + (n % 2) * slotPair; m.tPinch = Math.max(slot, tBurst + .15 + (m.delay ?? 0) + m.dA / m.v); });
  }
  // ---- the ring's places: an open ring round the huddle's ground, rows of men 1.1 m apart, the gap east (where the lens stands); each place has the man's outer standing and his inner one
  const spots = [];
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const R = 8 + 1.1 * r, arc = (TAU - 2 * wedge) * R, n = Math.floor(arc / .98);
    for (let k = 0; k < n; k++) {
      const jr = hs(r * 97 + k, 21) - .5, ja = hs(r * 97 + k, 22) - .5, th = wedge + (TAU - 2 * wedge) * (k + .5 + (chase?.heels ? 1.3 : .55) * ja) / n, Ro = R + (chase?.heels ? 2.6 : .5) * jr;   // (clip 9, B-11: the ring is a crowd, its rows meshed and ragged, never a drawn line)
      const ox = hc[0] + Ro * Math.cos(th), oz = hc[1] + Ro * Math.sin(th);
      const phi0 = lerp(35 * PI / 180, TAU - 35 * PI / 180, (th - wedge) / (TAU - 2 * wedge)), Ri0 = (4.3 + 1.1 * r);
      const free = (x, z) => [[0, 0], [1.0, 0], [-1.0, 0], [0, 1.0], [0, -1.0], [.75, .75], [-.75, -.75], [.75, -.75], [-.75, .75]].every(([a, b]) => !blocked(x + a, z + b));
      if (!router.reach(ox, oz) || !router.reach(hc[0] + Ri0 * Math.cos(phi0), hc[1] + Ri0 * Math.sin(phi0)) || !free(ox, oz) || !free(hc[0] + Ri0 * Math.cos(phi0), hc[1] + Ri0 * Math.sin(phi0))) continue;
      const phi = lerp(35 * PI / 180, TAU - 35 * PI / 180, (th - wedge) / (TAU - 2 * wedge)), Ri = (4.3 + 1.1 * r) + .3 * (hs(r * 97 + k, 23) - .5);
      const ix = hc[0] + Ri * Math.cos(phi), iz = hc[1] + Ri * Math.sin(phi);
      spots.push({ th, r, out: [ox, oz], inn: [ix, iz], north: Math.sin(th) < 0 });
    }
  }
  const key = s => Math.round(Math.abs(dAng(PI, s.th)) / (15 * PI / 180)) * 100 - s.r;                // (far angles first, inner rows first within a bin)
  const spotsN = spots.filter(s => s.north).sort((a, b) => key(b) - key(a)), spotsS = spots.filter(s => !s.north).sort((a, b) => key(b) - key(a));
  const take = { [-1]: spotsN, 1: spotsS };
  for (const side of [-1, 1]) {
    const L = men.filter(m => m.side === side).sort((a, b) => a.tPinch - b.tPinch);
    L.forEach(m => { m.spot = take[side].shift() ?? (take[-side].pop()); });
  }
  const lacking = men.filter(m => !m.spot).length;
  // ---- each man's keys: [t, x, z, face?]; a key with the same place as the last is a wait
  for (const m of men) {
    const s = m.side, K = [[0, m.x0, m.z0]];
    let [t1, d1] = m.creep[0], [t2, d2] = m.creep[1];
    K.push([t1, m.x0, m.z0], [t1 + d1 / 1.3, m.x0 + d1, m.z0], [t2, m.x0 + d1, m.z0], [t2 + d2 / 1.3, m.x0 + d1 + d2, m.z0]);
    // from the pinch's start: the time he leaves his place is the pinch's slot less his way at his speed
    const p = m.toPinch, tStart = m.tPinch - m.dA / m.v; let t = Math.max(tStart, t2 + .6);
    K.push([t, ...p[0]]);
    const walk = (to, v) => { const prev = K.at(-1), d = Math.hypot(to[0] - prev[1], to[1] - prev[2]); if (d < 1e-6) return; t = prev[0] + d / v; K.push([t, to[0], to[1]]); };
    for (const q of p.slice(1)) walk(q, m.v);
    walk([-38.5, gate[1] + s * m.lane], m.v); walk([-36.5, gate[1] + s * m.lane], m.v); walk([-34.8, gate[1] + s * (m.lane + 1.0 + 2.6 * m.h(14))], m.v);
    const sp = m.spot; if (sp) {
      const from = K.at(-1).slice(1), via0 = router(from, sp.out, 2.2 * m.h(12)) ?? router(from, sp.out, 0) ?? (m.noWay = true, [sp.out]), via = shift(from, via0, (m.h(15) - .5) * 3.2); for (const q of via) walk(q, m.v); m.tOut = t;
      const face = yawOf(hc[0] - sp.out[0], hc[1] - sp.out[1]); m.faceOut = face;
      const tc0 = Math.max(closeAt + .15 * sp.r + .5 * m.h(13), t + .3);
      // round 04 (the lead's look, B-11: no still rows): until the ring closes each man ambles about his place, a step or two out and back, pausing on his own beat (`chase.heels`, clip 9)
      if (chase?.heels) { let n = 0; while (t < tc0 - 2.6 && n < 14) { const a = m.h(40 + n) * TAU, d = 1.1 + 2.4 * m.h(60 + n), q = [sp.out[0] + Math.cos(a) * d, sp.out[1] + Math.sin(a) * d]; n++;
          if (!clear(q[0], q[1]) || !lineClear([K.at(-1)[1], K.at(-1)[2]], q)) continue; walk(q, 1.0 + .5 * m.h(70 + n)); K.push([t + .2 + 1.4 * m.h(80 + n), q[0], q[1]]); t = K.at(-1)[0]; }
        if (t < tc0 - .8) walk(sp.out, 1.3); }
      const tc = Math.max(tc0, t + .3); K.push([tc, ...sp.out]); t = tc;
      if (chase) {
        // round 03 (B-12): the families break and run east along the main street; the Horde runs after them: each man creeps in a step or two, then, at his own time, runs by his own way to the street's east half (x 29, his own lane) and on east along it
        const R0 = Math.hypot(hc[0] - sp.out[0], hc[1] - sp.out[1]) || 1, cp = [sp.out[0] + (hc[0] - sp.out[0]) / R0 * 1.6, sp.out[1] + (hc[1] - sp.out[1]) / R0 * 1.6];
        if (chase.heels) { for (const f of [.34, .68]) { walk([sp.out[0] + (cp[0] - sp.out[0]) * f, sp.out[1] + (cp[1] - sp.out[1]) * f], 1.3); K.push([t + .25 + .9 * m.h(90 + f * 10), ...K.at(-1).slice(1)]); t = K.at(-1)[0]; } }   // (the ring closes a step at a time)
        walk(cp, 1.3); m.tIn = t; m.faceIn = yawOf(hc[0] - cp[0], hc[1] - cp[1]);
        const east = !!chase.heels && cp[0] >= (chase.eastFrom ?? 7);   // (round 04, F1/F2: `heels`: every man on the families' heels at his own beat; the east arm of the ring, who stand ahead of the families, run in the outer lanes and later)
        const zl = east ? chase.lane0 + (m.h(21) < .5 ? -1 : 1) * (3.6 + 2.2 * m.h(23)) : chase.lane0 + (m.h(21) - .5) * chase.laneW, zN = chase.lane0 + (m.h(21) - .5) * 3.2, vR0 = chase.v0 + chase.dv * m.h(19) * (east ? .45 : 1), vR = Math.min(vR0, chase.cap ? chase.cap(zl) : 99), E = [chase.xStreet, zl];   // (`cap(lane)`: no man runs faster than the family in his lane, less than a stride behind: nobody runs through a runner)
        const way = router(cp, E, 0) ?? (m.noWay = true, [E]), len = way.reduce((a, q, i) => a + Math.hypot(q[0] - (i ? way[i - 1][0] : cp[0]), q[1] - (i ? way[i - 1][1] : cp[1])), 0);
        const tGo = chase.heels ? Math.max(t + .2, chase.tFlee + (east ? (cp[0] - 5.5) / 5.0 + (chase.eastGap ?? 1.1) + .6 * m.h(22) : (chase.lag ?? .2) + .6 * m.h(22))) : Math.max(chase.tFlee + .9 + .7 * m.h(22), chase.tArr0 + (chase.tArr1 - chase.tArr0) * m.h(20) - len / vR, t + .2, chase.tFlee + .3 + (cp[0] + 6 - 4.4) / 4.9);   // (never before the slowest of the families has run 6 m past his place)
        K.push([tGo, ...cp]); t = tGo; m.tGo = tGo; m.vR = vR;
        for (const q of way) walk(q, vR); walk([chase.xGate, zN], vR); walk([chase.xEnd, zN], vR);
      } else {
      for (const q of router(sp.out, sp.inn, 0) ?? (m.noWay = true, [sp.inn])) walk(q, m.vClose); m.tIn = t; m.faceIn = yawOf(hc[0] - sp.inn[0], hc[1] - sp.inn[1]); }
    }
    K.push([t + 60, K.at(-1)[1], K.at(-1)[2]]);
    m.keys = K;
    // the segments: each walked seg speeds up where he starts from a stand and slows where he stops (as cineGait's route does), and his feet follow the ground: the phase is the distance walked
    m.segs = [];
    for (let i = 1; i < K.length; i++) {
      const [ta, xa, za] = K[i - 1], [tb, xb, zb] = K[i], dt = tb - ta, d = Math.hypot(xb - xa, zb - za);
      m.segs.push({ ta, tb, xa, za, xb, zb, d, dt, v: dt > 1e-6 ? d / dt : 0, yaw: d > 1e-6 ? yawOf(xb - xa, zb - za) : null });
    }
    m.segs.forEach((g, i) => { const mv = g.v > .12, prev = m.segs[i - 1], next = m.segs[i + 1];
      g.a0 = mv && (!prev || prev.v <= .12) ? Math.min(.42, .4 * g.dt) : 0; g.a1 = mv && (!next || next.v <= .12) ? Math.min(.42, .4 * g.dt) : 0;
      g.vc = mv ? g.d / (g.dt - g.a0 / 2 - g.a1 / 2) : 0; });
    let ph = m.ph0; for (const g of m.segs) { g.ph = ph; if (g.v > .12) ph += g.d * PI * cadence(g.vc) / g.vc; }
    // a standing seg takes the heading of the one before it, then faces the ring's middle when he has arrived on his place
    let last = yawOf(1, 0);
    for (const g of m.segs) { if (g.yaw === null) g.yaw = last; else last = g.yaw; }
    m.hold = (m.spot && m.keys.length) ? [m.faceOut, m.faceIn] : [null, null];
    if (!m.spot) { m.tOut = Infinity; m.tIn = Infinity; }                                                 // (tOut: arrived on the outer place; tIn: arrived on the inner)
  }
  const cache = new Map();
  /** { x, z, yaw, speed, stride, phase } of man m at t */
  function stateOf(m, t) {
    const S = m.segs; let i = cache.get(m) ?? 0; if (t < S[i].ta) i = 0; while (i < S.length - 1 && t >= S[i].tb) i++; cache.set(m, i);
    const g = S[i], moving = g.v > .12, tau = clamp(t - g.ta, 0, g.dt);
    let sd = 0, v = 0;                                                                                  // (distance along the seg and the speed now)
    if (moving) { const { a0, a1, vc, dt, d } = g;
      if (a0 && tau < a0) { sd = .5 * vc * tau * tau / a0; v = vc * tau / a0; }
      else if (a1 && tau > dt - a1) { const r = dt - tau; sd = d - .5 * vc * r * r / a1; v = vc * r / a1; }
      else { sd = (a0 ? .5 * vc * a0 : 0) + vc * (tau - a0); v = vc; } }
    const k = moving ? clamp(sd / g.d) : clamp((t - g.ta) / Math.max(1e-6, g.dt)), x = lerp(g.xa, g.xb, k), z = lerp(g.za, g.zb, k);
    let yaw = g.yaw;
    // a turn is made over .3 s, not in one frame
    if (i > 0) { const gp = S[i - 1], kk = clamp((t - g.ta) / .3); if (kk < 1) { const from = gp.yaw; yaw = from + dAng(from, yaw) * kk; } }
    else if (moving) yaw = g.yaw;
    if (!moving && m.spot && t >= m.tOut - .001) { const f = t >= m.tIn - .001 ? m.hold[1] : m.hold[0], gp = S[i - 1]; if (gp && t - g.ta < .6) yaw = gp.yaw + dAng(gp.yaw, f) * clamp((t - g.ta) / .6); else yaw = f; }
    return { x, z, yaw, speed: v, stride: strideOf(v), phase: g.ph + (moving ? sd * PI * cadence(g.vc) / g.vc : 0) };
  }
  return { men, units, spots, stateOf, lacking, hc, noWay: men.filter(m => m.noWay).length };
}

/** Every man at every `step` seconds against the set: in a solid, in the ram's footprint, through another man. Returns { solid, ram, press, worst } with the first samples of each. */
export function auditHorde(plan, { blocked, from = 0, to = 54, step = .1, extra = () => false, r = .27 } = {}) {
  const out = { solid: [], ram: [], leaf: [], extra: [], press: 0, pressWorst: null, steps: 0 };
  for (let t = from; t <= to; t += step) {
    const P = plan.men.map(m => ({ m, ...plan.stateOf(m, t) })); out.steps++;
    for (const p of P) {
      if (blocked(p.x, p.z) || blocked(p.x + r, p.z) || blocked(p.x - r, p.z) || blocked(p.x, p.z + r) || blocked(p.x, p.z - r)) out.solid.push({ t: +t.toFixed(2), id: p.m.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
      if (LEAF_RECTS.some(([x0, z0, x1, z1]) => p.x > x0 - r && p.x < x1 + r && p.z > z0 - r && p.z < z1 + r)) out.leaf.push({ t: +t.toFixed(2), id: p.m.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
      if (RAM_RECTS.some(([x0, z0, x1, z1]) => p.x > x0 - r && p.x < x1 + r && p.z > z0 - r && p.z < z1 + r)) out.ram.push({ t: +t.toFixed(2), id: p.m.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
      if (extra(p.x, p.z, t)) out.extra.push({ t: +t.toFixed(2), id: p.m.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
    }
    const grid = new Map(); for (const p of P) { const key = `${Math.floor(p.x / .5)},${Math.floor(p.z / .5)}`; (grid.get(key) ?? grid.set(key, []).get(key)).push(p); }
    for (const p of P) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of grid.get(`${Math.floor(p.x / .5) + a},${Math.floor(p.z / .5) + b}`) ?? []) if (q.m.id > p.m.id && Math.hypot(p.x - q.x, p.z - q.z) < .42) { out.press++; if (!out.pressWorst) out.pressWorst = { t: +t.toFixed(2), a: p.m.id, b: q.m.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2) }; }
  }
  return out;
}

/**
 * The crowd steps aside for the full figures (B-39, 2026-12-28: men of the copies ran through the ram's crew, the torch-bearer and the children).
 * men[i][m], figs[i][f]: [x, z] of every head at step i, dt seconds apart (heads: a running man's is half a metre ahead of his feet); figs may hold null.
 * Each man looks `ahead` seconds along his way and the figures'; where a head would come within r of his he veers off, away from it at their nearest, no faster than
 * `vmax`, and drifts back at `vback` when his own way is free. Returns off[i][m] = [dx, dz]: laid on his route it never jumps. (A rule of one frame alone does: a man
 * whose way crosses a figure's must change sides in one frame.) blocked(x, z, m, i): ground he may not step onto. The tool that bakes it: broken-blocks/tools/bake-sidestep.mjs.
 */
export function sidestep(men, figs, { dt = 1 / 15, r = .8, ahead = 1, vmax = 2.4, vback = .7, blocked = null } = {}) {
  const N = men.length, K = Math.round(ahead / dt), out = men.map(row => row.map(() => [0, 0]));
  for (let m = 0; m < (men[0]?.length ?? 0); m++) {
    /** the nearest any figure comes to him from step i on, with the offset o: { gap (r less the distance), k (steps from now), dir } of the most pressing one */
    const press = (i, o) => { let best = null; for (let k = 0; k <= K && i + k < N; k++) { const p = men[i + k][m]; for (let j = 0; j < figs[i + k].length; j++) { const f = figs[i + k][j]; if (!f) continue; const dx = p[0] + o[0] - f[0], dz = p[1] + o[1] - f[1], d = Math.hypot(dx, dz); if (d >= r) continue;
        const need = (r - d) / Math.max(1, k); if (!best || need > best.need) best = { need, gap: r - d, k, j, d, dx, dz }; } }
      if (best) { let { dx, dz, d } = best; if (d < .05) { const a = i + best.k, q = men[Math.min(N - 1, a + 1)][m], g = figs[Math.min(N - 1, a + 1)][best.j] ?? figs[a][best.j], vx = q[0] - men[a][m][0] - g[0] + figs[a][best.j][0], vz = q[1] - men[a][m][1] - g[1] + figs[a][best.j][1], v = Math.hypot(vx, vz), sg = m % 2 ? 1 : -1; [dx, dz] = v > 1e-6 ? [-vz / v * sg, vx / v * sg] : [sg, 0]; d = 1; } best.dir = [dx / d, dz / d]; }
      return best; };
    let o = [0, 0]; for (let n = 0; n < 60; n++) { const b = press(0, o); if (!b) break; o = [o[0] + b.dir[0] * Math.min(.1, b.gap + .01), o[1] + b.dir[1] * Math.min(.1, b.gap + .01)]; }   // (at a cut he is already clear)
    out[0][m] = o;
    for (let i = 1; i < N; i++) { const max = vmax * dt; let left = max; o = [...o];
      for (let n = 0; n < 4 && left > 1e-4; n++) { const b = press(i, o); if (!b) break; const step = Math.min(left, b.gap / Math.max(1, b.k * .6) + .004), q = [o[0] + b.dir[0] * step, o[1] + b.dir[1] * step]; left -= step; if (blocked?.(men[i][m][0] + q[0], men[i][m][1] + q[1], m, i)) break; o = q; }
      if (left === max) { const d = Math.hypot(...o); if (d > 0) { const k = Math.max(0, 1 - vback * dt / d), q = [o[0] * k, o[1] * k]; if (!press(i, q) && !blocked?.(men[i][m][0] + q[0], men[i][m][1] + q[1], m, i)) o = q; } }
      out[i][m] = o; }
  }
  return out;
}
/** The baked offset of man id at t: segs = { id: [[t0, [dx, dz, dx, dz, ...] in cm], ...] }, one run a shot, steps of 1 / fps; [0, 0] where he has none. */
export function sidestepAt({ fps = 15, men = {}, cuts = [] } = {}, id, t) {
  const runs = men[id]; if (!runs) return [0, 0]; const shot = cuts.findLast(c => t >= c - 1e-6) ?? 0, run = runs.find(r => Math.abs(r[0] - shot) < 1e-3); if (!run) return [0, 0];
  const a = run[1], n = a.length / 2, u = Math.min(n - 1, Math.max(0, (t - run[0]) * fps)), i = Math.min(n - 1, Math.floor(u)), j = Math.min(n - 1, i + 1), k = u - i; return [0, 1].map(q => (a[2 * i + q] * (1 - k) + a[2 * j + q] * k) / 100);
}
