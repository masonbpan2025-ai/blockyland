#!/usr/bin/env node
// Read a long Markdown file by its sections instead of whole (film/README.md, "Keeping a clip's token cost down").
// An agent re-reads everything it has read on every later call, so a 120 KB file read whole costs about 30k tokens on
// every call after it. List the headings first, then print only the sections the task names.
//
//   node film/scripts/md-sections.mjs <file.md>                    # the headings: line, level, size in KB, title
//   node film/scripts/md-sections.mjs <file.md> "10.4" "§8" "Sound"  # print each section whose heading contains the text
//   node film/scripts/md-sections.mjs <file.md> --lines=120-180      # print a range of lines
//   --exact: a heading must equal the text after its '#' marks (no substring match); --no-sub: stop at the next heading
//   of any level (by default a section runs to the next heading of its own level or higher, its subsections included)
import fs from 'node:fs';

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
if (!file) { console.error('usage: md-sections.mjs <file.md> [heading text ...] [--lines=a-b] [--exact] [--no-sub]'); process.exit(2); }
const wants = args.filter(a => a !== file && !a.startsWith('--'));
const exact = args.includes('--exact'), noSub = args.includes('--no-sub');
const linesArg = args.find(a => a.startsWith('--lines='));
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

// headings outside fenced code blocks
const heads = []; let fence = false;
lines.forEach((l, i) => {
  if (/^\s*(```|~~~)/.test(l)) fence = !fence;
  const m = !fence && /^(#{1,6})\s+(.*)$/.exec(l);
  if (m) heads.push({ line: i + 1, level: m[1].length, title: m[2].trim() });
});
const endOf = (k, sub = !noSub) => {
  for (let j = k + 1; j < heads.length; j++) if (!sub || heads[j].level <= heads[k].level) return heads[j].line - 1;
  return lines.length;
};
const kb = (a, b) => (lines.slice(a - 1, b).join('\n').length / 1024).toFixed(1);

if (linesArg) {
  const [a, b] = linesArg.slice(8).split('-').map(Number);
  console.log(lines.slice(a - 1, b || a).map((l, i) => `${a + i}\t${l}`).join('\n'));
  process.exit(0);
}
if (!wants.length) {
  const total = (fs.statSync(file).size / 1024).toFixed(1);
  console.log(`${file}: ${lines.length} lines, ${total} KB, about ${Math.round(fs.statSync(file).size / 4 / 1000)}k tokens if read whole`);
  heads.forEach((h, k) => console.log(`${String(h.line).padStart(5)}  ${'#'.repeat(h.level).padEnd(4)} ${kb(h.line, endOf(k)).padStart(6)} KB  ${h.title}`));
  process.exit(0);
}
let found = 0;
for (const w of wants) {
  const hits = heads.map((h, k) => ({ h, k })).filter(({ h }) => exact ? h.title === w : h.title.toLowerCase().includes(w.toLowerCase()));
  if (!hits.length) { console.error(`no heading contains "${w}"`); continue; }
  for (const { h, k } of hits) {
    const end = endOf(k); found++;
    console.log(`----- ${file}:${h.line}-${end} (${kb(h.line, end)} KB)`);
    console.log(lines.slice(h.line - 1, end).join('\n'));
  }
}
process.exit(found ? 0 : 1);
