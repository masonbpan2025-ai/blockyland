#!/usr/bin/env node
// One contact sheet of a moment, capped in size, to look at instead of many frames or a sheet the width of a screen
// (film/README.md, "Keeping a clip's token cost down"). A picture costs tokens by its area, and stays in the agent's
// context for every later call: a 2880 x 1944 sheet is about 5k tokens, the same moment at 1568 x 1060 about 2k.
// Look at single frames at full size only for the frame being judged.
//
//   node film/scripts/beat-sheet.mjs <framesDir> --from=<s> --to=<s> [--n=12] [--cols=4] [--max=1568] [--out=<file.jpg>]
//
// <framesDir> holds t<ms>.jpg (what film/scripts/theater-samples.mjs and the clip scripts write). --n frames are spread
// evenly over the range, first and last included (all of them when the range has fewer). Each tile carries its time.
// --max is the sheet's long side in pixels (1568 by default, the size a model reads without scaling it down).
import { spawnSync } from 'node:child_process';
import { readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const dir = args.find(a => !a.startsWith('--'));
const from = Number(opt('from', NaN)), to = Number(opt('to', NaN));
if (!dir || !Number.isFinite(from) || !Number.isFinite(to)) {
  console.error('usage: beat-sheet.mjs <framesDir> --from=<s> --to=<s> [--n=12] [--cols=4] [--max=1568] [--out=<file.jpg>]'); process.exit(2);
}
const n = Number(opt('n', 12)), cols = Number(opt('cols', 4)), max = Number(opt('max', 1568));
const out = opt('out', path.join(dir, '..', `beat-${from.toFixed(2)}-${to.toFixed(2)}.jpg`));
const ms = f => +f.slice(1, -4) / 1000;
const all = readdirSync(dir).filter(f => /^t\d+\.jpg$/.test(f)).sort((a, b) => ms(a) - ms(b)).filter(f => ms(f) >= from - 1e-6 && ms(f) <= to + 1e-6);
if (!all.length) { console.error(`no t<ms>.jpg frames between ${from} and ${to} s in ${dir}`); process.exit(1); }
const picks = all.length <= n ? all : Array.from({ length: n }, (_, k) => all[Math.round((all.length - 1) * k / (n - 1))]);
const c = Math.min(cols, picks.length), rows = Math.ceil(picks.length / c);
// the tile's width from the cap: c tiles across, or r tiles down at 16:9 when the sheet would be taller than wide
const tileW = Math.floor(Math.min(max / c, (max / rows) * 16 / 9) / 2) * 2;
const padded = [...picks]; while (padded.length < rows * c) padded.push(picks.at(-1));
const a = ['-loglevel', 'error', '-y'];
padded.forEach(f => a.push('-i', path.join(dir, f)));
const fs = Math.max(12, Math.round(tileW / 22));
const lab = padded.map((f, k) => `[${k}:v]scale=${tileW}:-2,drawtext=text='${ms(f).toFixed(3)} s':x=4:y=4:fontsize=${fs}:fontcolor=yellow:box=1:boxcolor=black@0.6[v${k}]`);
const rowF = Array.from({ length: rows }, (_, j) => c === 1 ? `[v${j}]null[r${j}]` : `${Array.from({ length: c }, (_, i) => `[v${j * c + i}]`).join('')}hstack=inputs=${c}[r${j}]`);
const last = rows === 1 ? '[r0]null[out]' : `${Array.from({ length: rows }, (_, j) => `[r${j}]`).join('')}vstack=inputs=${rows}[out]`;
mkdirSync(path.dirname(out), { recursive: true });
a.push('-filter_complex', [...lab, ...rowF, last].join(';'), '-map', '[out]', '-frames:v', '1', '-q:v', '3', out);
const res = spawnSync('ffmpeg', a, { encoding: 'utf8' });
if (res.status !== 0) { console.error(res.stderr?.split('\n').filter(l => !/Fontconfig/.test(l)).join('\n')); process.exit(1); }
console.log(`${out}: ${picks.length} frames (${ms(picks[0]).toFixed(3)}-${ms(picks.at(-1)).toFixed(3)} s), ${c} x ${rows} tiles of ${tileW} px`);
