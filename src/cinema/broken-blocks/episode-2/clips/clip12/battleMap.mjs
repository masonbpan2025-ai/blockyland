// The Battle of Longspoon from above: plays clip12/battle.js once in node and writes a sheet of two key times a picture
// (no page, no browser: a PNG written with zlib).
//   node battleMap.mjs [outDir] [--zoom] [--times=84.6,88,...]   (--zoom: the neck and the mud close, x -26..46, z -30..30, as battle-zoom-NN.png; --times: those times, two a sheet)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import * as AB from '../../../../cineArmyBattle.js';
import * as B from './battle.js';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../../../..');
const ARGS = process.argv.slice(2), ZOOM = ARGS.includes('--zoom'), TIMES = ARGS.find(a => a.startsWith('--times='))?.slice(8).split(',').map(Number);
const out = ARGS.find(a => !a.startsWith('--')) ?? path.join(root, 'outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/clip12/round-01/builder');
fs.mkdirSync(out, { recursive: true });
const [X0, X1, Z0, Z1, S] = ZOOM ? [-26, 46, -30, 30, 19] : [-42, 158, -54, 54, 7], W = (X1 - X0) * S, PH = (Z1 - Z0) * S, BAR = 26, PER = ZOOM ? 1 : 2, H = PER * (PH + BAR);
// ---- a picture, a pixel font (the 5 x 7 of every small display), a PNG
const FONT = { ' ': '0000000000', '(': '001C224100', ')': '0041221C00', '+': '08083E0808', ',': '0050300000', '-': '0808080808', '.': '0060600000', '/': '2010080402', ':': '0036360000', '=': '1414141414', "'": '0005030000',
  0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F',
  N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543' };
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function writePng(file, w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const chunk = (type, data) => { const td = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), c = Buffer.alloc(4); len.writeUInt32BE(data.length); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
}
function sheet() {
  const px = Buffer.alloc(W * H * 3);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; px[o] = c >> 16; px[o + 1] = (c >> 8) & 255; px[o + 2] = c & 255; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const line = (x0, y0, x1, y1, c, th = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= n; k++) rect(x0 + (x1 - x0) * k / n - th / 2, y0 + (y1 - y0) * k / n - th / 2, th, th, c); };
  const text = (x, y, s, c, k = 2) => { for (const ch of String(s).toUpperCase()) { const g = FONT[ch] ?? FONT[' ']; for (let i = 0; i < 5; i++) { const col = parseInt(g.slice(i * 2, i * 2 + 2), 16); for (let j = 0; j < 7; j++) if (col >> j & 1) rect(x + i * k, y + j * k, k, k, c); } x += 6 * k; } };
  return { px, set, rect, line, text };
}
const battle = B.makeBattle();
/** Where Lucian or Corin is on foot at t (B.DRUM_WALK), or null while he is in the saddle. */
const walkAt = (who, t) => { const w = B.DRUM_WALK?.[who]; if (!w || t < w[0][0] - .8 || t > w.at(-1)[0] + .8) return null; for (let k = 1; k < w.length; k++) if (t <= w[k][0]) { const a = w[k - 1], b = w[k], u = Math.max(0, Math.min(1, (t - a[0]) / Math.max(1e-6, b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } return w.at(-1).slice(1); };
const COL = { luW: 0x0c8f94, luA: 0x8fe3dc, luR: 0x0a4a68, luF: 0x0a4a68, qiF: 0x2f6fe0, qiC: 0xe2a900 };
function panel(sh, oy, t, label) {
  const X = x => (x - X0) * S, Z = z => oy + BAR + (z - Z0) * S;
  // the ground: the plain, the mud, the ridges, the mounds
  for (let j = 0; j < PH; j++) for (let i = 0; i < W; i++) { const x = X0 + i / S, z = Z0 + j / S, ridge = x <= 45 && Math.abs(z) > B.valleyHalf(x), wet = !ridge && x >= -60 && x <= 40 && Math.abs(z) <= 28 + Math.max(0, x) * .6, mud = wet && x <= 30, mix = wet && x > 30 && ((Math.floor(x) * 7 + Math.floor(z) * 13) % 10) / 10 > (x - 30) / 10;
    sh.set(i, oy + BAR + j, ridge ? 0x9a4a32 : B.isMound(x, z) ? 0x4e3b28 : mud || mix ? 0x8e7558 : 0xd8c69c); }
  for (let x = Math.ceil(X0 / 10) * 10; x <= X1; x += ZOOM ? 2 : 10) { sh.line(X(x), Z(Z0), X(x), Z(Z0) + 5, 0x000000); if (x % (ZOOM ? 10 : 20) === 0) sh.text(X(x) + 3, Z(Z0) + 2, x, 0x3a2a1a, 1); }
  for (const [x, z] of B.MARKS.luDrums) sh.rect(X(x) - 4, Z(z) - 4, 8, 8, 0x55505c); { const [x, z] = B.MARKS.commandDrum; sh.rect(X(x) - 5, Z(z) - 5, 10, 10, 0x55505c); }
  for (const [x, z] of B.MARKS.qiDrums) sh.rect(X(x) - 8, Z(z) - 8, 16, 16, 0x8a2c20);
  const down = new Map(battle.downs.map(d => [d.id, d]));
  // the fights of this moment, and the arrows in the air
  for (const p of battle.pairs) if (t >= p.from && t <= p.end && (p.broken === undefined || t <= p.broken)) { const a = battle.state(p.a, t), b = battle.state(p.b, t); sh.line(X(a.x), Z(a.z), X(b.x), Z(b.z), 0xffffff, 2); }
  for (const m of battle.men) { if (B.FIXED.includes(m.unit)) continue;   // (the command drum is drawn as the set has it)
    const s = battle.state(m.idx, t), d = down.get(m.id), dead = d && d.t <= t, lead = B.LEADERS.includes(m.unit), x = X(s.x), z = Z(s.z), fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
    if (m.kind === 'horse') { const h = battle.horseOf(m.idx, t), hx = X(h.x), hz = Z(h.z), hfx = -Math.sin(h.yaw), hfz = -Math.cos(h.yaw), L = 1.72 * S, afoot = m.afoot && t >= m.afoot.t, walk = lead && walkAt(m.unit, t);
      if (dead && !s.unseated) { sh.line(x - fz * L, z + fx * L, x + fz * L, z - fx * L, 0x5a3a12, 6); continue; }
      sh.line(hx - hfx * L, hz - hfz * L, hx + hfx * L, hz + hfz * L, lead ? (walk ? 0xb8b8b8 : m.side === 'qi' ? 0xfff3a0 : 0xffffff) : dead || afoot ? 0xb08a50 : COL.qiC, 8); sh.rect(hx + hfx * L - 2, hz + hfz * L - 2, 4, 4, 0x3a2a00);
      if (walk) { sh.rect(X(walk[0]) - 4, Z(walk[1]) - 4, 9, 9, 0xffffff); sh.text(X(walk[0]) - 5, Z(walk[1]) - 22, m.unit[0], 0x000000, 2); }   // (on foot at the command drum: DRUM_WALK)
      if (afoot) { const x2 = X(s.x), z2 = Z(s.z); if (dead) { sh.line(x2 - 3, z2 - 3, x2 + 3, z2 + 3, 0x7a0000, 2); sh.line(x2 - 3, z2 + 3, x2 + 3, z2 - 3, 0xe07020, 2); } else { sh.rect(x2 - 2, z2 - 2, 5, 5, 0xe07020); sh.set(x2 + fx * 3, z2 + fz * 3, 0x000000); } continue; }   // (a rider who got down: orange, on foot)
      if (lead && !walk) sh.text(hx - 5, hz - 22, m.unit[0], 0x000000, 2);
      if (dead) sh.rect(x - 2, z - 2, 5, 5, 0x7a0000); else if (B.isBearer(m.id)) sh.rect(hx - 3, hz - 3, 6, 6, 0xd0208a);
      continue; }
    if (dead) { sh.line(x - 3, z - 3, x + 3, z + 3, 0x7a0000, 2); sh.line(x - 3, z + 3, x + 3, z - 3, m.side === 'lu' ? 0x0c8f94 : 0x2f6fe0, 2); continue; }
    const c = COL[m.unit.slice(0, 3)] ?? COL.qiF, r = ZOOM ? (/^luW/.test(m.unit) ? 5 : 4) : /^luW/.test(m.unit) ? 3 : 2;
    sh.rect(x - r, z - r, 2 * r + 1, 2 * r + 1, c); sh.set(x + fx * (r + 1), z + fz * (r + 1), 0x000000); sh.set(x + fx * (r + 2), z + fz * (r + 2), 0x000000);
    if (B.isBearer(m.id)) sh.rect(x - 1, z - 1, 3, 3, 0xd0208a);
  }
  for (const a of battle.arrows) if (t >= a.t0 && t < a.hitAt) { const k = (t - a.t0) / a.T, x = a.from[0] + (a.to[0] - a.from[0]) * k, z = a.from[2] + (a.to[2] - a.from[2]) * k, n = Math.hypot(a.to[0] - a.from[0], a.to[2] - a.from[2]) || 1; sh.line(X(x), Z(z), X(x - (a.to[0] - a.from[0]) / n * 1.4), Z(z - (a.to[2] - a.from[2]) / n * 1.4), 0x000000, 1); }
    else if (a.into === 'ground' && t >= a.hitAt) sh.set(X(a.to[0]), Z(a.to[2]), 0x2a2018);
  const n = B.standingAt(battle, t);
  sh.rect(0, oy, W, BAR, 0x1c1c1c); { const head = `T=${t}  ${label}`; sh.text(8, oy + (head.length > 60 ? 10 : 6), head, 0xffffff, head.length > 60 ? 1 : 2); }   // (a long title in the small font: it ran into the counts) sh.text(W - 760, oy + 6, `LU ${n.lu}/176 WALL ${n.wall}/54  QI ${n.qi}/320 HORSE ${n.cav}/56 (${n.afoot} ON FOOT)`, 0xffe9a0, 2);
}
const files = [];
const KT = TIMES ? TIMES.map(t => [t, B.KEY_TIMES.find(q => q[0] === t)?.[1] ?? '']) : B.KEY_TIMES;
for (let k = 0; k < KT.length; k += PER) { const sh = sheet(); KT.slice(k, k + PER).forEach(([t, label], j) => panel(sh, j * (PH + BAR), t, label)); const f = path.join(out, `battle-${ZOOM ? 'zoom' : 'from-above'}-${TIMES ? 'at-' + KT[k][0] : String(k / PER + 1).padStart(2, '0')}.png`); writePng(f, W, H, sh.px); files.push(f); }
for (const [t, label] of B.KEY_TIMES) console.log(String(t).padStart(6), JSON.stringify(B.standingAt(battle, t)), label);
const by = {}; for (const d of battle.downs) { const k = `${d.side} ${d.cause} ${d.t < 30 ? '1st' : d.t < 66 ? '2nd' : d.t < 82 ? '3rd' : 'out'}`; by[k] = (by[k] ?? 0) + 1; } console.log(JSON.stringify(by));
const audit = AB.auditArmy ? null : null; void audit;
console.log(files.join('\n'));
