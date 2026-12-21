// The Horde's pursuit and rout (clip 10, II.2; B-12, 2026-12-19): the plan of clip 9's chase (crowd.js `chase`, the same 330 men, each on his own route) CONTINUED, in clip 10's clock (story time less `off`):
// each man runs on east along the road at his own pace to the open meadow (x 63), the first three at the head turn to the horns, the others reach the halt in the order they arrive: rows of 24 from
// the front (x `front`) back, each man on his own place; they stand there (jeering: horde.js) while Qi's riders and wall come; at the break the BACK ranks turn first and run west along their own
// lines, then fan out to the north and south of the village in their own order (never crossing a man ahead of them), the front ranks last; the three at the head run straight down the road at the lens.
// ROUND 03 (the lead, B-11): the halt is a ragged crowd, not a grid: a wavy front, rows meshed and uneven, gaps; every man goes on moving (a step about his place on his own beat, now and again a pace to the side), and the men by a blow
// (`startles`: { t, at: [x, z], r }) step back from it. Nobody stands still for more than a few seconds.
// Pure (no three, no page). Place coordinates (metres). Every man keeps a `keys` list [t, x, z] (the same shape as crowd.js) and `stateOf(m, t)` samples it.
import { cadence, strideOf } from '../../../../cineArmyBattle.js';

const PI = Math.PI, TAU = 2 * PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
const dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

export function planPursuit({ base, off, front = 86.5, rows = 17, perRow = 24, reserve = [], startles = [], tBreak, tCreep = [14.2, 17.4], creepRows = 5, xRoad = 63, xGate = 37.5, headN = 3, headBreak = 3.2 }) {
  const men = base.men.filter(m => m.extra === undefined).map(m => m);
  for (const m of men) {
    const K = m.keys, ig = K.findIndex(k => Math.abs(k[1] - xGate) < 1e-6 && k[0] > 0), g = ig >= 0 ? ig : K.length - 2, vR = m.vR ?? 5.1;
    m.pre = K.slice(0, g + 1).map(([t, x, z]) => [t - off, x, z]); m.zN = K[g][2]; m.tEnter = K[g][0] - off + (xRoad - K[g][1]) / vR; m.vRun = vR;
  }
  men.sort((a, b) => a.tEnter - b.tEnter);
  // ---- the places: rows from the front, the middle out; a place within 1.3 m of a reserved mark is left empty
  const order = Array.from({ length: perRow }, (_, j) => (j % 2 ? 1 : -1) * Math.ceil(j / 2) * (j ? 1 : 0)).map((o, j) => (j === 0 ? 0 : o)), spots = [];
  for (let r = 0; r < rows; r++) for (let j = 0; j < perRow; j++) {
    const hh = (a, b) => { const v = Math.sin((r * 31 + j + 1) * 12.9898 + b * 78.233 + a) * 43758.5453; return v - Math.floor(v); };
    const x = front - 1.5 * r + (hh(0, 1) - .5) * 2.1 - 1.7 * Math.sin(j * .55 + r * .8) - 1.2 * Math.sin(j * 1.37 + 2) * (r < 4 ? 1 : .5) - (r % 2 ? .45 : 0) - 1.3 * (hh(0, 4) < .2 ? 1 : 0) - (r < 3 ? (hh(0, 5) - .35) * 2.2 : 0), z = .5 + order[j] * 1.3 + (hh(0, 2) - .5) * 1.4 + (r % 2 ? .6 : 0);   // (round 04: more ragged in depth)
    if (hh(0, 3) < .17 && r > 0) continue;                                                            // (gaps in the crowd)
    if (reserve.some(([rx, rz, rr = 1.3]) => Math.hypot(rx - x, rz - z) < rr)) continue;
    spots.push({ r, x: Math.min(x, front + .1), z });
  }
  men.forEach((m, i) => { m.spot = spots[i] ?? spots.at(-1); m.row = m.spot.r; m.name = i < headN ? 'head' + i : null; if (i < headN) m.extra = 100 + i; });
  // the rout's fan: the north side (z < .5) and the south, in the order of their places in z (so the lines never cross)
  for (const side of [-1, 1]) {
    const L = men.filter(m => (m.spot.z - .5) * side > 0 || (m.spot.z === .5 && side === 1)).filter(m => m.name === null).sort((a, b) => (a.spot.z - b.spot.z) * side);
    L.forEach((m, i) => { m.zf = side * (33 + 13 * i / Math.max(1, L.length - 1)); m.side = side; });
  }
  for (const m of men) {
    const h = m.h, K = [...m.pre], { x: sx, z: sz } = m.spot, vR = m.vRun;
    // past the gate the road is 12 m wide between the wheat plots: each man spreads to his own width (by his place's z, so no two lines cross), then runs on to the open meadow
    const zW = .5 + clamp((sz - .5) * .38, -5.2, 5.2), tG = K.at(-1)[0], t41 = tG + (41.5 - xGate) / vR, t47 = t41 + Math.hypot(5.5, zW - m.zN) / vR;
    K.push([t41, 41.5, m.zN], [t47, 47, zW], [t47 + (xRoad - 47) / vR, xRoad, zW]); m.tEnter = t47 + (xRoad - 47) / vR; m.zN = zW;
    const d = Math.hypot(sx - xRoad, sz - m.zN), ux = (sx - xRoad) / d, uz = (sz - m.zN) / d, b1 = Math.min(9, d * .45), b2 = Math.min(3, d * .2);
    let t = m.tEnter, px = xRoad, pz = m.zN; const go = (x, z, v) => { const dd = Math.hypot(x - px, z - pz); if (dd < 1e-6) return; t += dd / v; K.push([t, x, z]); px = x; pz = z; };
    go(sx - ux * b1, sz - uz * b1, vR); go(sx - ux * b2, sz - uz * b2, Math.min(vR, 3.4)); go(sx, sz, 1.9);
    m.tHalt = t;
    // the front rows press in a little as the wall closes
    if (m.row < creepRows) { const ta = tCreep[0] + .6 * h(41), tb = tCreep[1] - .8 * h(42); if (ta > t) { K.push([ta, sx, sz]); t = ta; px = sx; pz = sz; go(sx + .9 + .3 * h(43), sz, 1.1); } }
    // the halt is alive: a step about his place on his own beat, a pace aside now and then; a blow beside him and he steps back from it (never east of x 87.2: the riders' corridor is x 88.1)
    { const tB0 = m.name !== null ? tBreak + headBreak : tBreak, acts = [];
      for (const s of startles) if (Math.hypot(sx - s.at[0], sz - s.at[1]) < s.r && m.name === null) acts.push({ t: s.t + .05 + .25 * h(50), kind: 'back', d: .55 + .5 * h(51) });
      let tt = t + .6 + 2.0 * h(47); for (let n = 0; n < 12 && tt < tB0 - 1.2; n++) { acts.push({ t: tt, kind: 'amble', a: h(48 + n) * TAU, d: .3 + .55 * h(60 + n) }); tt += 1.3 + 2.2 * h(70 + n); }
      acts.sort((a, b) => a.t - b.t);
      for (const a of acts) { if (a.t >= tB0 - .5 || a.t < t) continue; if (a.t > t) { K.push([a.t, px, pz]); t = a.t; }
        if (a.kind === 'back') { go(Math.min(86.8, sx - a.d), sz + .3 * (h(52) - .5), 3.0); const th = t + .45 + .5 * h(53); K.push([th, px, pz]); t = th; go(Math.min(86.8, sx), sz, 1.0); }
        else go(Math.min(86.8, sx + Math.cos(a.a) * a.d), sz + Math.sin(a.a) * a.d * .8, .9 + .3 * h(54)); } }
    // the break: the back ranks first, the front last (the head three a long beat after them all)
    const tB = m.name !== null ? tBreak + headBreak + .3 * Number(m.name.slice(4)) : tBreak + .03 * (rows - 1 - m.row) + .3 * h(44), vF = 6.1 + .7 * h(45);
    if (tB > t) { K.push([tB, px, pz]); t = tB; }
    if (m.name !== null) { go(40.5, .5 + 1.2 * (Number(m.name.slice(4)) - 1), 6.2); }
    else { go(Math.min(px - 7 - 3 * h(47), 64.6), lerp(pz, m.zf, .3), vF); go(42 + 3 * h(46), m.zf, vF); }   // (round 03: the back ranks, already west of the old turning mark, turn straight west: nobody runs east to turn)
    K.push([t + 60, px, pz]);
    m.keys = K; m.tBreak = tB;
    m.segs = [];
    for (let i = 1; i < K.length; i++) { const [ta, xa, za] = K[i - 1], [tb, xb, zb] = K[i], dt = tb - ta, dd = Math.hypot(xb - xa, zb - za);
      m.segs.push({ ta, tb, xa, za, xb, zb, d: dd, dt, v: dt > 1e-6 ? dd / dt : 0, yaw: dd > 1e-6 ? yawOf(xb - xa, zb - za) : null }); }
    m.segs.forEach((g, i) => { const mv = g.v > .12, prev = m.segs[i - 1], next = m.segs[i + 1];
      g.a0 = mv && (!prev || prev.v <= .12) ? Math.min(.42, .4 * g.dt) : 0; g.a1 = mv && (!next || next.v <= .12) ? Math.min(.42, .4 * g.dt) : 0; g.vc = mv ? g.d / (g.dt - g.a0 / 2 - g.a1 / 2) : 0; });
    let ph = m.ph0; for (const g of m.segs) { g.ph = ph; if (g.v > .12) ph += g.d * PI * cadence(g.vc) / g.vc; }
    let last = yawOf(1, 0); for (const g of m.segs) { if (g.yaw === null) g.yaw = last; else last = g.yaw; }
    m.hold = [null, null]; m.tOut = Infinity; m.tIn = Infinity; m.spot2 = m.spot;
  }
  const cache = new Map();
  function stateOf(m, t) {
    const S = m.segs; let i = cache.get(m) ?? 0; if (t < S[i].ta) i = 0; while (i < S.length - 1 && t >= S[i].tb) i++; cache.set(m, i);
    const g = S[i], moving = g.v > .12, tau = clamp(t - g.ta, 0, g.dt); let sd = 0, v = 0;
    if (moving) { const { a0, a1, vc, dt, d } = g;
      if (a0 && tau < a0) { sd = .5 * vc * tau * tau / a0; v = vc * tau / a0; } else if (a1 && tau > dt - a1) { const r = dt - tau; sd = d - .5 * vc * r * r / a1; v = vc * r / a1; } else { sd = (a0 ? .5 * vc * a0 : 0) + vc * (tau - a0); v = vc; } }
    const k = moving ? clamp(sd / g.d) : clamp((t - g.ta) / Math.max(1e-6, g.dt)), x = lerp(g.xa, g.xb, k), z = lerp(g.za, g.zb, k);
    let yaw = g.yaw; if (i > 0) { const gp = S[i - 1], kk = clamp((t - g.ta) / .3); if (kk < 1) yaw = gp.yaw + dAng(gp.yaw, yaw) * kk; }
    return { x, z, yaw, speed: v, stride: strideOf(v), phase: g.ph + (moving ? sd * PI * cadence(g.vc) / g.vc : 0) };
  }
  return { men, units: base.units, spots, stateOf, lacking: Math.max(0, men.length - spots.length), noWay: 0, hc: base.hc, off };
}
