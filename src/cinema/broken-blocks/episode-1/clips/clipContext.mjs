#!/usr/bin/env node
// One clip's slice of the episode's shared records, so an agent reads about 80 KB instead of 150 KB: CONTINUITY.md,
// NOTES.md and BARS.md whole (film/README.md, "Keeping a clip's token cost down"; the user, 2026-12-04: "implement
// everything you suggested"). Every agent of a clip reads this slice, its clip's own STORY.md and ANNOTATED_STORY.md,
// and the sections of the guides its brief names; a whole file only when the slice points to a section it lacks.
//
//   node src/cinema/broken-blocks/episode-1/clips/clipContext.mjs <clip> [--out=<file>]
//
// Writes `outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/clipNN/CONTEXT.md` (generated, out of git:
// rebuild it whenever the records change; it says when it was made). What it keeps:
// - CONTINUITY.md: the tags (0.5), the rules (1.1, 1.2, 1.4), where to read (2), the voices (4.4), the next free numbers
//   (8.1); the places (3.x) and the people (4.x, by paragraph and table row) that the clip's own STORY.md names; the
//   user's notes, the light, the joins and the lines to record where they name this clip (a table with a clip column
//   keeps its rows for this clip and the one before; 6.1 also the one after).
// - NOTES.md: how the build is made (every B- note), and the notes on the new and the old episode that can come back
//   in this clip, open ones only.
// - BARS.md: "Every clip" and this clip's row.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), S = path.resolve(here, '..');
const ROOT = path.resolve(S, '../../../..'), EP = path.join(ROOT, 'outputs/broken-blocks/episode 1 - Ashes of the Oath');
const n = Number(process.argv[2]);
if (!Number.isInteger(n)) { console.error('usage: clipContext.mjs <clip number> [--out=<file>]'); process.exit(2); }
const NN = String(n).padStart(2, '0');
const out = process.argv.find(a => a.startsWith('--out='))?.slice(6) ?? path.join(EP, `build-critic/clip${NN}/CONTEXT.md`);

/** The clip numbers a piece of text names: "clip 3", "clips 3, 4, 7 and 8", "1-4, 9-12" in a clip column. */
function clipsNamed(text, cell = false) {
  const set = new Set();
  const add = s => { for (const m of s.matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/g)) { const a = +m[1], b = m[2] ? +m[2] : a; if (b - a < 30) for (let k = a; k <= b; k++) set.add(k); } };
  if (cell) add(text.replace(/[A-Z]+-\d+/g, '').replace(/\b[a-z]\d+\b/gi, ''));
  for (const m of text.matchAll(/\bclips?\s+((?:\d+(?:\s*[-–]\s*\d+)?(?:\s*(?:,|and|&|or)\s*)?)+)/gi)) add(m[1]);
  return set;
}
const general = t => /\bevery (clip|close|figure|human|shot|lord|army|night|item|clip's)|\ball (clips|humans|figures)|\beach clip\b/i.test(t);
const covers = (text, want, cell = false) => general(text) || [...clipsNamed(text, cell)].some(k => want.has(k));

/** Keep a table's header and the rows whose clip column (or, with none, whose text) names a wanted clip. */
function filterTable(rows, want, { keepWhole = false } = {}) {
  const cells = r => r.split('|').slice(1, -1).map(c => c.trim());
  const head = cells(rows[0]), col = head.findIndex(h => /clip|come back|touches|applies/i.test(h));
  const state = head.findIndex(h => /^state$/i.test(h));
  if (col < 0 && keepWhole) return rows;
  const body = rows.slice(2).filter(r => {
    const c = cells(r);
    if (state >= 0 && /closed|done/i.test(c[state] ?? '')) return false;
    return col >= 0 ? covers(c[col] ?? '', want, /clip/i.test(head[col]) && !/come back|touches/i.test(head[col])) : covers(r, want);
  });
  return body.length ? [rows[0], rows[1], ...body] : [];
}
/** Bullets that open on "**Clip N:**" or "**Clips N-M:**" keep only this clip's; other lines stay. */
function filterBody(lines, want, tableOpts) {
  const out = []; let i = 0, skipping = false;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith('|')) { const t = []; while (i < lines.length && lines[i].startsWith('|')) t.push(lines[i++]); out.push(...filterTable(t, want, tableOpts)); skipping = false; continue; }
    const b = /^- \*\*Clips? ([^:*]+)/.exec(l);
    if (b) skipping = !covers(`clips ${b[1]}`, want);
    else if (!/^\s/.test(l) && l.trim()) skipping = false;
    if (!skipping) out.push(l);
    i++;
  }
  return out;
}
/** Split a Markdown file into blocks: a heading and its lines up to the next heading (outside code fences). */
function blocks(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/), res = []; let fence = false, cur = { head: null, level: 0, key: '', body: [] };
  for (const l of lines) {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    const m = !fence && /^(#{1,6})\s+(.*)$/.exec(l);
    if (m) { res.push(cur); cur = { head: l, level: m[1].length, title: m[2], key: (/^§?(\d+(?:\.\d+)?)/.exec(m[2]) ?? [])[1] ?? '', body: [] }; }
    else cur.body.push(l);
  }
  res.push(cur); return res;
}
const trim = lines => { const s = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(); return s ? s + '\n' : ''; };

// The places and people this clip's own story names (clipNN/STORY.md): a place (3.x) whose heading's nouns it uses, a
// person whose name opens a paragraph or a table row in 4.x.
const storyFile = path.join(S, `clips/clip${NN}/STORY.md`);
const story = fs.existsSync(storyFile) ? fs.readFileSync(storyFile, 'utf8').toLowerCase() : '';
const STOP = new Set(['the', 'and', 'from', 'what', 'world', 'lacks', 'rest', 'over', 'with', 'their', 'people', 'beasts', 'realms', 'five', 'citadel', 'lord', 'lords', 'queen', 'prince', 'crown', 'commander', 'young', 'since']);
const nouns = t => (t.toLowerCase().replace(/\[[^\]]*\]|`[^`]*`/g, '').match(/[a-z]{4,}/g) ?? []).filter(w => !STOP.has(w));
const named = t => story && nouns(t).some(w => new RegExp(`\\b${w}`).test(story));
/** In a people section: keep the paragraphs and table rows whose opening name the story uses; general text stays. */
function filterPeople(lines) {
  const out = []; let i = 0;
  while (i < lines.length) {
    if (lines[i].startsWith('|')) {
      const t = []; while (i < lines.length && lines[i].startsWith('|')) t.push(lines[i++]);
      const body = t.slice(2).filter(r => named((/\*\*([^*]+)\*\*/.exec(r) ?? [, r.split('|')[1]])[1]));
      if (body.length) out.push(t[0], t[1], ...body, '');
      continue;
    }
    const para = []; while (i < lines.length && !lines[i].startsWith('|') && lines[i].trim()) para.push(lines[i++]);
    if (para.length) { const m = /^\*\*([^*]+)\*\*/.exec(para[0]); if (!m || named(m[1])) out.push(...para, ''); }
    else i++;
  }
  return out;
}

const parts = [];
// CONTINUITY.md
{
  const ALWAYS = new Set(['0.5', '1.1', '1.2', '1.4', '2', '4.4', '8.1']), SKIP = new Set(['0.1', '0.2', '0.3', '0.4', '3.0']);
  const prev = new Set([n - 1, n]), around = new Set([n - 1, n, n + 1]);
  const txt = ['## From CONTINUITY.md'];
  for (const b of blocks(path.join(S, 'CONTINUITY.md'))) {
    if (!b.head || b.level === 1 || SKIP.has(b.key)) continue;
    const all = [b.head, ...b.body].join('\n');
    if (ALWAYS.has(b.key)) { txt.push(b.head, trim(b.body)); continue; }
    if (b.level === 2 && !/\d\.\d/.test(b.key)) { const body = trim(filterBody(b.body, prev)); txt.push(b.head, body.length < 1500 ? body : ''); continue; }
    if (/^4\.\d/.test(b.key)) { const body = trim(filterPeople(b.body)); if (body.includes('**')) txt.push(b.head, body); continue; }
    const want = b.key === '6.1' || b.key === '0.6' ? around : prev;
    const place = /^3\.\d/.test(b.key) && b.key !== '3.16' && named(b.title);
    if (!place && !covers(all, want)) continue;
    txt.push(b.head, trim(place ? b.body : filterBody(b.body, want, { keepWhole: true })));
  }
  parts.push(txt.join('\n'));
}
// NOTES.md
{
  const want = new Set([n]), txt = ['## From clips/NOTES.md'];
  for (const b of blocks(path.join(S, 'clips/NOTES.md'))) {
    if (!b.head || b.level === 1 || /State changes/i.test(b.title)) continue;
    if (/how this build is made/i.test(b.title)) { txt.push(b.head, trim(b.body)); continue; }
    const body = trim(filterBody(b.body, want));
    if (body.includes('|')) txt.push(b.head, body);
  }
  parts.push(txt.join('\n'));
}
// BARS.md
{
  const txt = ['## From clips/BARS.md'];
  for (const b of blocks(path.join(S, 'clips/BARS.md'))) {
    if (!b.head || b.level === 1) continue;
    if (/every clip/i.test(b.title)) { txt.push(b.head, trim(b.body)); continue; }
    const rows = b.body.filter(l => l.startsWith('|')), keep = rows.slice(0, 2).concat(rows.slice(2).filter(r => r.split('|')[1]?.trim() === String(n)));
    if (keep.length > 2) txt.push(b.head, keep.join('\n') + '\n');
  }
  parts.push(txt.join('\n'));
}

const sizes = ['CONTINUITY.md', 'clips/NOTES.md', 'clips/BARS.md'].map(f => fs.statSync(path.join(S, f)).size);
const doc = `# Clip ${n}: its slice of the episode's records (CONTEXT.md)

Made by \`src/cinema/broken-blocks/episode-1/clips/clipContext.mjs ${n}\` at ${new Date().toISOString()}, from
\`CONTINUITY.md\`, \`clips/NOTES.md\` and \`clips/BARS.md\` as they were then (${(sizes.reduce((a, b) => a + b) / 1024).toFixed(0)} KB whole).
Read this instead of those three files. When it points to a section it does not hold, read that section alone:
\`node film/scripts/md-sections.mjs <file> "<heading>"\`. Make it again after the records change.

${parts.join('\n\n')}`.replace(/\n{3,}/g, '\n\n');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, doc);
console.log(`${out}: ${(doc.length / 1024).toFixed(1)} KB (about ${Math.round(doc.length / 4 / 1000)}k tokens), from ${(sizes.reduce((a, b) => a + b) / 1024).toFixed(0)} KB`);
