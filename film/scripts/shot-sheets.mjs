// One contact sheet per shot of a Theater bundle's 30 fps samples, for critics and builders: 9 frames spread evenly over
// the shot (first and last included), 3 x 3, 520 px a tile with the film time burnt in, so a face can be read on the
// sheet itself; and SHOTS.md, the shot list with each sheet and its frames (film/guides/SKILL_BUILDER_CRITIC.md
// section 6, "How a critic works").
//   node film/scripts/shot-sheets.mjs <samplesDir> [--out=<dir>] [--title=<text>]
// <samplesDir> is what film/scripts/theater-samples.mjs wrote: frames30/t<ms>.jpg and shots.json (the shot of every
// frame). Writes <out>/shots/NN-<shot>.jpg and <out>/SHOTS.md (out defaults to <samplesDir>). No browser: ffmpeg only.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const dir = args.find(a => !a.startsWith('--'));
if (!dir) { console.error('usage: shot-sheets.mjs <samplesDir> [--out=<dir>] [--title=<text>]'); process.exit(2); }
const F = path.join(dir, 'frames30'), out = opt('out', dir), shotsDir = path.join(out, 'shots');
if (!existsSync(path.join(dir, 'shots.json'))) { console.error(`${dir}/shots.json missing: redraw with film/scripts/theater-samples.mjs (it writes it)`); process.exit(2); }
const shotOf = JSON.parse(readFileSync(path.join(dir, 'shots.json'), 'utf8'));
const files = readdirSync(F).filter(f => /^t\d+\.jpg$/.test(f)).sort((a, b) => +a.slice(1, -4) - +b.slice(1, -4));
mkdirSync(shotsDir, { recursive: true });

// Runs of consecutive frames in one shot (a shot that comes back later is a new run).
const runs = [];
for (const f of files) {
  const s = shotOf[f]?.shot ?? '?', last = runs.at(-1);
  if (last && last.shot === s) last.frames.push(f); else runs.push({ shot: s, scene: shotOf[f]?.scene ?? null, frames: [f] });
}
const ms = f => +f.slice(1, -4) / 1000;
const rows = [];
runs.forEach((r, i) => {
  const picks = Array.from({ length: 9 }, (_, k) => r.frames[Math.round((r.frames.length - 1) * k / 8)]);
  const slug = String(r.shot).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'shot';
  const name = `${String(i + 1).padStart(2, '0')}-${slug}.jpg`;
  const a = ['-loglevel', 'error', '-y'];
  picks.forEach(f => a.push('-i', path.join(F, f)));
  const lab = picks.map((f, k) => `[${k}:v]scale=520:-2,drawtext=text='${ms(f).toFixed(3)} s':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6[v${k}]`);
  const rowsF = [0, 1, 2].map(j => `[v${3 * j}][v${3 * j + 1}][v${3 * j + 2}]hstack=inputs=3[r${j}]`);
  a.push('-filter_complex', [...lab, ...rowsF, '[r0][r1][r2]vstack=inputs=3[out]'].join(';'), '-map', '[out]', '-frames:v', '1', '-q:v', '3', path.join(shotsDir, name));
  const res = spawnSync('ffmpeg', a, { encoding: 'utf8' });
  if (res.status !== 0) console.error(name, res.stderr?.split('\n').filter(l => !/Fontconfig/.test(l)).join('\n'));
  const t0 = ms(r.frames[0]), t1 = ms(r.frames.at(-1)) + 1 / 30;
  rows.push(`| ${i + 1} | ${t0.toFixed(2)}-${t1.toFixed(2)} | \`${r.shot}\` | ${r.scene ?? '-'} | ${r.frames.length} | \`shots/${name}\` | ${[...new Set(picks)].join(', ')} |`);
});
writeFileSync(path.join(out, 'SHOTS.md'), `# ${opt('title', path.basename(path.resolve(dir)))}: shot by shot

One sheet per shot in \`shots/\`, made by \`film/scripts/shot-sheets.mjs\` from \`${path.relative(process.cwd(), F).split(path.sep).join('/')}\`
(every frame at 30 fps): 9 frames spread evenly over the shot, first and last included, in reading order (left to right,
top to bottom), each with its film time. The full-size frames are listed in the last column.

| # | Time (s) | Shot | Scene | Frames | Sheet | Frames on the sheet |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}
`);
console.log(`${runs.length} shot sheets -> ${shotsDir}; SHOTS.md written`);
