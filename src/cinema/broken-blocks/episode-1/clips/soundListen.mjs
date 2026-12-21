#!/usr/bin/env node
// The Age of Broken Blocks, episode 1: a clip's soundtrack heard by a listening model, every slice in one round
// (film/README.md, "Keeping a clip's token cost down": one call per round, not one call per slice; ANNOTATED_COMMON
// §10). The listener is the one clips 2 and 3 used (google/gemini-3.8-flash, the same questions).
//
//   node src/cinema/broken-blocks/episode-1/clips/soundListen.mjs "<EP>/sound/clipNN" [--cues] [--spans=a-b,c-d]
//        [--wav=<file in the folder, mix.wav>] [--q=named|all|words] [--tag=<name>] [--pad=0.5] [--dry]
//
// --cues: a slice round every story sound (each cue of mix-report.json that is meaningful and not a line), from --pad
//   seconds before it to --pad after it; slices that touch are merged. --spans adds slices by hand (seconds).
// Only the audio slices and the question go to OpenRouter, never the cues' words: the listener names what it hears
// unprompted. Four requests at a time. --dry cuts the slices and writes the page without sending anything.
// Writes <dir>/listen/<tag>.json and <tag>.md: for each slice, the cues it holds (what the mix means) above what the
// listener heard. Read the .md once.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = k => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const dir = args.find(a => !a.startsWith('--'));
if (!dir) { console.error('usage: soundListen.mjs <sound dir> [--cues] [--spans=a-b,...] [--wav=] [--q=] [--tag=] [--pad=] [--dry]'); process.exit(2); }
const wav = path.join(dir, opt('wav') ?? 'mix.wav'), pad = Number(opt('pad') ?? .5), dry = args.includes('--dry');
const tag = opt('tag') ?? `r${new Date().toISOString().slice(5, 16).replace(/[-:T]/g, '')}`, MODEL = 'google/gemini-3.8-flash';
const Q = {
  named: 'Ignore the speech. List every non-speech sound you hear in this audio clip, in order, with approximate times in seconds from the start of the clip, what you think made each one, and whether it sounds like a real recording or like a synthesizer or a video-game effect.',
  all: 'Describe every sound you hear in this audio clip, in order, with approximate times in seconds from the start of the clip. Besides any speech, name each animal, tool, object or action you can identify, and say for each whether it sounds like a real recording or like a synthesizer or a video-game effect.',
  words: 'Is any word spoken in this audio clip that you can understand? If so, write each word or phrase you understand, with its approximate time in seconds from the start of the clip. If you cannot understand any word, say so.',
};
const qName = opt('q') ?? 'named', q = Q[qName] ?? Q.named;

// the slices
const rep = JSON.parse(readFileSync(path.join(dir, 'mix-report.json'), 'utf8')), END = rep.seconds ?? rep.picture?.end;
let spans = [];
if (args.includes('--cues')) for (const c of rep.cues) if (c.meaningful && c.kind !== 'VOICE')
  spans.push({ from: Math.max(0, c.from - pad), to: Math.min(END, c.to + pad), cues: [c] });
for (const s of (opt('spans') ?? '').split(',').filter(Boolean)) { const [a, b] = s.split('-').map(Number); spans.push({ from: a, to: b, cues: [] }); }
spans.sort((a, b) => a.from - b.from);
const merged = [];
for (const s of spans) { const m = merged.at(-1); if (m && s.from <= m.to) { m.to = Math.max(m.to, s.to); m.cues.push(...s.cues); } else merged.push({ ...s, cues: [...s.cues] }); }
if (!merged.length) { console.error('no slices: give --cues or --spans'); process.exit(2); }
for (const s of merged) s.cues = rep.cues.filter(c => c.meaningful && c.kind !== 'VOICE' && c.from < s.to && c.to > s.from); // a slice by hand too

// the requests
let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
if (!key && !dry && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const usage = async () => { try { return (await (await fetch('https://openrouter.ai/api/v1/key', { headers: H })).json())?.data?.usage ?? null; } catch { return null; } };
const out = path.join(dir, 'listen'); mkdirSync(out, { recursive: true });
const u0 = dry ? null : await usage();
async function hear(s, k) {
  s.file = path.join(out, `${tag}.${k}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', s.from.toFixed(3), '-to', s.to.toFixed(3), '-i', wav, s.file]);
  if (dry) { s.answer = '(dry run: not sent)'; return; }
  const b64 = readFileSync(s.file).toString('base64');
  for (let tries = 0; tries < 3 && !s.answer; tries++) {
    try {
      const r = await (await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: MODEL, messages: [{ role: 'user', content: [{ type: 'text', text: q }, { type: 'input_audio', input_audio: { data: b64, format: 'wav' } }] }], temperature: 0 }) })).json();
      s.answer = r?.choices?.[0]?.message?.content ?? null;
      if (!s.answer) s.error = JSON.stringify(r?.error ?? r).slice(0, 300);
    } catch (e) { s.error = String(e).slice(0, 300); }
  }
}
const queue = merged.map((s, k) => [s, k]);
await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => { while (queue.length) { const [s, k] = queue.shift(); await hear(s, k); } }));
if (!dry) await new Promise(r => setTimeout(r, 15000));
const u1 = dry ? null : await usage(), spent = u0 != null && u1 != null ? +(u1 - u0).toFixed(5) : null;

// the page
const f = v => v.toFixed(2);
const md = [`# The listener on ${path.basename(path.resolve(dir))}/${path.basename(wav)}, round \`${tag}\``, '',
  `${new Date().toISOString()} · ${MODEL} · question \`${qName}\` · ${merged.length} slices · spent ${spent ?? '?'} USD.`,
  'Times in "Heard" are from the start of each slice.', ''];
merged.forEach((s, k) => {
  md.push(`## ${k + 1} · ${f(s.from)}-${f(s.to)} s`, '');
  for (const c of s.cues) md.push(`- **Meant** at ${f(c.from)} (+${f(c.from - s.from)} in the slice): ${c.what ?? c.id ?? c.recipe}`);
  if (!s.cues.length) md.push('- **Meant:** (a slice given by hand)');
  md.push('', `**Heard:** ${s.answer ?? `(no answer: ${s.error})`}`, '');
});
writeFileSync(path.join(out, `${tag}.md`), md.join('\n'));
writeFileSync(path.join(out, `${tag}.json`), JSON.stringify({ at: new Date().toISOString(), model: MODEL, q: qName, spent, slices: merged.map(({ from, to, cues, answer, error, file }) => ({ from, to, cues: cues.map(c => c.id ?? c.what), answer, error, file })) }, null, 1));
console.log(`${path.join(out, tag + '.md')}: ${merged.length} slices, ${merged.filter(s => s.answer && !dry).length} answered, spent ${spent ?? '?'} USD`);
