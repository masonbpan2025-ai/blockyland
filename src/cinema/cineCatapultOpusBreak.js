// Masonry that breaks as blocks: which blocks a boulder knocks out of a wall, the pieces they come away as, and how each
// piece flies, tips, falls, tumbles and comes to rest. Pure numbers (no three.js), run once when the film loads and
// recorded, so a frame is a read at its time t and scrubbing shows the same fall. cineCatapultOpusMasonry.js draws it.
//
//   const brk = breakWall({ t, hit: [x, y, z], push: [x, y, z], out: [nx, ny, nz], cells, solid, ground, sections, shards, seed })
//     cells     [{ x, y, z, id }]: the blocks that leave the wall (whole numbers: the block fills x..x+1)
//     solid     (x, y, z) => is that block still standing after the break (pieces bounce off and slide down it)
//     ground    (x, z) => the ground's height
//     sections  [{ cells: Set of 'x,y,z', at (s after the hit), hinge: [x, y, z], axis: [x, y, z], free (rad) }]: a crown, a
//               balcony bay, a cornice: it stands, tips over its hinge as one body, and comes apart along its joints when
//               it has leaned `free`; its pieces go on with the speed each of them had
//     shards    pieces of the boulder itself: [{ id, size, p, v }]
//   brk.pose(i, t, outP, outQ)   where body i is
//   brk.bodies                   [{ cells: [[dx, dy, dz, size, id]], mass, t0, half }]
//   brk.events                   [{ t, p, speed, mass }]: first landings, for dust and sound
import { G } from './cineCatapultOpusFlight.js';

export const rngOf = seed => { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const key = (x, y, z) => `${x},${y},${z}`;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qAxis = (n, a) => { const s = Math.sin(a / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)]; };
export const qRot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };

/** Cut a set of blocks into pieces along their joints: singles near the blow, bigger lumps away from it (at most `span` a side). */
export function pieces(cells, { hit, near = 2.6, span = [3, 2, 3], max = 12, rnd }) {
  const left = new Map(cells.map(c => [key(c.x, c.y, c.z), c])), order = [...cells].sort((a, b) => dist(a, hit) - dist(b, hit)), out = [];
  for (const c of order) {
    if (!left.has(key(c.x, c.y, c.z))) continue;
    const d = dist(c, hit), want = d < near ? 1 : Math.max(1, Math.round((1 + (d - near) * 2.2) * (.5 + rnd()))), lot = [c], lo = [c.x, c.y, c.z], hi = [c.x, c.y, c.z];
    left.delete(key(c.x, c.y, c.z));
    for (let i = 0; i < lot.length && lot.length < Math.min(want, max); i++) {
      const b = lot[i], nb = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].sort(() => rnd() - .5);
      for (const [x, y, z] of nb) {
        const n = left.get(key(b.x + x, b.y + y, b.z + z)); if (!n || lot.length >= Math.min(want, max)) continue;
        const l = [Math.min(lo[0], n.x), Math.min(lo[1], n.y), Math.min(lo[2], n.z)], h = [Math.max(hi[0], n.x), Math.max(hi[1], n.y), Math.max(hi[2], n.z)];
        if (h[0] - l[0] >= span[0] || h[1] - l[1] >= span[1] || h[2] - l[2] >= span[2]) continue;
        lot.push(n); left.delete(key(n.x, n.y, n.z)); l.forEach((v, k) => { lo[k] = v; hi[k] = h[k]; });
      }
    }
    out.push({ lot, d });
  }
  return out;
}
const dist = (c, h) => Math.hypot(c.x + .5 - h[0], c.y + .5 - h[1], c.z + .5 - h[2]);

export function breakWall({ t, hit, push, out, cells, solid, ground, sections = [], shards = [], seed = 1, burst = 7, near = 2.6, dur = 7, rate = 60, sub = 3, wave = 26, slow = .22 }) {
  const rnd = rngOf(seed), rr = (a, b) => a + (b - a) * rnd(), bodies = [], n = unit(out), pu = unit(push);
  const inSection = new Map(); sections.forEach((s, i) => { for (const k of s.cells) inSection.set(k, i); });
  const add = (list, o) => { // list: [[x, y, z (middle), size, id]]
    let m = 0; const c = [0, 0, 0], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const [x, y, z, s] of list) { const w = s ** 3; m += w; [x, y, z].forEach((v, k) => { c[k] += v * w; lo[k] = Math.min(lo[k], v - s / 2); hi[k] = Math.max(hi[k], v + s / 2); }); }
    c.forEach((v, k) => { c[k] = v / m; });
    bodies.push({ cells: list.map(([x, y, z, s, id]) => [x - c[0], y - c[1], z - c[2], s, id]), mass: m, lo: lo.map((v, k) => v - c[k] + .04), hi: hi.map((v, k) => v - c[k] - .04), half: hi.map((v, k) => (v - lo[k]) / 2),
      p: [...c], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], ...o });
  };
  const loose = cells.filter(c => !inSection.has(key(c.x, c.y, c.z)));
  for (const { lot, d } of pieces(loose, { hit, near, rnd })) {
    // the blow: out of the face in a cone round the hit, most of it back toward where the boulder came from, some of it
    // carried in with the boulder, all of it weaker with the distance; the far ones only lose their footing
    const k = Math.max(0, 1 - d / 6.5), mid = lot.reduce((s, c) => [s[0] + c.x + .5, s[1] + c.y + .5, s[2] + c.z + .5], [0, 0, 0]).map(v => v / lot.length);
    const side = unit([mid[0] - hit[0], mid[1] - hit[1], mid[2] - hit[2]]), inward = d < 2.2 && rnd() < .3, sp = burst * k * rr(.45, 1.25);
    const v = [0, 1, 2].map(j => (inward ? pu[j] * sp * 1.4 : n[j] * sp) + side[j] * sp * .75 + (j === 1 ? sp * rr(.05, .55) : rr(-.6, .6)));
    const t0 = d < near ? d / 60 : d / wave + slow * rnd() * Math.min(1, (d - near) / 3);
    const w = [rr(-1, 1), rr(-1, 1), rr(-1, 1)].map(x => x * (1 + 6 * k) / Math.sqrt(lot.length));
    if (lot.length === 1 && d < near + .8 && rnd() < .62) { // crushed: the block comes away as quarters and eighths
      const c = lot[0]; for (let i = 0; i < 8; i++) { if (rnd() < .3) continue; const o = [i & 1, i >> 1 & 1, i >> 2].map(b => .25 + .5 * b); add([[c.x + o[0], c.y + o[1], c.z + o[2], rr(.28, .5), c.id]], { t0, v0: v.map(x => x * rr(.6, 1.35)), w0: w.map(x => x * 2.2) }); }
    } else add(lot.map(c => [c.x + .5, c.y + .5, c.z + .5, 1, c.id]), { t0, v0: v, w0: w });
  }
  sections.forEach((s, si) => {
    const own = cells.filter(c => inSection.get(key(c.x, c.y, c.z)) === si), ax = unit(s.axis), arm = own.reduce((m, c) => m + Math.hypot(c.x + .5 - s.hinge[0], c.y + .5 - s.hinge[1], c.z + .5 - s.hinge[2]), 0) / own.length;
    for (const { lot } of pieces(own, { hit: [1e4, 0, 0], near: 0, span: s.span ?? [3, 3, 3], max: s.max ?? 14, rnd })) add(lot.map(c => [c.x + .5, c.y + .5, c.z + .5, 1, c.id]), { t0: s.at, hinge: s.hinge, axis: ax, free: s.free ?? .6, arm: Math.max(1.5, arm), kick: s.kick ?? .25, apart: s.apart ?? .5, tip: null });
  });
  for (const s of shards) add([[...s.p, s.size, s.id]], { t0: 0, v0: s.v, w0: s.w ?? [rr(-6, 6), rr(-6, 6), rr(-6, 6)] });

  // ---------------------------------------------------------------- the fall
  let steps = Math.round((dur + 5) * rate); const h = 1 / (rate * sub), N = bodies.length, rec = new Float32Array(N * 7 * (steps + 1)), events = [];
  const pile = new Map(), top = (x, z) => Math.max(ground(x, z), pile.get(Math.floor(x * 2) * 65536 + Math.floor(z * 2)) ?? -1e9);
  const save = (b, i, k) => { const o = (k * N + i) * 7; for (let j = 0; j < 3; j++) rec[o + j] = b.p[j]; for (let j = 0; j < 4; j++) rec[o + 3 + j] = b.q[j]; };
  bodies.forEach((b, i) => {
    const s = [b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]].map(x => x + .08), m = b.mass;
    b.inv = [12 / (m * (s[1] ** 2 + s[2] ** 2)), 12 / (m * (s[0] ** 2 + s[2] ** 2)), 12 / (m * (s[0] ** 2 + s[1] ** 2))];
    b.corners = []; for (let c = 0; c < 8; c++) b.corners.push([c & 1 ? b.hi[0] : b.lo[0], c & 2 ? b.hi[1] : b.lo[1], c & 4 ? b.hi[2] : b.lo[2]]);
    b.home = [...b.p]; b.mode = 'set'; b.quiet = 0; save(b, i, 0);
  });
  // a section leans as one inverted pendulum: every piece of it reads the same angle
  const tilt = new Map(), leanOf = (b, dt) => { const id = `${b.hinge}|${b.t0}`; let s = tilt.get(id); if (!s) { s = { a: 0, w: b.kick / b.arm, at: -1 }; tilt.set(id, s); } if (s.at !== dt) { if (s.at >= 0) { const e = dt - s.at; s.w += G / b.arm * .75 * Math.sin(s.a + .05) * e; s.a += s.w * e; } s.at = dt; } return s; };
  const contact = (b, r, nrm, depth, e, mu) => {
    const vr = [0, 1, 2].map(j => b.v[j]), wxr = cross(b.w, r); for (let j = 0; j < 3; j++) vr[j] += wxr[j];
    const vn = vr[0] * nrm[0] + vr[1] * nrm[1] + vr[2] * nrm[2], lift = Math.min(b.bedded ? .008 : .05, depth * .35); // (a piece that the heap has grown round is eased up, not thrown)
    for (let j = 0; j < 3; j++) b.p[j] += nrm[j] * lift;
    if (vn >= 0) return 0;
    const eff = d => { const c = cross(r, d), l = qRot([-b.q[0], -b.q[1], -b.q[2], b.q[3]], c); return 1 / b.mass + l[0] ** 2 * b.inv[0] + l[1] ** 2 * b.inv[1] + l[2] ** 2 * b.inv[2]; };
    const jn = -(1 + (vn < -2 ? e : 0)) * vn / eff(nrm), tv = [0, 1, 2].map(j => vr[j] - vn * nrm[j]), tl = Math.hypot(...tv);
    const J = nrm.map(v => v * jn); if (tl > 1e-4) { const td = tv.map(v => -v / tl), jt = Math.min(mu * jn, tl / eff(td)); for (let j = 0; j < 3; j++) J[j] += td[j] * jt; }
    for (let j = 0; j < 3; j++) b.v[j] += J[j] / b.mass;
    const L = qRot([-b.q[0], -b.q[1], -b.q[2], b.q[3]], cross(r, J)), dw = qRot(b.q, [L[0] * b.inv[0], L[1] * b.inv[1], L[2] * b.inv[2]]); for (let j = 0; j < 3; j++) b.w[j] += dw[j];
    return -vn;
  };
  // is there ground, a ledge or a heap under its middle, within its own size?
  const under = b => { const [x, y, z] = b.p, reach = Math.hypot(...b.half) + .1; if (y - top(x, z) < reach) return true; for (let Y = Math.floor(y); Y >= y - reach - 1; Y--) if (solid(Math.floor(x), Y, Math.floor(z))) return y - (Y + 1) < reach; return false; };
  for (let k = 1; k <= steps; k++) {
    for (let i = 0; i < N; i++) {
      const b = bodies[i];
      for (let u = 0; u < sub && b.mode !== 'rest'; u++) {
        const dt = (k - 1) / rate + (u + 1) * h;
        if (b.mode === 'set') {
          if (dt < b.t0) continue;
          if (b.hinge) {
            const s = leanOf(b, dt), r = [0, 1, 2].map(j => b.home[j] - b.hinge[j]); b.q = qAxis(b.axis, s.a); const p = qRot(b.q, r); for (let j = 0; j < 3; j++) b.p[j] = b.hinge[j] + p[j];
            // it comes apart from its far end down: a piece lets go when the lean has passed its own joint's share
            b.tip ??= b.free * (.75 + .5 * rnd());
            if (s.a < b.tip) continue;
            b.w = b.axis.map(v => v * s.w); b.v = cross(b.w, p); for (let j = 0; j < 3; j++) { b.v[j] += rr(-b.apart, b.apart); b.w[j] += rr(-.7, .7); }
          } else { b.v = [...b.v0]; b.w = [...b.w0]; }
          b.mode = 'loose'; b.freed = dt;
        }
        b.v[1] -= G * h; const dr = Math.max(0, 1 - .06 * h * (1 + 1 / Math.cbrt(b.mass))); let touched = 0, blow = 0;
        for (let j = 0; j < 3; j++) { b.v[j] *= dr; b.p[j] += b.v[j] * h; }
        const wl = Math.hypot(...b.w); if (wl > 1e-5) { if (wl > 14) for (let j = 0; j < 3; j++) b.w[j] *= 14 / wl; b.q = qMul(qAxis(b.w.map(v => v / wl), Math.min(wl, 14) * h), b.q); const ql = Math.hypot(...b.q); for (let j = 0; j < 4; j++) b.q[j] /= ql; }
        for (const c of b.corners) {
          const r = qRot(b.q, c), x = b.p[0] + r[0], y = b.p[1] + r[1], z = b.p[2] + r[2], g = top(x, z);
          if (y < g) { touched++; blow = Math.max(blow, contact(b, r, [0, 1, 0], g - y, .16, .62)); continue; }
          const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
          if (!solid(X, Y, Z)) continue;
          // out by the nearest open side of the standing block
          let best = null, bd = 9; for (const [a, b2, c2, dd] of [[0, 1, 0, Y + 1 - y], [1, 0, 0, X + 1 - x], [-1, 0, 0, x - X], [0, 0, 1, Z + 1 - z], [0, 0, -1, z - Z], [0, -1, 0, y - Y]]) if (dd < bd && !solid(X + a, Y + b2, Z + c2)) { bd = dd; best = [a, b2, c2]; }
          if (!best) best = n; touched++; blow = Math.max(blow, contact(b, r, best, Math.min(bd, .5), .2, .4));
        }
        if (blow > 3.5 && !b.landed && b.p[1] - top(b.p[0], b.p[2]) < 2.2) { b.landed = dt; events.push({ t: t + dt, p: [b.p[0], top(b.p[0], b.p[2]), b.p[2]], speed: blow, mass: b.mass, i }); }
        const lies = touched > 0 && under(b); // it beds in, and comes to rest, only over something that holds it up: not on a wall's side that it scrapes along
        if (b.met !== undefined && b.p[1] < b.metY - 2) { b.met = undefined; b.bedded = false; } // (off a ledge and down again: it beds in anew where it lands)
        if (lies) { if (b.met === undefined) { b.met = dt; b.metY = b.p[1]; } const late = Math.max(0, dt - b.met - (b.mass > 5 ? .05 : .35)) * (b.mass > 5 ? 2 : 1), f = Math.max(0, 1 - (2.2 + 9 * late) * h), g = Math.max(0, 1 - 7 * late * h); for (let j = 0; j < 3; j++) { b.w[j] *= f; if (j !== 1) b.v[j] *= g; } b.bedded = late > 0; if (late > .5) b.v[1] = Math.min(b.v[1], .6); } // (rubble beds in: it does not dance on the heap, and a heavy piece digs in where it lands)
        if (lies && Math.hypot(...b.v) < .4 && Math.hypot(...b.w) < .9) b.quiet += h; else b.quiet = lies && dt - b.met > 1.6 ? 1 : 0;
        b.still = touched && Math.hypot(...b.v) < .15 && Math.hypot(...b.w) < .25 ? (b.still ?? 0) + h : 0; if (b.still > .8) b.quiet = 1; // (wedged: it has not moved for .8 s)
        if (b.quiet > .2) { // at rest: it stays there, and what lands after it lands on it
          b.mode = 'rest'; b.restAt = dt;
          for (const [cx, cy, cz, s] of b.cells) { const r = qRot(b.q, [cx, cy, cz]), hx = b.p[0] + r[0], hz = b.p[2] + r[2], hy = b.p[1] + r[1] + s * .38; for (let gx = Math.floor((hx - s * .4) * 2); gx <= Math.floor((hx + s * .4) * 2); gx++) for (let gz = Math.floor((hz - s * .4) * 2); gz <= Math.floor((hz + s * .4) * 2); gz++) { const kk = gx * 65536 + gz, was = top(gx / 2 + .25, gz / 2 + .25); if (hy > was && hy - was < 1.7) pile.set(kk, hy); } } // (only on the ground or the heap: a piece caught on a ledge raises nothing under it)
        }
      }
      save(b, i, k);
    }
    if (k >= dur * rate && bodies.every(b => b.mode === 'rest')) { steps = k; break; } // (up to 5 s more than asked, until the last piece lies still)
  }
  dur = steps / rate;
  const pose = (i, tt, P, Q) => {
    const s = Math.min(steps, Math.max(0, (tt - t) * rate)), k = Math.min(steps - 1, Math.floor(s)), f = s - k, a = (k * N + i) * 7, b = a + N * 7;
    let dot = 0; for (let j = 0; j < 4; j++) dot += rec[a + 3 + j] * rec[b + 3 + j]; const sg = dot < 0 ? -1 : 1; let l = 0;
    for (let j = 0; j < 3; j++) P[j] = rec[a + j] + (rec[b + j] - rec[a + j]) * f;
    for (let j = 0; j < 4; j++) { Q[j] = rec[a + 3 + j] * (1 - f) + rec[b + 3 + j] * sg * f; l += Q[j] * Q[j]; } l = Math.sqrt(l) || 1; for (let j = 0; j < 4; j++) Q[j] /= l;
  };
  events.sort((a, b) => a.t - b.t);
  const lastRest = Math.max(0, ...bodies.map(b => b.restAt ?? dur));
  return { t, dur, bodies, events, pose, count: bodies.reduce((s, b) => s + b.cells.length, 0), settled: t + lastRest, unsettled: bodies.filter(b => b.mode !== 'rest').length };
}

/** The blocks a boulder knocks out: a ragged ball round the hit (radius r, its edge moved by a seeded noise), and what stood on them. */
export function crater({ at, r, block, seed = 1, squash = [1, 1, 1], above = 0 }) {
  const rnd = rngOf(seed), out = [], taken = new Set(), R = Math.ceil(r + 1.5), c = at.map(Math.floor);
  for (let x = c[0] - R; x <= c[0] + R; x++) for (let z = c[2] - R; z <= c[2] + R; z++) for (let y = c[1] - R; y <= c[1] + R; y++) {
    const e = rnd(), d = Math.hypot((x + .5 - at[0]) / squash[0], (y + .5 - at[1]) / squash[1], (z + .5 - at[2]) / squash[2]), id = block(x, y, z);
    if (id && d < r + (e - .5) * 1.5) { out.push({ x, y, z, id }); taken.add(key(x, y, z)); }
  }
  // no block hangs in the air over the hole's middle: columns within a third of the radius fall too, `above` blocks up
  if (above) for (const k of [...taken]) { const [x, y, z] = k.split(',').map(Number); if (Math.hypot(x + .5 - at[0], z + .5 - at[2]) > r * .7) continue; for (let i = 1; i <= above; i++) { const id = block(x, y + i, z); if (id && !taken.has(key(x, y + i, z))) { taken.add(key(x, y + i, z)); out.push({ x, y: y + i, z, id }); } } }
  return out;
}
export { key as cellKey };

/** The pieces at rest with nothing under them, at the end of the fall: [{ i, p }]. Held up is a piece with a corner on the ground or on the top of a standing block, or lying on a piece that is held up. */
export function hanging(brk, { solid, ground }) {
  const P = [0, 0, 0], Q = [0, 0, 0, 1], at = brk.bodies.map((b, i) => { brk.pose(i, brk.t + brk.dur, P, Q); const p = [...P], q = [...Q], turn = c => { const r = qRot(q, c); return [p[0] + r[0], p[1] + r[1], p[2] + r[2]]; }; return { i, p, corners: b.corners.map(turn), cells: b.cells.map(([x, y, z, size]) => [...turn([x, y, z]), size]) }; });
  const stands = ([x, y, z]) => { const f = Math.floor, on = d => solid(f(x), f(y - d), f(z)); return y - ground(x, z) < .35 || (!on(-.45) && (on(.35) || on(0))); };
  const held = new Set(at.filter(a => a.corners.some(stands)).map(a => a.i)), lies = (a, b) => a.cells.some(c => b.cells.some(d => { const w = (c[3] + d[3]) / 2; return c[1] > d[1] && c[1] - d[1] < w * 1.3 + .35 && Math.hypot(c[0] - d[0], c[2] - d[2]) < w * 1.1 + .35; }));
  for (let more = true; more;) { more = false; for (const a of at) if (!held.has(a.i) && at.some(b => held.has(b.i) && lies(a, b))) { held.add(a.i); more = true; } }
  return at.filter(a => !held.has(a.i)).map(({ i, p }) => ({ i, p }));
}
