// Clip 20: Chu's rout on the ground there is, and the fleet that takes it over the Heron (B-24, B-25, B-26; E, 2026-12-21). Pure: no page, no drawing; every place is a function of the clip's
// time, so a boat or a man seen in one shot is where he should be in the next.
//   - the ground (the battle group's frame: x east, z south, y the ground's top): the meadow 3, the step x 46-47 (z -9..9) 4, the levee x 48-60 5, its lip x 61 4, the reeds x 62-63 3, the
//     shallows x 64-69 with their bed at 2 under a metre of water, the Heron x 70-109 three metres deep, the mud spit x 61-79, z -11..11 at 5. The sampler (clip20.js) proves the paths against the
//     world's own blocks: this copy only steers them.
//   - the men: each runs from where the battle leaves him as before, then up the step (the levee's west face is two blocks sheer everywhere else), over the levee, off its edge in a leap through a
//     gap in the reeds, down into the shallows with a splash, through the water and over the side or the end of a boat that lies there. The rest scatter north and south over the meadow.
//   - the boats: twenty-three, each with its own place, start, speed and heading; hulls three metres apart, all of them in the water from the first frame to the last.
export const WATER = 3.0, BED = 2.0;
const { PI, sin, cos, min, max, abs, hypot, atan2, floor } = Math, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => ease((x - a) / (b - a));
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
const yawTo = (dx, dz) => atan2(-dx, -dz), wrap = a => atan2(sin(a), cos(a));

export function ground(x, z) {
  if (x >= 61 && x < 80 && z >= -11 && z < 12) return 5;
  if (x >= 48 && x < 61) return 5;
  if (x >= 46 && x < 48 && z >= -9 && z < 10) return 4;
  if (x < 61) return 3;
  if (x < 62) return 4;
  if (x < 64) return 3;
  if (x < 70) return BED;
  return x < 110 ? 0 : 3;
}
/** The height of a man's feet on the way up the step (each block taken in a spring that clears its edge before he reaches it); elsewhere the ground's. */
export function treadY(x, z) {
  if (x < 44.2 || x >= 48.9 || z < -9 || z >= 10) return ground(x, z);
  const hop = (from, edge, u, a) => { const k = clamp((u - (edge - a)) / .6); return from + ease(k) * 1.0 + .16 * sin(PI * clamp((u - (edge - a)) / 1.3)); };
  return x < 46.1 ? hop(3, 46, x, 1.75) : hop(4, 48, x, 1.85);
}

// ================================================================== the boats. [x, z, when it pushes off, its speed (m/s), its heading (dz / dx)]; a boat's own frame: its length along +x, the way it goes
// 0 Vira's (the drum, the drummer, the tribute), 1 the two shamans', 2 the one the three runners reach, 3 a full one off the south bank: clip 13's four, made whole (reedHammer/boats.js).
// 4-12 lie with their ends in the shallows and take the routed men aboard; 13-22 lie off with men aboard already.
export const HULL = { L: 2.31, W: 1.12 };
export const FLEET = [
  [84.5, -17.0, 23.9, 1.9, -.12, .62, 28.2], [92.6, -20.6, 22.6, 1.55, -.27, .62, 28.2], [66.6, -24.6, 25.5, 1.55, -.05], [82.5, 19.6, 19.0, .85, .02],
  [67.9, -16.6, 29.0, 1.35, -.06], [67.9, -31.0, 23.3, 1.5, -.03], [67.9, -36.4, 24.3, 1.6, -.06], [67.9, -43.4, 28.4, 1.6, .02], [67.9, -50.3, 30.2, 1.5, .10],
  [67.9, 16.2, 22.2, 1.5, -.05], [67.9, 24.8, 25.4, 1.62, .03], [67.9, 32.6, 26.8, 1.5, -.04], [67.9, 38.0, 28.8, 1.6, .02],
  [79.5, -33.6, 18.7, 1.02, -.02], [88.5, -27.2, 19.0, .92, -.15], [79.0, -40.8, 20.0, 1.08, .03], [96.3, -36.6, 18.5, .5, .06], [87.5, -47.5, 21.0, 1.05, .08],
  [89.0, 11.8, 20.6, .86, .03], [80.0, 28.4, 20.2, 1.25, -.03], [89.0, 34.4, 19.2, .92, -.05], [91.8, 5.6, 22.0, .78, .02], [97.0, 20.6, 18.9, .46, -.06],
];
export const HERO = 4, BERTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12];
/** Vira's boat comes off the spit's north side in the clip's first seconds (rowed off as her host breaks) and holds from 8.6 s, twelve metres of water from where the standard goes in. */
const LEAD0 = { x: 80.6, z: -14.5, from: 3.2, to: 8.6 };
// (E, 2026-12-22, the lead: in `row` Vira's boat hardly changed its place for three seconds.) Hers and her shamans' are under way before the cut to `row` and pull hard through it (1.9 m/s: 6 m of water opened in the shot),
// then ease (their last two numbers: the slower speed, and when), so that in `roarB` they are where that lens has them
const ACC = 1.8, EASE = 1.8, travelled = (v, u) => (u <= 0 ? 0 : v * (u < ACC ? u * u / (2 * ACC) : u - ACC / 2));
const slowed = (v, v2, w) => (w <= 0 ? 0 : (v2 - v) * (w < EASE ? w * w / (2 * EASE) : w - EASE / 2));   // (metres lost to the easing after w seconds of it)
export function boatAt(i, t) {
  const [x0, z0, tp, v, h, v2 = v, te = 1e3] = FLEET[i], u = t - tp, n = hypot(1, h), d = travelled(v, u) + slowed(v, v2, t - te), rest = (hash(i, 51) - .5) * (i < HERO || BERTHS.includes(i) ? .1 : .5);
  let x = x0 + d / n, z = z0 + d * h / n, sp = u <= 0 ? 0 : v * min(1, u / ACC) + (v2 - v) * clamp((t - te) / EASE), yaw = rest + (atan2(-h, 1) - rest) * sm(0, 3, u);
  if (i === 0) { const k = sm(LEAD0.from, LEAD0.to, t); if (k < 1) { x = lerp(LEAD0.x, x0, k); z = lerp(LEAD0.z, z0, k); const e = .05; sp = hypot(x0 - LEAD0.x, z0 - LEAD0.z) * (sm(LEAD0.from, LEAD0.to, t + e) - sm(LEAD0.from, LEAD0.to, t - e)) / (2 * e); } }
  const rowing = sp > .12, rate = .62 + .16 * hash(i, 52), ph = TAU * (rate * t + hash(i, 53));
  if (rowing && i) { x += .035 * sin(ph); }
  return { i, x, z, yaw, v: sp, rowing, ph, y: WATER + .045 * sin(t * .85 + i * 1.9), pitch: .016 * sin(t * 1.05 + i * 2.3), roll: .024 * sin(t * .92 + i * 1.3), up: BERTHS.includes(i) || i === 2 ? 1 - sm(tp - 1.0, tp - .1, t) : 0 };
}
/** The oars of a boat: sw the handle's way (+: toward +x, the way the boat goes), tilt the blade's slope down to the water (negative: the oar stands up, out of the way of men coming over the side). */
export function oarsAt(b, amp = .5) {
  if (b.up > 0) return { sw: 0, tilt: lerp(.42, -1.15, b.up) };
  if (!b.rowing) return { sw: .06 * sin(b.ph * .3), tilt: .52 };
  return { sw: amp * sin(b.ph), tilt: .36 + .26 * clamp(.5 + 1.2 * cos(b.ph)) };
}
/** Where the seats are in a boat's own frame: the rower amidships facing back to the bank he leaves, the others before and behind him, no two abreast. [x, z, the way he faces (his yaw in the boat)] */
export const ROWER = [.52, 0, PI / 2], OARLOCK = -.12, DECK = .2;
export const SEATS = [[1.18, .3, 1.9], [-.98, -.32, 1.25], [1.72, -.28, 1.45], [-1.42, .32, 1.75], [-1.8, -.24, 1.5]];
/** How each is come to: over the side by the seat (from the lane's side), or over the end that lies on the shallows. [x, z] in the boat's frame; side: 1 toward the lane. */
const STANCE = [[1.18, 1.68], [-.98, 1.68], [1.72, 1.68], [-2.95, .36], [-2.95, .36]];
export const seatIn = (b, [sx, sz, sy]) => { const c = cos(b.yaw), s = sin(b.yaw); return { x: b.x + sx * c + sz * s, z: b.z - sx * s + sz * c, yaw: sy + b.yaw, y: b.y + DECK }; };

// ================================================================== the men
/** The gaps in the reeds a man can leap through (clip13/REEDFORD-MAP.md's field: the sugar cane on x 62-63): [z, how far either side]. */
const LANES = { 4: [[-19.0, .35]], 5: [[-29.0, .4], [-33.0, .4]], 6: [[-33.0, .4], [-38.6, .6]], 7: [[-41.0, .5]], 8: [[-48.0, .35]], 9: [[19.0, .4]], 10: [[27.0, .35]], 11: [[35.5, .6], [27.0, .3]], 12: [[40.5, .6]] };
export const LEAP = { x: 60.75, v0: 1.6, g: 9.8, T: (1.6 + Math.sqrt(1.6 * 1.6 + 2 * 9.8 * 3)) / 9.8 };
export const leapY = u => 5 + LEAP.v0 * u - .5 * LEAP.g * u * u;
export const HOP = .8;
/** The climb from the water over a gunwale: h 0..1 -> { across (0..1), y }: up first, then over it, then down into the boat (no leg through the side). */
export const hopAt = (h, y0, y1) => ({ across: sm(.32, 1, h), y: h < .52 ? lerp(y0, 3.88, sm(0, .52, h)) : lerp(3.88, y1, sm(.7, 1, h)) });

export function makeRout({ base, E, S, END, keep = {}, log = () => {} }) {
  const DT = 1 / 30, T0 = E.ROUT, NF = Math.ceil((END + .5 - T0) / DT) + 1, dead = [], men = [], splashes = [];
  for (const [id, b] of base) { if (b.kind === 'horse') continue; if ((b.dead ?? 0) > 0) { dead.push([b.x, b.z]); continue; }
    men.push({ id, b, i: b.idx ?? 0, side: b.side, x: b.x, z: b.z, yaw: b.yaw ?? 0, ph: b.phase ?? 0, h: hash(b.idx ?? 0, 11), h2: hash(b.idx ?? 0, 12), h3: hash(b.idx ?? 0, 13), sp: 0, y: ground(b.x, b.z), tr: [] }); }
  const chu = men.filter(m => m.side === 'chu'), al = men.filter(m => m.side !== 'chu');
  // ---- Chu: who comes to the river (the nearest to the step on either side of the breach), and who scatters over the meadow
  for (const m of chu) { m.t0 = T0 + 1.2 * m.h; m.v = 3.7 + 1.5 * m.h3; m.s = m.z >= 6 ? 1 : -1; m.fan = m.s * (.12 + .3 * m.h2); m.td = max(S.follow + .1, m.t0 + .5 + .9 * m.h2);
    m.eta = m.t0 + (hypot(44.6 - m.x, m.z - (m.s > 0 ? 5 : -4)) + 10 * abs(m.fan)) / m.v; }
  const gateZ = [[], []];
  for (const s of [-1, 1]) {
    const boats = BERTHS.filter(i => (FLEET[i][1] > 0 ? 1 : -1) === s), free = i => [2, 0, 1, 3, 4].filter(k => !(keep[i] ?? []).includes(k)), seats = boats.flatMap(free);
    const own = chu.filter(m => m.s === s && m.x > -1 && abs(m.z) < 44).sort((a, b) => a.eta - b.eta).slice(0, seats.length);
    // (the first to come take the first boats to leave; a boat fills from its far end)
    const order = boats.slice().sort((a, b) => FLEET[a][2] - FLEET[b][2]); let k = 0;
    for (const bi of order) for (const q of free(bi)) { const m = own[k++]; if (!m) continue; m.boat = bi; m.seat = q; }
    own.forEach((m, n) => { m.gate = s > 0 ? 1.4 + 6.8 * ((n * .618) % 1) : -7.6 + 6.8 * ((n * .618) % 1); });
  }
  for (const m of chu) { if (m.boat === undefined) { const s = m.s, x1 = 18 + 10 * m.h2, x2 = 26 + 14 * m.h3; m.way = [[x1, m.z + m.fan * (x1 - m.x) + s * 4], [x2, s * (52 + 6 * m.h)], [x2 + 2, s * 130]]; continue; }
    const L = LANES[m.boat], [lz, lw] = L[m.seat % L.length], z1 = m.z + m.fan * (20 - m.x); m.lane = lz + lw * (2 * m.h2 - 1);
    m.way = [[20, z1], [44.4, m.gate], [49.4, m.gate], [59.0, m.lane], [LEAP.x, m.lane]]; }
  // ---- the coalition's foot, after them at a walk: Qi's two blocks and the nearest of Luvale's go up the step onto the levee and stand there; the others stop on the meadow, short of its foot
  const up = al.filter(m => /^qiInf|^luInf|^supQi/.test(m.id) && abs(m.z) < 28).sort((a, b) => abs(a.z) - abs(b.z)), POST = [];
  for (let c = 0; c < 5; c++) for (let r = 0; r < 14; r++) POST.push([58.9 - 1.85 * c - .35 * (r % 2), -15.6 + 2.15 * r + 1.0 * (c % 2)]);
  for (let c = 0; c < 2; c++) for (let r = 0; r < 8; r++) POST.push([64.7 - 1.9 * c - .3 * (r % 2), -9.3 + 2.1 * r + .9 * c]);      // (and sixteen out on the spit, behind the front rank)
  POST.sort((a, b) => (b[0] - a[0]) * 1.6 + (abs(a[1]) - abs(b[1])) * .12);
  for (const m of al) { m.t0 = T0 + 1.0 + 2.2 * m.h; m.v = 2.15 + .5 * m.h2; m.way = [[36 + 6 * m.h2, m.z + .15 * (m.h3 - .5) * 40]]; }
  up.slice(0, POST.length).forEach((m, n) => { const g = clamp(m.z * .42, -7.6, 8.2), [px, pz] = POST[n]; m.v = 2.45 + .35 * m.h2; m.post = [px + .3 * (m.h - .5), pz + .3 * (m.h3 - .5)]; m.way = [[42.5, g * 1.2], [44.4, g], [49.4, g], m.post]; });
  for (const m of men) { m.k = 0; m.mode = 'wait'; }
  const rec = (m, o = {}) => m.tr.push([m.x, m.y, m.z, m.yaw, m.ph, m.sp, o.crouch ?? 0, o.lean ?? 0, m.mode]);
  const turn = (m, y, r) => { m.yaw += clamp(wrap(y - m.yaw), -r * DT, r * DT); };
  const lain = new Map(); for (const [ax, az] of dead) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const k = floor(ax) + a + 4096 * (floor(az) + c); (lain.get(k) ?? lain.set(k, []).get(k)).push([ax, az]); }
  for (let f = 0; f < NF; f++) { const t = T0 + f * DT;
    // (a grid for the neighbours)
    const grid = new Map(), key = (x, z) => floor(x / 1.5) * 4096 + floor(z / 1.5); for (const m of men) { if (m.mode === 'seat') continue; const k = key(m.x, m.z); (grid.get(k) ?? grid.set(k, []).get(k)).push(m); }
    for (const m of men) {
      if (t < m.t0) { rec(m); continue; }
      if (m.mode === 'wait') m.mode = 'run';
      if (m.mode === 'leap') { const u = t - m.tl; m.x = LEAP.x + m.vl * min(u, LEAP.T); m.y = leapY(u); m.ph += .05;
        if (u >= LEAP.T) { m.mode = 'land'; m.tw = t; m.y = BED; splashes.push({ t, x: m.x, z: m.z, big: 1 }); rec(m, { crouch: .75 }); continue; }
        rec(m, { crouch: .18 + .4 * sin(PI * clamp(u / LEAP.T)), lean: .12 }); continue; }
      if (m.mode === 'hop') { const h = (t - m.th) / HOP, b = boatAt(m.boat, t), s = seatIn(b, SEATS[m.seat]), q = hopAt(h, BED, s.y); if (h >= 1) { m.mode = 'seat'; m.ts = t; Object.assign(m, { x: s.x, z: s.z, y: s.y, sp: 0 }); rec(m, { crouch: .95 }); continue; }
        m.x = lerp(m.hx, s.x, q.across); m.z = lerp(m.hz, s.z, q.across); m.y = q.y; m.sp = .6; m.ph += .16; const face = yawTo(s.x - m.hx, s.z - m.hz); m.yaw = m.hy + wrap((h < .75 ? face : s.yaw) - m.hy) * sm(h < .75 ? 0 : .75, h < .75 ? .3 : 1, h); if (h >= .74 && !m.h7) { m.h7 = 1; m.hy = m.yaw; } rec(m, { crouch: .35 + .6 * sin(PI * clamp(h, 0, 1)) * .8 + .5 * sm(.75, 1, h), lean: .3 * sin(PI * h) }); continue; }
      if (m.mode === 'seat') { rec(m); continue; }
      if (m.mode === 'land' && t > m.tw + .12) { m.mode = 'wade'; const b = boatAt(m.boat, t), side = m.lane > b.z ? 1 : -1, st = STANCE[m.seat], tgt = [b.x + st[0], b.z + (m.seat < 3 ? side * st[1] : st[1] * side)];
        m.way = m.seat < 3 ? (abs(m.z - b.z) < 1.7 && m.x < b.x - 2 ? [[m.x, b.z + side * 1.75], tgt] : [[max(m.x, min(tgt[0], 66)), b.z + side * max(1.75, abs(m.z - b.z) * .6)], tgt]) : [tgt]; m.k = 0; }
      if (m.mode === 'land') { m.sp = .8; rec(m, { crouch: .75 }); continue; }
      // the way: on to the next mark once this one is near
      let w = m.way[m.k]; while (w && hypot(w[0] - m.x, w[1] - m.z) < (m.k === m.way.length - 1 ? .35 : m.way[m.k + 1] && w[0] < 44 ? 3 : .8) || (w && m.mode === 'run' && m.boat !== undefined && m.k === m.way.length - 1 && m.x > 60.1 && abs(m.z - w[1]) < .7) || (w && m.k < m.way.length - 1 && w[0] > m.way[max(0, m.k - 1)][0] && m.x > w[0] - .1 && w[0] !== 44.4)) { m.k++; w = m.way[m.k]; }
      if (!w) { if (m.boat !== undefined && m.mode === 'run') { const busy = men.some(o => o !== m && o.boat !== undefined && ((o.mode === 'leap' && abs(o.z - m.lane) < 1.0 && t - o.tl < .55) || ((o.mode === 'land' || o.mode === 'wade') && hypot(o.x - 65.3, o.z - m.lane) < 1.0))); if (busy) { m.sp *= .8; m.x = min(m.x, 60.55); rec(m, { crouch: .25, lean: .12 }); continue; } m.mode = 'leap'; m.tl = t; m.x = LEAP.x; m.z = clamp(m.z, m.lane - .1, m.lane + .1); m.vl = max(4.3, m.sp); m.yaw = -PI / 2; rec(m); continue; }
        if (m.boat !== undefined && m.mode === 'wade') { m.mode = 'hop'; m.th = t; m.hx = m.x; m.hz = m.z; m.hy = m.yaw; rec(m); continue; }
        m.sp = 0; if (m.post) turn(m, -PI / 2 + .3 * (m.h - .5), 3); rec(m); continue; }
      const inWater = m.mode === 'wade' || m.mode === 'land', want = inWater ? min(2.7, 1.1 + 3.2 * (t - m.tw)) : m.side === 'chu' ? m.v * min(1, (t - m.t0 + .05) / .4) : m.v * min(1, (t - m.t0) / .6);
      let dx = w[0] - m.x, dz = w[1] - m.z, d = hypot(dx, dz) || 1, v = want; if (m.k === m.way.length - 1 && m.side !== 'chu') v = min(v, max(.5, d * 1.6));
      dx /= d; dz /= d; let px = 0, pz = 0;
      const near = 1.08; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const o of grid.get(key(m.x + a * 1.5, m.z + c * 1.5)) ?? []) { if (o === m || (o.mode === 'leap' && t - o.tl > .3) || o.mode === 'hop') continue; const ex = m.x - o.x, ez = m.z - o.z, e = hypot(ex, ez); if (e > near || e < 1e-6) continue; const k = (near - e) / near, still = o.sp < .3 ? 1.6 : 1; px += ex / e * k * 2.9 * still; pz += ez / e * k * 2.9 * still; }
      for (const [ax, az] of lain.get(floor(m.x) + 4096 * floor(m.z)) ?? []) { const ex = m.x - ax, ez = m.z - az, e = hypot(ex, ez); if (e > .8 || e < 1e-6) continue; const k = (.8 - e) / .8; px += ex / e * k * 1.6; pz += ez / e * k * 1.6; }
      // (two who meet head on slide past each other: a push straight back is turned aside)
      if (px * dx + pz * dz < -.6) { const c = dx * pz - dz * px >= 0 ? 1 : -1; px += -dz * .7 * c; pz += dx * .7 * c; }
      let mx = dx + px, mz = dz + pz; const mn = hypot(mx, mz) || 1; const vv = v * clamp(mn, .25, 1); mx = mx / mn * vv; mz = mz / mn * vv;
      m.x += mx * DT; m.z += mz * DT; m.sp = m.sp + (hypot(mx, mz) - m.sp) * .35;
      // the walls: the step's sides, the levee's west face away from the step, the spit's sides
      if (m.x > 45.3 && m.x < 48.7) m.z = clamp(m.z, -8.35, 9.35); else if (m.x > 47.3 && m.x < 48.55) m.x = 47.3;
      if (!inWater && m.x > 60.4 && !(m.post) && m.mode === 'run' && m.k < m.way.length - 1) m.x = 60.4;
      if (m.mode === 'run' && m.boat !== undefined) m.x = min(m.x, 60.6);
      if (inWater) m.x = clamp(m.x, 64.55, 69.75);
      const st = hypot(mx, mz) * DT, ph0 = m.ph; m.ph += st * (inWater ? 2.7 : m.side === 'chu' ? 1.9 : 2.6); if (st > .004) turn(m, yawTo(mx, mz), 7);
      if (inWater && floor(ph0 / PI) !== floor(m.ph / PI)) splashes.push({ t, x: m.x, z: m.z, big: 0 });
      m.y = inWater ? BED : treadY(m.x, m.z); const down = m.mode === 'land' || m.mode === 'wade' ? .7 * (1 - sm(0, .5, t - m.tw)) : 0;
      rec(m, { crouch: down, lean: m.side === 'chu' && !inWater ? .1 : 0 }); } }
  const by = new Map(men.map(m => [m.id, m]));
  for (const m of chu) if (m.boat !== undefined && m.mode !== 'seat') log(`clip20 rout: ${m.id} not aboard at the end: ${m.mode} at ${m.x.toFixed(1)}, ${m.z.toFixed(1)}`);
  /** A man at time t: { x, y, z, yaw, ph, sp, crouch, lean, mode, boat, seat } (between two records; a man aboard goes with his boat). */
  function at(id, t) { const m = by.get(id); if (!m) return null; const f = clamp((t - T0) / DT, 0, m.tr.length - 1), a = m.tr[floor(f)], b = m.tr[min(m.tr.length - 1, floor(f) + 1)], k = f - floor(f);
    const o = { m, mode: a[8], x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), yaw: a[3] + wrap(b[3] - a[3]) * k, ph: lerp(a[4], b[4], k), sp: lerp(a[5], b[5], k), crouch: lerp(a[6], b[6], k), lean: lerp(a[7], b[7], k) };
    if (a[8] === 'seat') { const s = seatIn(boatAt(m.boat, t), SEATS[m.seat]); Object.assign(o, { x: s.x, z: s.z, y: s.y, yaw: s.yaw, sp: 0, aboard: t - (m.ts ?? t) }); }
    return o; }
  const boarded = BERTHS.map(i => ({ boat: i, tp: FLEET[i][2], at: chu.filter(m => m.boat === i).map(m => +(m.ts ?? 99).toFixed(1)).sort((a, b) => a - b) }));
  return { at, men, chu, al, splashes: splashes.sort((a, b) => a.t - b.t), boarded };
}

/** The men who are in the boats from the first frame (the copies): the rower of every boat but clip 13's four, and those already aboard the ones that lie off. */
export const CREW = FLEET.flatMap((b, i) => { if (i < HERO) return []; const out = [{ key: `rower${i}`, boat: i, rower: true, seed: i * 7 }]; if (!BERTHS.includes(i)) { const n = 2 + floor(3.6 * hash(i, 61)); for (let k = 0; k < n; k++) out.push({ key: `aboard${i}-${k}`, boat: i, seat: k, seed: i * 7 + k + 1 }); } return out; });
export function crewAt(c, t) { const b = boatAt(c.boat, t); return { ...seatIn(b, c.rower ? ROWER : SEATS[c.seat]), b }; }

// ================================================================== what the paths must keep: no hull over land or nearer than 3 m to another
const corners = b => { const c = cos(b.yaw), s = sin(b.yaw), out = []; for (const [a, w] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const lx = a * HULL.L, lz = w * HULL.W; out.push([b.x + lx * c + lz * s, b.z - lx * s + lz * c]); } return out; };
const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)); return hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dz * u); };
const inside = (p, q) => { let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
export const hullGap = (A, B) => { const p = corners(A), q = corners(B); if (p.some(x => inside(x, q)) || q.some(x => inside(x, p))) return 0; let d = 1e9; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) d = min(d, segD(p[i], q[j], q[(j + 1) % 4]), segD(q[i], p[j], p[(j + 1) % 4])); return d; };
export const hullCorners = corners;
