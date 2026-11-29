// Round 03's plan from above: the battle played forward (the plan alone, no film), drawn at the simulator's t 0, .35, .5, .75
// and 1 over the Reedford field, with the simulator's Fire-and-Shock tracks laid over it (thin black lines, rings at its keys, the
// unit's own simulator square at that t as a big black ring), and the track check: every unit's middle against its track.
//   node film/guides/tests/MAGIC_VFX/plan-map.mjs [outDir]   (default: outputs/skill-tests/magic-vfx/round-03/plan)
import { writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import * as P from '../../../../src/cinema/skillTests/magicVfxPlan.js';
import { trackCheck } from './tracks.mjs';
import { reedfordLand } from '../../../../src/cinema/reedfordField.js';

const out = process.argv[2] ?? 'outputs/skill-tests/magic-vfx/round-03/plan';
mkdirSync(out, { recursive: true });
const B = P.makeBattle();
const { lines } = trackCheck(B);
writeFileSync(path.join(out, 'track-check.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
const UNITS = Object.keys(P.SIM).filter(k => !['volleys', 'phases'].includes(k));
const clamp01 = x => Math.min(1, Math.max(0, x));

// ---- the maps (PPM through ffmpeg): x east to the right, z south down; 6 px a metre over x -70..62, z -44..44
const S = 6, X0 = -70, Z0 = -44, W = 132 * S, H = 88 * S, Pp = (x, z) => [Math.round((x - X0) * S), Math.round((z - Z0) * S)];
const LANDC = { river: [150, 175, 190], pool: [160, 185, 195], reeds: [196, 206, 170], swamp: [188, 196, 168], plain: [232, 232, 220], lane: [226, 218, 200], rise: [214, 222, 196], cliff: [170, 162, 150] };
const COL = { ei1: [190, 70, 40], ei2: [210, 90, 40], ei2r: [240, 140, 30], ei3: [210, 90, 40], ei3r: [240, 140, 30], ei4: [190, 70, 40], fi1: [40, 80, 200], fi2: [40, 80, 200], fa1: [90, 150, 240], fa2: [90, 150, 240], fa3: [90, 150, 240], fs1: [60, 110, 170], fs3: [60, 110, 170], fc1: [0, 150, 150], fc2: [0, 150, 150], fc3: [0, 150, 150] };
const colOf = u => COL[u] ?? COL[u.replace(/x$/, '')] ?? [120, 120, 120];
const shots = [['t000', 0], ['t035', .35], ['t050', .5], ['t075', .75], ['t100', 1]];
for (const [k, tt] of shots) {
  const img = new Uint8Array(W * H * 3), put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const L = reedfordLand(X0 + (x + .5) / S, Z0 + (y + .5) / S); put(x, y, LANDC[L] ?? [240, 240, 240]); }
  const dot = (x, y, r, c) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r) put(x + i, y + j, c); };
  const ring = (x, y, r, c) => { for (let a = 0; a < 6.3; a += .01) put(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), c); };
  const line = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c); };
  for (let g = -60; g <= 60; g += 10) { line(Pp(X0, g), Pp(X0 + W / S, g), [205, 205, 200]); line(Pp(g, Z0), Pp(g, Z0 + H / S), [205, 205, 200]); }
  for (const u of UNITS) { let prev = null; for (let s = 0; s <= 1.0001; s += .01) { const p = Pp(...P.simAt(u, s)); if (prev) line(prev, p, [30, 30, 30]); prev = p; } for (const kf of P.SIM[u]) ring(...Pp(...P.MAP(kf[1], kf[2])), 4, [30, 30, 30]); }
  for (const m of B.men) { let prev = null; for (let t = P.T(0); t <= P.T(tt) + 1e-9; t += .5) { const w = m.kind === 'horse' ? B.horseOf(m.idx, t) : B.where(m.idx, t), p = Pp(w.x, w.z); if (prev) line(prev, p, colOf(m.unit).map(c => Math.round(c * .4 + 150))); prev = p; } }
  for (const m of B.men) { const s = B.state(m.idx, P.T(tt)), w = m.kind === 'horse' ? B.horseOf(m.idx, P.T(tt)) : s, p = Pp(w.x, w.z); dot(p[0], p[1], m.kind === 'horse' ? 4 : 2, s.dead > .5 ? [110, 110, 110] : colOf(m.unit)); }
  for (const h of [...P.HERO_ARCHERS, ...P.SHIELD_MEN]) dot(...Pp(h.x, h.z), 2, [20, 60, 160]);
  for (const u of UNITS) ring(...Pp(...P.simAt(u, tt)), 10, [0, 0, 0]);
  // the arrows in the air at this t (black), and where those that have come down stand (brown)
  for (const a of B.arrows) { if (P.T(tt) < a.t0) continue; const q = clamp01((P.T(tt) - a.t0) / a.T); put(...Pp(a.from[0] + (a.to[0] - a.from[0]) * q, a.from[2] + (a.to[2] - a.from[2]) * q), q < 1 ? [0, 0, 0] : [90, 60, 30]); }
  const ppm = path.join(out, `map-${k}.ppm`); writeFileSync(ppm, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), Buffer.from(img)]));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', ppm, path.join(out, `map-${k}.png`)]); unlinkSync(ppm);
}
execFileSync('ffmpeg', ['-v', 'error', '-y', ...shots.flatMap(([k]) => ['-i', path.join(out, `map-${k}.png`)]), '-filter_complex', '[0][1][2][3][4]vstack=inputs=5', path.join(out, 'maps-sheet.png')]);
console.log(`maps: ${out}/map-t000.png .. map-t100.png, maps-sheet.png`);
