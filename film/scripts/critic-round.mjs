// One critic round of a Blockyland episode with Gemini in the Antigravity CLI (outputs/broken-blocks/CRITIC.md): four
// part critics in parallel, each on a slice of the review video (film/scripts/review-video.mjs), then a lead critic who
// checks their findings, judges the whole film and writes reviews/review-NN.md.
//   node film/scripts/critic-round.mjs <episodeDir> <round> [--changes=<file>] [--model=gemini-4-hydrogen-high] [--audio]
//   [--parts=0-1,2-3,4-5,6] [--lead-only]
// The critics get file tools only (read anywhere in the repo, write only in <episodeDir>/reviews): no shell.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import os from 'node:os'; import path from 'node:path';
const [epDir, round, ...rest] = process.argv.slice(2);
if (!epDir || !round) { console.error('usage: node film/scripts/critic-round.mjs <episodeDir> <round> [--changes=file] [--model=..] [--audio] [--parts=..] [--lead-only]'); process.exit(2); }
const arg = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const model = arg('model', 'gemini-4-hydrogen-high'), audio = rest.includes('--audio'), leadOnly = rest.includes('--lead-only');
const parts = arg('parts', '0-1,2-3,4-5,6').split(',').map(p => p.split('-').map(Number));
const root = process.cwd().split(path.sep).join('/'), ep = epDir.split(path.sep).join('/'), reviews = `${ep}/reviews`;
mkdirSync(reviews, { recursive: true });
const pad = String(round).padStart(2, '0');
const changesFile = arg('changes'), changes = changesFile && existsSync(changesFile) ? readFileSync(changesFile, 'utf8').trim() : '';
const AGY = path.join(os.homedir(), 'AppData', 'Local', 'agy', 'bin', 'agy.exe');
const allow = [`read_file(${root})`, `view_file(${root})`, `list_dir(${root})`, `write_file(${root}/${reviews})`, `edit_file(${root}/${reviews})`];
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
function run(name, prompt) {
  return new Promise(resolve => {
    const t0 = Date.now();
    const p = spawn(AGY, ['-p', prompt, '--model', model, '--output-format', 'text', '--disable-slash-commands', '--settings', JSON.stringify({ permissions: { allow } })], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    const kill = setTimeout(() => p.kill(), 75 * 60 * 1000);
    p.on('close', code => { clearTimeout(kill); writeFileSync(`${reviews}/${name}.log`, `${out}\n--- stderr ---\n${err}`); console.log(`${name}: exit ${code} in ${Math.round((Date.now() - t0) / 60000)} min: ${out.trim().split('\n').at(-1)?.slice(0, 220)}`); resolve(code); });
  });
}
const changeText = changes ? `\n**What the builder changed since the last round** (read the earlier reviews in \`${reviews}/\` and check each fix on screen):\n${changes}\n` : '';
if (!leadOnly) {
  const tpl = readFileSync(`${ep}/review/critic-part.md`, 'utf8');
  await Promise.all(parts.map(([a, b = a], i) => {
    const segs = a === b ? `seg${String(a).padStart(2, '0')}` : `seg${String(a).padStart(2, '0')} and seg${String(b).padStart(2, '0')}`;
    const prompt = tpl.replaceAll('{{SEGS}}', segs).replaceAll('{{RANGE}}', `${mmss(a * 120)} to ${mmss((b + 1) * 120)} of the film`).replaceAll('{{ROUND}}', round)
      .replaceAll('{{PART}}', String(i + 1)).replaceAll('{{AUDIO}}', audio ? 'with the soundtrack (voices, music, sound)' : 'silent: a recording of the Theater Mode picture without its soundtrack (do not comment on sound)')
      .replace('{{CHANGES}}', changeText);
    return run(`round${round}-part${i + 1}`, prompt);
  }));
}
const missing = parts.map((_, i) => `${reviews}/round${round}-part${i + 1}.md`).filter(f => !existsSync(f));
if (missing.length) console.log('part reviews missing:', missing.join(', '));
const lead = readFileSync(`${ep}/review/critic-lead.md`, 'utf8').replaceAll('{{ROUND}}', round).replaceAll('{{ROUND2}}', pad)
  .replace('{{FIXED}}', +round > 1 ? `4. **Confirm the builder's fixes.** ${changeText}\nFor every finding of the earlier reviews, say fixed (seen on screen), partly fixed or still open.\n` : '')
  .replace('{{FIXEDSEC}}', +round > 1 ? ', then "Fixed since the last round": every earlier finding, fixed, partly fixed or open' : '');
await run(`round${round}-lead`, lead);
console.log(existsSync(`${reviews}/review-${pad}.md`) ? `review: ${reviews}/review-${pad}.md` : 'NO REVIEW WRITTEN');
