// Side-by-side sheets of a film's shots against the skill-test scenes they are modelled on, for builders and critics:
// "do the individual scenes reach the level of smoothness and details as those in the skills?" (the user, 2026-12-01).
// One sheet per entry: the film's frames on the top row, the model scene's frames on the bottom row, 640 px a tile, each
// labelled with its source and time, so the same moment of the action (the draw, the contact, the fall) can be compared.
//   node film/scripts/parity-sheets.mjs <pairs.json> [--out=<dir>] [--title=<text>]
// pairs.json: [{ "shot": "duel2", "model": "SWORD_FIGHT S3", "film": ["<frame.jpg>", ...], "ref": ["<frame.jpg>", ...],
//   "note": "what to compare" }], 1-4 frames a row. Paths are relative to the working directory. A reference frame is a
// skill test's 30 fps sample, outputs/references/skill-tests/<SKILL>/frames30/t<ms>.jpg; its scenes and their times are
// in that folder's NOTES.md and in outputs/references/skill-tests/NOTES.md, "Find a Reusable Scene by Movie Situation".
// Writes <out>/NN-<shot>.jpg and <out>/PARITY.md (out defaults to the folder of pairs.json). No browser: ffmpeg only.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const file = args.find(a => !a.startsWith('--'));
if (!file) { console.error('usage: parity-sheets.mjs <pairs.json> [--out=<dir>] [--title=<text>]'); process.exit(2); }
const pairs = JSON.parse(readFileSync(file, 'utf8'));
const out = opt('out', path.dirname(file));
mkdirSync(out, { recursive: true });
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const esc = s => String(s).replace(/\\/g, '/').replace(/[':]/g, ' ');
const label = p => {
  const m = /t(\d+)\.jpg$/.exec(p), sk = /skill-tests\/([A-Z_]+)\//.exec(p.replace(/\\/g, '/'));
  const t = m ? `${(+m[1] / 1000).toFixed(3)} s` : path.basename(p);
  return sk ? `${sk[1]} ${t}` : `film ${t}`;
};

const rows = [], W = 640;
pairs.forEach((e, i) => {
  const film = [].concat(e.film ?? []), ref = [].concat(e.ref ?? []);
  const missing = [...film, ...ref].filter(p => !existsSync(p));
  const name = `${String(i + 1).padStart(2, '0')}-${slug(e.shot)}.jpg`;
  if (!film.length || !ref.length || missing.length) {
    rows.push(`| ${i + 1} | ${e.shot} | ${e.model ?? ''} | not made: ${missing.length ? `missing ${missing.join(', ')}` : 'no frames'} | |`);
    return;
  }
  const n = Math.max(film.length, ref.length), all = [...film, ...ref];
  const a = ['-y', '-loglevel', 'error'];
  for (const p of all) a.push('-i', p);
  const tile = (k, p, top) => `[${k}:v]scale=${W}:${Math.round(W * 9 / 16)}:force_original_aspect_ratio=decrease,pad=${W}:${Math.round(W * 9 / 16)}:(ow-iw)/2:(oh-ih)/2,` +
    `drawtext=text='${esc(top ? `${e.shot}  ${label(p)}` : `${e.model ?? 'model'}  ${label(p)}`)}':x=6:y=6:fontsize=18:fontcolor=${top ? 'yellow' : 'cyan'}:box=1:boxcolor=black@0.6[t${k}]`;
  const f = all.map((p, k) => tile(k, p, k < film.length));
  // Pad the shorter row with black tiles so both rows are n wide.
  const blank = k => `color=c=black:s=${W}x${Math.round(W * 9 / 16)}:d=1[b${k}]`;
  const rowOf = (list, off, tag) => {
    const parts = list.map((_, k) => `[t${off + k}]`);
    for (let k = list.length; k < n; k++) { f.push(blank(`${tag}${k}`)); parts.push(`[b${tag}${k}]`); }
    return n > 1 ? `${parts.join('')}hstack=inputs=${n}[${tag}]` : `${parts[0]}null[${tag}]`;
  };
  f.push(rowOf(film, 0, 'top'), rowOf(ref, film.length, 'bot'), '[top][bot]vstack=inputs=2[o]');
  a.push('-filter_complex', f.join(';'), '-map', '[o]', '-frames:v', '1', '-q:v', '3', path.join(out, name));
  const res = spawnSync('ffmpeg', a, { encoding: 'utf8' });
  if (res.status !== 0) { rows.push(`| ${i + 1} | ${e.shot} | ${e.model ?? ''} | ffmpeg failed: ${(res.stderr || '').split('\n')[0]} | |`); return; }
  rows.push(`| ${i + 1} | ${e.shot} | ${e.model ?? ''} | \`${name}\` | ${e.note ?? ''} |`);
});

const title = opt('title', path.basename(path.dirname(path.resolve(file))));
writeFileSync(path.join(out, 'PARITY.md'), `# ${title}: each shot against the skill-test scene it is modelled on\n\n` +
  `Made by \`film/scripts/parity-sheets.mjs\` from \`${file.replace(/\\/g, '/')}\`. Top row: the film. Bottom row: the model scene ` +
  `from \`outputs/references/skill-tests/\`. Compare the same moment of the action.\n\n` +
  `| # | Shot | Model | Sheet | Compare |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`);
console.log(`${rows.length} entr${rows.length === 1 ? 'y' : 'ies'} -> ${path.join(out, 'PARITY.md')}`);
