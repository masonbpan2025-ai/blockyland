// B-22 (2026-12-21): a changed PHRASE joined into a recorded take, under a new id (the old take stays).
//   node src/cinema/broken-blocks/episode-3/clips/joinPhrase.mjs [id ...]      (no id: all four)
// A spec: the old take, the phrase's own recording (a line recorded alone in the same voice and direction), the old take's onset of the replaced phrase (oS) and of the
// first word after it (oT: null when the phrase ends the take), the new recording's onset and end of the part to use (nS, nE), and the slot the phrase must fit so that no
// later phrase moves: its end may not pass oT - .28 s. Quiet gaps inside the new phrase shrink to .08 s first, then it is fitted to the slot with a pitch-keeping tempo
// change (ffmpeg atempo, never beyond .88-1.2: beyond that the line is recorded whole again). The join points are in silence; the new phrase is levelled to the old phrase.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const DIR = 'public/cinema-broken-e3/audio/', SR = 48000;
const SPECS = {
  'ga-reed-3':  { old: 'ga-reed-2',  neu: 'ga-reed-3p',  oS: 8.30, oT: null,  nS: 0.31, nE: 5.81, slotEnd: 13.14 + .2 },
  'vi-scoff-3': { old: 'vi-scoff-2', neu: 'vi-scoff-3p', oS: 8.11, oT: 11.47, nS: 0.35, nE: 4.01 },
  'ga-wall-3':  { old: 'ga-wall-2',  neu: 'ga-wall-3p',  oS: 12.72, oT: 15.87, nS: 4.66, nE: 7.24 },
  'vi-yield-3': { old: 'vi-yield-2', neu: 'vi-yield-3p', oS: 5.55, oT: 9.66, nS: 2.76, nE: 6.92 },
};
function readWav(id) { const b = readFileSync(DIR + id + '.wav'); let off = 12, data; while (off < b.length) { const tag = b.toString('ascii', off, off + 4), len = b.readUInt32LE(off + 4);
    if (tag === 'fmt ' && b.readUInt32LE(off + 12) !== SR) throw new Error(id + ' is not 48 kHz'); if (tag === 'data') { data = b.subarray(off + 8, off + 8 + len); break; } off += 8 + len + (len & 1); }
  const x = new Float32Array(data.length / 2); for (let i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768; return x; }
function wavBuf(y) { const out = Buffer.alloc(44 + y.length * 2); out.write('RIFF', 0); out.writeUInt32LE(36 + y.length * 2, 4); out.write('WAVE', 8); out.write('fmt ', 12); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(y.length * 2, 40);
  for (let i = 0; i < y.length; i++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[i] * 32767))), 44 + i * 2); return out; }
const rmsAt = (x, i, n = 480) => { let s = 0, c = 0; for (let j = i; j < Math.min(x.length, i + n); j++) { s += x[j] * x[j]; c++; } return Math.sqrt(s / Math.max(1, c)); };
function speechRms(x, a, b) { let s = 0, c = 0; for (let i = a; i + 480 <= b; i += 480) { const r = rmsAt(x, i); if (r > .02) { s += r * r; c++; } } return Math.sqrt(s / Math.max(1, c)); }
/** shrink every quiet gap of at least .1 s inside x to .08 s (the kept part is the gap's middle, with a 10 ms cross-fade each side). */
function shrinkGaps(x) { const hop = 480, keep = Math.round(.08 * SR), parts = []; let pos = 0, g = null;
  const flush = (end) => { parts.push(x.subarray(pos, end)); pos = end; };
  for (let i = 0; i + hop <= x.length; i += hop) { const q = rmsAt(x, i, hop) < .012; if (q && g === null) g = i; if (!q && g !== null) { if (i - g >= .1 * SR) { const mid = Math.round((g + i) / 2); flush(mid - Math.round(keep / 2)); pos = mid + Math.round(keep / 2) + 0; } g = null; } }
  parts.push(x.subarray(pos)); const out = new Float32Array(parts.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out; }
function main(id) {
  const sp = SPECS[id], A = readWav(sp.old), N = readWav(sp.neu), at = t => Math.round(t * SR), pre = .1, post = .12;
  const oldEnd = sp.oT === null ? A.length : at(sp.oT - .28);
  const levelOld = speechRms(A, at(sp.oS), sp.oT === null ? A.length : at(sp.oT - .28)), seg0 = N.slice(at(sp.nS - pre), Math.min(N.length, at(sp.nE + post)));
  let seg = shrinkGaps(seg0); const levelNew = speechRms(seg, at(pre), seg.length), gain = Math.max(.6, Math.min(1.6, levelOld / levelNew)); for (let i = 0; i < seg.length; i++) seg[i] *= gain;
  const slot = (sp.slotEnd ?? (sp.oT - .28)) - sp.oS + pre - post * .5, have = seg.length / SR; let tempo = Math.max(1, have / (slot + pre));
  if (have > slot + pre) tempo = have / (slot + pre); else tempo = 1;
  if (tempo > 1.2) throw new Error(`${id}: the new phrase (${have.toFixed(2)} s) does not fit its slot (${slot.toFixed(2)} s) without tempo ${tempo.toFixed(2)}: record the whole line again`);
  if (tempo > 1.001) { const tmp = mkTmp(); writeFileSync(path.join(tmp, 'a.wav'), wavBuf(seg)); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(tmp, 'a.wav'), '-af', `atempo=${tempo.toFixed(4)}`, '-ar', String(SR), '-ac', '1', path.join(tmp, 'b.wav')]);
    seg = readWav2(path.join(tmp, 'b.wav')); rmSync(tmp, { recursive: true, force: true }); }
  const start = at(sp.oS - pre), end = start + seg.length, total = sp.oT === null ? end : Math.max(end, A.length);
  if (sp.oT !== null && end > at(sp.oT - .1)) throw new Error(`${id}: the new phrase runs into the next word`);
  const out = new Float32Array(total); out.set(A.subarray(0, start), 0);
  const f = at(.008); for (let i = 0; i < f; i++) { seg[i] *= i / f; seg[seg.length - 1 - i] *= i / f; }   // 8 ms in the silence either side of the phrase, nowhere else
  out.set(seg, start); if (sp.oT !== null) { const t0 = at(sp.oT - .1); out.set(A.subarray(t0), t0); }
  writeFileSync(DIR + id + '.wav', wavBuf(out));
  const step = SR / 48, env = []; for (let i = 0; i < out.length; i += step) { let s = 0, n = 0; for (let j = i; j < Math.min(out.length, i + step); j++) { s += out[j] * out[j]; n++; } env.push(Math.sqrt(s / n)); }
  const peak = Math.max(...env) || 1, mp = DIR + 'manifest.json', man = JSON.parse(readFileSync(mp, 'utf8')), o = man[sp.old];
  man[id] = { hash: `join:${o.hash}:${man[sp.neu].hash}`, duration: +(out.length / SR).toFixed(3), envelope: env.map(v => +Math.min(1, v / peak * 1.25).toFixed(2)), question: o.question, endPitchRatio: o.endPitchRatio, voice: o.voice };
  writeFileSync(mp, JSON.stringify(man));
  console.log(`${id}: ${(out.length / SR).toFixed(2)} s (the old take ${(A.length / SR).toFixed(2)} s); new phrase ${have.toFixed(2)} s -> ${(seg.length / SR).toFixed(2)} s (tempo ${tempo.toFixed(3)}, gain ${gain.toFixed(2)}), slot ${slot.toFixed(2)} s, placed at ${(start / SR).toFixed(2)} s`);
}
const mkTmp = () => mkdtempSync(path.join(os.tmpdir(), 'join-'));
function readWav2(p) { const b = readFileSync(p); let off = 12, data; while (off < b.length) { const tag = b.toString('ascii', off, off + 4), len = b.readUInt32LE(off + 4); if (tag === 'data') { data = b.subarray(off + 8, off + 8 + len); break; } off += 8 + len + (len & 1); }
  const x = new Float32Array(Math.floor(data.length / 2)); for (let i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768; return x; }
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SPECS)) main(id);
