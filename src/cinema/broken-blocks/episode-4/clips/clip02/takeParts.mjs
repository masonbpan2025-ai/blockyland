// the speech segments of takes (WAV, 16-bit PCM): node takeParts.mjs <id> ...  -> "id len: a-b, c-d" (windows of 20 ms above -42 dB of the peak, joined over gaps under .18 s)
import { readFileSync } from 'node:fs';
for (const id of process.argv.slice(2)) {
  const b = readFileSync(`public/cinema-broken-e4/audio/${id}.wav`);
  let o = 12, fmt = null, data = null;
  while (o < b.length - 8) { const tag = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (tag === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (tag === 'data') { data = b.subarray(o + 8, o + 8 + n); break; } o += 8 + n + (n & 1); }
  const { ch, sr } = fmt, N = data.length / 2 / ch, W = Math.round(sr * .02), rms = [];
  for (let i = 0; i + W <= N; i += W) { let s = 0; for (let j = 0; j < W; j++) { const v = data.readInt16LE((i + j) * ch * 2) / 32768; s += v * v; } rms.push(Math.sqrt(s / W)); }
  const pk = Math.max(...rms), thr = pk * Math.pow(10, -42 / 20), seg = []; let a = null, gap = 0;
  rms.forEach((r, k) => { if (r > thr) { if (a === null) a = k; gap = 0; } else if (a !== null && ++gap > 9) { seg.push([a, k - gap]); a = null; gap = 0; } });
  if (a !== null) seg.push([a, rms.length - 1 - gap]);
  console.log(id, (N / sr).toFixed(2), seg.map(([x, y]) => `${(x * .02).toFixed(2)}-${((y + 1) * .02).toFixed(2)}`).join(', '));
}
