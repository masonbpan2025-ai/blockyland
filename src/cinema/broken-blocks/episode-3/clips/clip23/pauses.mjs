// The pauses of a voiced line (where the phrases fall): node pauses.mjs <wav> [minSeconds=.18] -> speech runs and quiet runs, for the timeline's `parts`.
import { readFileSync } from 'node:fs';
const [file, min = '.18'] = process.argv.slice(2), b = readFileSync(file);
let off = 12, rate = 48000, data = null; while (off < b.length - 8) { const id = b.toString('ascii', off, off + 4), n = b.readUInt32LE(off + 4); if (id === 'fmt ') rate = b.readUInt32LE(off + 12); if (id === 'data') { data = b.subarray(off + 8, off + 8 + n); break; } off += 8 + n; }
const x = new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length - (data.length % 2))), W = Math.round(rate * .02), thr = 450, runs = []; let cur = null;
for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] * x[i + j]; const q = Math.sqrt(s / W) < thr, t = i / rate; if (!cur || cur.q !== q) { if (cur) runs.push(cur); cur = { q, t0: t, t1: t + .02 }; } else cur.t1 = t + .02; }
runs.push(cur);
console.log(`${file}: ${(x.length / rate).toFixed(2)} s`); for (const r of runs) if (!r.q || r.t1 - r.t0 >= +min) console.log(`${r.q ? '  quiet ' : 'speech '}${r.t0.toFixed(2)}-${r.t1.toFixed(2)}`);
