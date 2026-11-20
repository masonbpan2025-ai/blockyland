// Split a voiced line into parts at its pauses, so each sentence (or clause) can be its own line with its own picture.
//   node film/scripts/split-voice.mjs <audioDir> <id> <newId>=<text> <newId>=<text> ... [--dry]
// The cut for each boundary is the quietest 120 ms near where the text says it falls (by characters), searched
// +-1.6 s. Writes <newId>.wav (48 kHz mono 16-bit, 10 ms fades, trimmed) and manifest entries like narrate-claude.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const [dir, id, ...rest] = process.argv.slice(2);
const dry = rest.includes('--dry'), parts = rest.filter(a => !a.startsWith('--')).map(a => { const i = a.indexOf('='); return { id: a.slice(0, i), text: a.slice(i + 1) }; });
const buf = readFileSync(path.join(dir, id + '.wav'));
// find the data chunk
let off = 12, fmt, data;
while (off < buf.length) { const tag = buf.toString('ascii', off, off + 4), len = buf.readUInt32LE(off + 4); if (tag === 'fmt ') fmt = buf.subarray(off + 8, off + 8 + len); if (tag === 'data') { data = buf.subarray(off + 8, off + 8 + len); break; } off += 8 + len + (len & 1); }
const SR = fmt.readUInt32LE(4), ch = fmt.readUInt16LE(2), bits = fmt.readUInt16LE(14);
if (ch !== 1 || bits !== 16) throw new Error(`expected mono 16-bit, got ${ch} ch ${bits} bit`);
const x = new Float32Array(data.length / 2); for (let i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768;
const dur = x.length / SR, hop = Math.round(SR * .01), rms = [];
for (let i = 0; i + hop <= x.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += x[j] * x[j]; rms.push(Math.sqrt(s / hop)); }
const total = parts.reduce((s, p) => s + p.text.length, 0);
let acc = 0; const cuts = [];
for (let k = 0; k < parts.length - 1; k++) {
  acc += parts[k].text.length; const guess = dur * acc / total;
  let best = null;
  for (let c = Math.max(cuts.at(-1) ?? 0, guess - 1.6) + .3; c < Math.min(dur - .3, guess + 1.6); c += .01) {
    const i = Math.round(c * 100); let e = 0; for (let j = i - 6; j <= i + 6; j++) e += rms[j] ?? 1;
    const score = e / 13 + .004 * Math.abs(c - guess); // the quietest, near the guess
    if (!best || score < best.score) best = { c, score, e: e / 13 };
  }
  cuts.push(best.c); console.log(`cut ${k + 1}: guess ${guess.toFixed(2)} s, at ${best.c.toFixed(2)} s (rms ${best.e.toFixed(4)})`);
}
const manifestPath = path.join(dir, 'manifest.json'), manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const edges = [0, ...cuts, dur];
parts.forEach((p, k) => {
  let a = Math.round(edges[k] * SR), b = Math.round(edges[k + 1] * SR);
  // trim the silence at each end, keep 30 ms before and 120 ms after the voice (as narrate-claude.mjs does)
  let i0 = a; while (i0 < b && Math.abs(x[i0]) < .012) i0++; let i1 = b - 1; while (i1 > i0 && Math.abs(x[i1]) < .012) i1--;
  a = Math.max(a, i0 - Math.round(.03 * SR)); b = Math.min(b, i1 + Math.round(.12 * SR));
  const y = x.slice(a, b), fade = Math.round(.01 * SR);
  for (let i = 0; i < fade; i++) { y[i] *= i / fade; y[y.length - 1 - i] *= i / fade; }
  const step = SR / 48, env = []; for (let i = 0; i < y.length; i += step) { let s = 0, n = 0; for (let j = i; j < Math.min(y.length, i + step); j++) { s += y[j] * y[j]; n++; } env.push(Math.sqrt(s / n)); }
  const peak = Math.max(...env) || 1;
  console.log(`${p.id}: ${(a / SR).toFixed(2)}-${(b / SR).toFixed(2)} s (${(y.length / SR).toFixed(2)} s) "${p.text}"`);
  if (dry) return;
  const out = Buffer.alloc(44 + y.length * 2);
  out.write('RIFF', 0); out.writeUInt32LE(36 + y.length * 2, 4); out.write('WAVE', 8); out.write('fmt ', 12); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(y.length * 2, 40);
  for (let i = 0; i < y.length; i++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[i] * 32767))), 44 + i * 2);
  writeFileSync(path.join(dir, p.id + '.wav'), out);
  manifest[p.id] = { hash: `split:${manifest[id]?.hash}`, duration: +(y.length / SR).toFixed(3), envelope: env.map(v => +Math.min(1, v / peak * 1.25).toFixed(2)), question: false, endPitchRatio: 1 };
});
if (!dry) writeFileSync(manifestPath, JSON.stringify(manifest));
