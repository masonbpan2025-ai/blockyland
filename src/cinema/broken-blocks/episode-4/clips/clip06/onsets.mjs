// Where the events are in a take (clip 5's mix: each blow's sound placed on its frame): the 20 ms loudness of each take, its onsets (a jump of 9 dB
// over the last 100 ms, above -24 dB under its peak) and its loudest moments.   node clip05/onsets.mjs <id> [<id> ...]
import { execFileSync } from 'node:child_process';
const ROOT = new URL('../../../../../../', import.meta.url);
for (const id of process.argv.slice(2)) {
  const wav = new URL(`public/cinema-broken-e4/${id.startsWith("ep4") ? "audio" : "sfx"}/${id}.wav`, ROOT), sr = 8000, W = sr / 50;
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', wav.pathname.replace(/^\/([A-Z]:)/, '$1'), '-f', 'f32le', '-ac', '1', '-ar', String(sr), '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(buf.buffer, buf.byteOffset, buf.length >> 2), db = [];
  for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] ** 2; db.push(10 * Math.log10(s / W + 1e-12)); }
  const top = Math.max(...db), on = [];
  for (let i = 5; i < db.length; i++) { const prev = Math.max(...db.slice(i - 5, i)); if (db[i] > top - 24 && db[i] - prev > 9 && (!on.length || i * .02 - on[on.length - 1] > .15)) on.push(+(i * .02).toFixed(2)); }
  const peaks = db.map((d, i) => [i * .02, d]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, d]) => `${t.toFixed(2)}(${(d - top).toFixed(0)})`);
  console.log(id, (x.length / sr).toFixed(2) + 's', 'onsets', on.join(' '), '| peaks', peaks.join(' '), '| peak dB', top.toFixed(1));
}
