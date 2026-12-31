// A rebuilt clip beside the pictures that were accepted: the same seconds, old above new, the most changed first. It judges nothing; it only picks what is worth a look.
//   node src/cinema/broken-blocks/tools/compare-looks.mjs times <old dir> [16]                     prints up to 16 seconds spread over the folder's t<sec>.png (for a frames script)
//   node src/cinema/broken-blocks/tools/compare-looks.mjs sheet <old dir> <new dir> <out.jpg> [6]  prints how much each picture changed (mean of 0-255, and the share of a 32 x 18 grid that changed by more than 24), and writes the sheet
import { readdirSync } from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const [cmd, old, ...rest] = process.argv.slice(2), secs = d => readdirSync(d).map(f => /^t(\d+(?:\.\d+)?)\.png$/.exec(f)?.[1]).filter(Boolean).sort((a, b) => a - b);
if (cmd === 'times') { const s = secs(old), n = Math.min(s.length, +(rest[0] ?? 16)); console.log([...new Set(Array.from({ length: n }, (_, i) => s[Math.round(i * (s.length - 1) / Math.max(1, n - 1))]))].join(',')); }
else if (cmd === 'sheet') {
  const [neu, out, many = '6'] = rest, G = [32, 18], raw = f => sharp(f).removeAlpha().resize(...G, { fit: 'fill', kernel: 'cubic' }).raw().toBuffer(), rows = [];
  for (const s of secs(neu)) { const a = path.join(old, `t${s}.png`), b = path.join(neu, `t${s}.png`); let A; try { A = await raw(a); } catch { continue; } const B = await raw(b); let sum = 0, big = 0;
    for (let i = 0; i < A.length; i += 3) { const d = (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; sum += d; if (d > 24) big++; } rows.push({ s, a, b, d: sum / (A.length / 3), big: 100 * big / (A.length / 3) }); }
  rows.sort((p, q) => q.d - p.d); console.log(rows.map(r => `${r.s}: ${r.d.toFixed(1)} (${r.big.toFixed(0)}%)`).join('  '));
  const top = rows.slice(0, +many), W = 512, H = 288, c = [], lab = t => Buffer.from(`<svg width="130" height="22"><rect width="130" height="22" fill="#000"/><text x="5" y="16" fill="#ffe45e" font-size="15" font-family="sans-serif">${t}</text></svg>`);
  for (const [i, r] of top.entries()) { const left = i % 3 * W, y = Math.floor(i / 3) * 2 * H; for (const [k, f] of [[0, r.a], [1, r.b]]) c.push({ input: await sharp(f).resize(W, H, { fit: 'fill' }).toBuffer(), left, top: y + k * H }, { input: lab(`${r.s} ${k ? 'new' : 'old'} ${k ? r.d.toFixed(1) : ''}`), left, top: y + k * H }); }
  if (top.length) await sharp({ create: { width: 3 * W, height: Math.ceil(top.length / 3) * 2 * H, channels: 3, background: '#000' } }).composite(c).jpeg({ quality: 84 }).toFile(out);
} else console.log('usage: times <old dir> [n] | sheet <old> <new> <out.jpg> [n]');
