// Clip 19 `through` (E, 2026-12-22, the lead: "Haldor pulls up with Chu's men a few metres off and nobody reacts ... they shy from him and swerve wide"): the men of Chu round Haldor as he hauls in and his
// horse goes up. Two kinds: the runners (the shot's own dozen and more, round 01 F5: each on a line across the lens) and the men who stood in their line within 13 m of him. A runner comes on at his run, sees
// him (each in his own time), checks and leans back from him, swerves wide and runs from him; a standing man sees him come (0.2-0.7 s in, the nearest first), turns and runs. Each looks at him as he checks, then over his shoulder now and then, afraid. Nobody comes within `CLEAR` of
// him or his two, nor of the lens (so the crowd's `drop` never takes a man out of the picture as he runs), and nobody runs through another man or over a fallen one.
// The paths are walked once, 60 steps a second, when the shot is first drawn; the shot reads them (so a frame is the same however it is reached).
const { PI, sin, cos, min, max, hypot, atan2, sqrt } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), lerp = (a, b, k) => a + (b - a) * k;
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };   // (clip19.js's own)
export const CLEAR = { him: 5.2, two: 3.2, lens: 5.3 };
/** B: the battle; sAt(t): its second at the clip's t; him(t), two: [(t) => ...]: where the three horses are; lens(t): where the lens is; from, to: the shot; stop: where he pulls up; solids: [{ x, z, r }] what they run round (the dragon). Returns (st, s) => a changed state, or null. */
export function makeShy({ B, sAt, tAt, him, two, lens, from, to, stop, solids = [], pick = .2 }) {
  let RUN = null; const HZ = 60, N = Math.ceil((to - from) * HZ) + 4;
  let TR = null; const way = () => TR ??= [0, .2, .4, .6, .8, 1].map(k => lens(lerp(from, to, k)));   // (read when first asked for: the page makes its lenses after this)
  const build = () => { const track = way(), s0 = sAt(from), men = [], still = solids.map(q => ({ x: q.x, z: q.z, r: q.r })), L = lens(from + 1.2), vx = stop[0] - L.x, vz = stop[1] - L.z, vn = hypot(vx, vz) || 1, ux = vx / vn, uz = vz / vn, lx = -uz, lz = ux;
    for (const m of B.men) { if (m.kind === 'horse') continue; const p = B.state(m.idx, s0); if (p.hidden) continue;
      if (p.dead > 0) { still.push({ x: p.x, z: p.z, r: .75 }); continue; }
      const d = hypot(p.x - stop[0], p.z - stop[1]), runs = m.side === 'chu' && hash(m.idx, 31) <= pick;
      if (runs) { const h1 = hash(m.idx, 32), h2 = hash(m.idx, 33), h3 = hash(m.idx, 34), sg = hash(m.idx, 35) < .5 ? 1 : -1, near = h1 < .3, dist = near ? 5.6 + 1.6 * h2 : vn + 3.0 + 5.0 * h2, a0 = -(near ? 8.5 + 3 * h2 : 1.0 + 10.5 * hash(m.idx, 36));
        men.push({ id: m.idx, p, kind: 'run', x: L.x + ux * dist + lx * sg * a0, z: L.z + uz * dist + lz * sg * a0, hx: lx * sg, hz: lz * sg, sp: lerp(4.6, 5.8, h3), v: lerp(4.6, 5.8, h3), go: from - 1 }); }
      else if (m.side === 'chu' && !p.fighting && d < 13 && d > 3.4) men.push({ id: m.idx, p, kind: 'stand', x: p.x, z: p.z, sp: lerp(4.4, 5.4, hash(m.idx, 34)), v: 0, go: from + .2 + .035 * d + .25 * hash(m.idx, 33), hx: -sin(p.yaw), hz: -cos(p.yaw) });
      else if (d < 34) still.push({ x: p.x, z: p.z, r: .95 }); }
    // nobody starts inside a clear ring or on another man: moved along his own line, back or on, to the nearest place that is free
    const free = o => track.every(q => hypot(o.x - q.x, o.z - q.z) > CLEAR.lens + .3) && hypot(o.x - stop[0], o.z - stop[1]) > CLEAR.him + .4 && [him(from), him(from + .4)].every(q => hypot(o.x - q.x, o.z - q.z) > 4.4) && two.every(f => [from, from + .5, to].every(t => { const q = f(t); return hypot(o.x - q.x, o.z - q.z) > CLEAR.two; }));
    const placed = []; for (const o of men) { if (o.kind === 'run') { const x0 = o.x, z0 = o.z; for (let i = 0; i < 160 && !(free(o) && !placed.some(q => hypot(q.x - o.x, q.z - o.z) < 1.3) && !still.some(q => hypot(q.x - o.x, q.z - o.z) < (q.r > 2 ? q.r + 1.5 : q.r))); i++) { const k = (i % 2 ? -1 : 1) * .25 * (1 + (i >> 1)); o.x = x0 - o.hx * k; o.z = z0 - o.hz * k; } } placed.push(o); }
    for (const o of men) { o.x0 = o.x; o.z0 = o.z; o.yaw = o.kind === 'run' ? atan2(-o.hx, -o.hz) : o.p.yaw; o.y0 = o.yaw; o.ph = o.p.phase ?? 0; o.fear = 0; o.shy = 0; o.seen = o.kind === 'stand' ? o.go : null; o.tr = []; }
    for (let i = 0; i <= N; i++) { const t = from + i / HZ, H = him(t), H2 = him(min(to, t + .45)), Tw = two.map(f => f(t));
      for (const o of men) { const dH = hypot(o.x - H.x, o.z - H.z), away = (q, r, w) => { const dx = o.x - q.x, dz = o.z - q.z, d = hypot(dx, dz) || 1e-3; return d < r ? [dx / d, dz / d, w * (1 - d / r)] : null; };
        o.tr.push({ x: o.x, z: o.z, yaw: o.yaw, v: o.v, ph: o.ph, fear: o.fear, shy: o.shy, back: wrap(atan2(-(H.x - o.x), -(H.z - o.z)) - o.yaw) });
        if (t < o.go) continue;
        if (o.seen === null && min(dH, hypot(o.x - H2.x, o.z - H2.z)) < 10.5 && t > from + .15) o.seen = t + .3 * hash(o.id, 37);                                                   // (he sees him, and acts on it a moment later)
        const us = o.seen === null ? -1 : t - o.seen, own = us > 0 ? .4 : 1;
        let ax = o.kind === 'run' ? o.hx * own : 0, az = o.kind === 'run' ? o.hz * own : 0; const add = (q, r, w) => { const f = away(q, r, w); if (f) { ax += f[0] * f[2]; az += f[1] * f[2]; } };
        if (o.kind === 'stand' || us > 0) { const f = away(o.kind === 'stand' ? H2 : { x: stop[0], z: stop[1] }, 99, 1); ax += f[0]; az += f[1]; }                     // (straight from where he will be)
        add(H2, 7.6, 4.6); add(H, 7.2, 4.6); add({ x: stop[0], z: stop[1] }, 7.0, 3.6); for (const q of Tw) add(q, 5.6, 6.5); { const q = two[0](t + .5 > to ? to : t + .5), r = two[1](t + .5 > to ? to : t + .5); add(q, 5, 4); add(r, 5, 4); } for (const q of track) add(q, 6.6, 4.4);
        for (const q of men) if (q !== o) add(q, 2.1, 4.2); for (const q of still) { if (q.r > 2) add(q, q.r + 4, 7); else add(q, q.r + .75, 1.5); }
        const n = hypot(ax, az) || 1, want = atan2(-ax / n, -az / n), turn = wrap(want - o.yaw), rate = o.v < 2 ? 11 : 6.5; o.yaw += clamp(turn, -rate / HZ, rate / HZ);
        const check = o.kind === 'run' && us > 0 && us < .22; o.shy += clamp((check ? 1 : 0) - o.shy, -4 / HZ, 9 / HZ);
        const top = check ? 1.9 : o.sp * (1 - .3 * clamp(Math.abs(turn) / 1.6)); o.v += clamp(top - o.v, -16 / HZ, 13 / HZ);
        o.x -= sin(o.yaw) * o.v / HZ; o.z -= cos(o.yaw) * o.v / HZ; o.ph += PI * 3.1 * (o.v / 5.2) / HZ;
        const hold = .45 + .5 * hash(o.id, 38), eye = us < 0 ? 0 : us < hold ? 1 : hash(o.id, 39) < .45 ? .75 : .12; o.fear += clamp(eye - o.fear, -3 / HZ, 7 / HZ); }
      // (two who would still touch give each other a hand's breadth, a few centimetres a step)
      for (let a = 0; a < men.length; a++) for (let b = a + 1; b < men.length; b++) { const p = men[a], q = men[b], dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz) || 1e-3; if (d < .95 && (p.v > .5 || q.v > .5)) { const g = min(.035, (.95 - d) / 2); if (p.v > .5) { p.x -= dx / d * g; p.z -= dz / d * g; } if (q.v > .5) { q.x += dx / d * g; q.z += dz / d * g; } } } }
    RUN = new Map(men.map(o => [o.id, o])); return RUN; };
  const f = (st, s) => { if (st.kind === 'horse' || st.side !== 'chu' || (st.dead ?? 0) > 0) return null; const o = (RUN ?? build()).get(st.idx); if (!o) return null;
    const t = tAt(s), k = clamp((t - from) * HZ, 0, o.tr.length - 1.001), i = Math.floor(k), a = o.tr[i], b = o.tr[i + 1], q = k - i, m = n => a[n] + (b[n] - a[n]) * q, v = m('v'), run = clamp(v / 3.2), yaw = a.yaw + wrap(b.yaw - a.yaw) * q, fr = m('fear'), look = clamp(a.back + wrap(b.back - a.back) * q, -1.15, 1.15);
    if (o.kind === 'stand' && t < o.go) { const w = clamp((t - o.go + .22) / .2); return w > 0 ? { ...st, headYaw: clamp(wrap(a.back), -1.15, 1.15) * w, expr: 'fear' } : null; }                // (first his head)
    return { ...o.p, idx: st.idx, x: m('x'), z: m('z'), yaw, headYaw: look * fr, speed: v, phase: m('ph'), stride: (.45 + .5 * clamp((v - 1.6) / 3.4)) * run, attack: 0, guard: 0, blowAt: null, fighting: false, startle: null, lean: .2 * run - .42 * m('shy'), expr: 'fear' }; };
  f.paths = () => [...(RUN ?? build()).values()]; Object.defineProperty(f, 'track', { get: way }); f.build = build;
  return f;
}
