// A clip's voice audition (ANNOTATED_COMMON.md §10, "Sound"; film/README.md general guideline 14): for each character
// in `AUDITION[clip]` of clips/voices.js, the same short line voiced by two or three OpenRouter speech models and
// voices (a crowd: several voices layered), beside the earlier recording when there is one; each take trimmed and
// measured (length, peak, pitch), then all of a character's takes heard together, blind, by a listening model that
// says what words it hears and scores each against the direction. Writes EP/sound/<clip>/audition/: the takes,
// audition.json and index.html (double-click to listen). Takes already made are kept.
//
//   node src/cinema/broken-blocks/episode-1/clips/voiceAudition.mjs clip01 [character ...] [--no-judge] [--runs=3]
//
// Sends OpenRouter only the line, its direction and the voice's settings (and, to the listening model, the takes).
// The key is read from OPEN_ROUTER_API (or the Windows user environment) and never printed.
import { mkdirSync, existsSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDITION, VOICES, MOODS, GM_STYLE } from './voices.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const args = process.argv.slice(2), [clip, ...only] = args.filter(a => !a.startsWith('--')), JUDGE = !args.includes('--no-judge');
const RUNS = +(args.find(a => a.startsWith('--runs='))?.slice(7) ?? 3); // the listening model's passes: its scores of one take vary by several points from pass to pass, so each take's score is the mean
const plan = AUDITION[clip]; if (!plan) throw new Error(`no audition for ${clip}: ${Object.keys(AUDITION).join(', ')}`);
const OUT = path.join(ROOT, 'outputs/broken-blocks/episode 1 - Ashes of the Oath/sound', clip, 'audition'); mkdirSync(OUT, { recursive: true });
const AUDIO = path.join(ROOT, 'public/cinema-broken-g4/audio');
let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
if (!key) throw new Error('Set OPEN_ROUTER_API');
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const slug = s => s.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '');
const usage = async () => { try { const r = await (await fetch('https://openrouter.ai/api/v1/key', { headers: H })).json(); return r?.data?.usage ?? null; } catch { return null; } };

/** The request for one take: the body each kind of model takes (Gemini: a written direction; ElevenLabs: an inline
 *  tag; others: the words, or Seed Audio's prompt). */
function body(model, voice, text, act, who, extra = {}) {
  if (model.startsWith('google/gemini')) {
    const v = VOICES[who] ?? {};
    const mood = MOODS[SCENE ?? 'qin']; // the character's scene (`scene` in the audition; clip 1's is Qin)
    const instructions = [`Speak English as ${v.gmAge ?? 'the character'}, ${GM_STYLE}`, v.persona && `Character: ${v.persona}`, mood && who !== 'narrator' && `Scene: ${mood}`, `Direction: ${act}`].filter(Boolean).join('\n');
    return { model, voice, input: text, instructions, response_format: 'pcm' };
  }
  if (model.startsWith('elevenlabs/')) return { model, voice, input: `[${extra.tag ?? 'in character'}] ${text}`, response_format: 'mp3' };
  if (extra.prompt) return { model, voice, input: extra.prompt, response_format: 'mp3' };
  if (extra.direct === 'instructions') return { model, voice, input: text, instructions: act, response_format: 'mp3' };
  return { model, voice, input: text, response_format: 'mp3' };
}
async function speak(b, file) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify(b) });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer()), raw = file + '.raw';
      writeFileSync(raw, buf);
      const isPcm = b.response_format === 'pcm' && buf.subarray(0, 4).toString() !== 'RIFF';
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...(isPcm ? ['-f', 's16le', '-ar', '24000', '-ac', '1'] : []), '-i', raw, '-ac', '1', '-ar', '48000', file]);
      rmSync(raw); return null;
    }
    const err = `${res.status} ${(await res.text()).slice(0, 200).replace(/\s+/g, ' ')}`;
    if (attempt < 3 && [408, 429, 500, 502, 503, 504].includes(res.status)) { await sleep(4000 * (attempt + 1)); continue; }
    return err;
  }
}
const python = [process.env.PYTHON, 'python3.10', 'python3', 'python'].filter(Boolean).find(p => { try { execFileSync(p, ['-c', 'import numpy'], { stdio: 'ignore' }); return true; } catch { return false; } });
// trim and level as narrate-claude.mjs does (so takes compare as they would be used); a crowd's takes are layered first
const PY = String.raw`
import sys, json, wave, numpy as np
SR = 48000
def read(f):
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; w.close(); return x
def write(f, x):
    w = wave.open(f, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def trim(x):
    loud = np.where(np.abs(x) > 0.012)[0]
    if not len(loud): return x
    a, b = max(0, loud[0] - int(.03 * SR)), min(len(x), loud[-1] + int(.12 * SR)); x = x[a:b].copy()
    fade = min(int(.01 * SR), len(x) // 4); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    return x / max(1e-6, np.max(np.abs(x))) * 0.89
def pitch(x):
    win, hop, f0 = 1536, 960, []
    for i in range(0, len(x) - win, hop):
        f = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(f ** 2)) < 0.02: continue
        ac = np.correlate(f, f, 'full')[win - 1:]; lo, hi = SR // 450, SR // 70; lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.3 * ac[0]: f0.append(SR / lag)
    return round(float(np.median(f0))) if f0 else None
spec = json.load(open(sys.argv[1], encoding='utf8')); out = {}
for job in spec:
    if job.get('layers'):
        rng = np.random.default_rng(7); parts = []
        for f in job['layers']:
            x = trim(read(f)); r = 2 ** (rng.uniform(-.6, .6) / 12)   # each man a little higher or lower
            x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x).astype(np.float32)
            on = int(np.argmax(np.abs(x) > .3 * np.max(np.abs(x))))  # the syllable's onset: every man on the same beat
            parts.append((int(rng.uniform(0, .03) * SR) - on, x * rng.uniform(.6, 1.0)))
        lead = -min(o for o, x in parts); parts = [(o + lead, x) for o, x in parts]
        n = max(o + len(x) for o, x in parts); mix = np.zeros(n, np.float32)
        for o, x in parts: mix[o:o + len(x)] += x
        write(job['file'], trim(mix))
    else:
        write(job['file'], trim(read(job['file'])))
    x = read(job['file']); rms = float(np.sqrt(np.mean(x ** 2)))
    out[job['file']] = { 'seconds': round(len(x) / SR, 3), 'pitch': pitch(x), 'crest_db': round(float(20 * np.log10(0.89 / max(rms, 1e-6))), 1) }
print(json.dumps(out))`;

const u0 = await usage();
const results = {};
let SCENE = null;
for (const [who, p] of Object.entries(plan)) {
  if (only.length && !only.includes(who)) continue;
  SCENE = p.scene ?? null;
  const dir = path.join(OUT, who); mkdirSync(dir, { recursive: true });
  const takes = [];
  if (p.current && existsSync(path.join(AUDIO, p.current + '.wav'))) {
    const f = path.join(dir, `current__${p.current}.wav`); if (!existsSync(f)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(AUDIO, p.current + '.wav'), f]);
    takes.push({ label: `Current recording (${p.current})`, model: 'google/gemini-3.8-flash-tts', voice: VOICES[who]?.gm, file: f, current: true });
  }
  for (const [label, model, voice, extra = {}] of p.cands) {
    const file = path.join(dir, slug(label) + '.wav'), take = { label, model, voice, file };
    if (!existsSync(file)) {
      if (Array.isArray(voice)) { // a crowd: one take per voice, layered by the measuring step
        take.layers = [];
        for (const v of voice) {
          const f = path.join(dir, slug(label) + '__' + slug(v) + '.wav');
          if (!existsSync(f)) { const err = await speak(body(model, v, p.text, p.act, p.who ?? who, extra), f); if (err) { take.error = `${v}: ${err}`; break; } }
          take.layers.push(f); if (model.startsWith('google/gemini')) await sleep(3200);
        }
      } else { const err = await speak(body(model, voice, p.text, p.act, p.who ?? who, extra), file); if (err) take.error = err; if (model.startsWith('google/gemini')) await sleep(3200); }
      console.log(take.error ? 'FAIL' : 'ok  ', who.padEnd(9), label, take.error ?? '');
    }
    takes.push(take);
  }
  results[who] = { text: p.text, act: p.act, takes };
}
// trim, layer, measure
const todo = Object.values(results).flatMap(r => r.takes).filter(t => !t.error && (existsSync(t.file) || t.layers));
const listFile = path.join(OUT, 'measure.json');
writeFileSync(listFile, JSON.stringify(todo.map(t => ({ file: t.file, layers: t.layers && !existsSync(t.file) ? t.layers : null }))));
const measured = JSON.parse(execFileSync(python, ['-c', PY, listFile]).toString());
for (const t of todo) Object.assign(t, measured[t.file] ?? {});

// the listening model: every take of a character in one request, blind (A, B, C ...), in a shuffled order
async function judge(who, r) {
  const ok = r.takes.filter(t => !t.error && existsSync(t.file));
  const order = ok.map((t, i) => [t, ((i * 7 + 3) % ok.length)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const content = [{ type: 'text', text: `You are a film sound supervisor casting a voice for an epic fantasy film. Listen to each labelled take. They all perform the same thing.\nWhat is spoken: ${r.text}\nThe direction: ${r.act}\nFor each take: write exactly what you hear (words or sounds), and score 1-10 how well it fits the direction and the scene (a voice that is clean, the right weight and length, no wrong or extra words, no artefacts). Then name the best take. Answer only JSON: {"takes":[{"take":"A","heard":"...","voices":1,"score":7,"note":"one sentence"}],"best":"A","why":"one sentence"}` }];
  order.forEach((t, i) => {
    const small = execFileSync('ffmpeg', ['-v', 'error', '-i', t.file, '-ac', '1', '-ar', '16000', '-f', 'wav', '-']);
    content.push({ type: 'text', text: `Take ${String.fromCharCode(65 + i)}:` }, { type: 'input_audio', input_audio: { data: small.toString('base64'), format: 'wav' } });
    t.blind = String.fromCharCode(65 + i);
  });
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: 'google/gemini-3.8-flash', messages: [{ role: 'user', content }], response_format: { type: 'json_object' }, temperature: 0 }) });
  const j = await res.json(), txt = j?.choices?.[0]?.message?.content ?? '';
  try { const v = JSON.parse(txt.replace(/^```json\s*|```\s*$/g, '')); for (const s of v.takes ?? []) { const t = order.find(x => x.blind === s.take); if (t) { (t.scores ??= []).push(s.score); Object.assign(t, { heard: s.heard, voices: s.voices, note: s.note, score: +(t.scores.reduce((a, b) => a + b, 0) / t.scores.length).toFixed(1) }); } } (r.picks ??= []).push(order.find(x => x.blind === v.best)?.label); r.why = v.why; }
  catch { r.judgeError = (j?.error?.message ?? txt).slice(0, 300); }
}
if (JUDGE) for (const [who, r] of Object.entries(results)) {
  for (let k = 0; k < RUNS; k++) await judge(who, r);
  const scored = r.takes.filter(t => t.score != null).sort((a, b) => b.score - a.score); r.best = scored[0]?.label;
  console.log(`judge ${who}: best by mean score = ${r.best ?? '?'}; picks per pass: ${(r.picks ?? []).join(' | ')}`);
}
const u1 = await usage();
const report = { clip, made: new Date().toISOString(), spent: u0 != null && u1 != null ? +(u1 - u0).toFixed(5) : null, judge: JUDGE ? 'google/gemini-3.8-flash' : null, results };
const prev = existsSync(path.join(OUT, 'audition.json')) ? JSON.parse(readFileSync(path.join(OUT, 'audition.json'), 'utf8')) : {};
const merged = { ...prev, ...report, results: { ...(prev.results ?? {}), ...results }, runs: [...(prev.runs ?? []), { made: report.made, who: Object.keys(results), spent: report.spent }] };
writeFileSync(path.join(OUT, 'audition.json'), JSON.stringify(merged, null, 1));
const rel = f => path.relative(OUT, f).replace(/\\/g, '/');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = `<!doctype html><meta charset="utf-8"><title>${clip} voice audition</title><style>body{font:15px system-ui;margin:24px;max-width:1100px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}table{border-collapse:collapse;width:100%}.best{background:#eef8e8}</style>
<h1>${clip}: voice audition</h1><p>Made ${esc(merged.made)}. Spent on OpenRouter in all runs: $${merged.runs.reduce((s, r) => s + (r.spent ?? 0), 0).toFixed(4)}. Scores by ${esc(merged.judge ?? 'nobody')} (listening blind); the user's ears decide.</p>
${Object.entries(merged.results).map(([who, r]) => `<h2>${esc(who)}</h2><p><b>${esc(r.text)}</b> · ${esc(r.act)}</p><p>Listening model's pick: <b>${esc(r.best ?? '-')}</b> ${esc(r.why ?? r.judgeError ?? '')}</p>
<table><tr><th>Take</th><th>Listen</th><th>Length</th><th>Pitch</th><th>Heard</th><th>Voices</th><th>Score (mean of passes)</th><th>Note</th></tr>${r.takes.map(t => `<tr class="${t.label === r.best ? 'best' : ''}"><td>${esc(t.label)}<br><small>${esc(t.model)} · ${esc(Array.isArray(t.voice) ? t.voice.join(', ') : t.voice)}</small></td><td>${t.error ? esc(t.error) : `<audio controls preload="none" src="${esc(rel(t.file))}"></audio>`}</td><td>${t.seconds ?? ''} s</td><td>${t.pitch ?? ''} Hz</td><td>${esc(t.heard)}</td><td>${t.voices ?? ''}</td><td>${t.score ?? ''} <small>${esc((t.scores ?? []).join(', '))}</small></td><td>${esc(t.note)}</td></tr>`).join('')}</table>`).join('')}`;
writeFileSync(path.join(OUT, 'index.html'), html);
console.log(`spent $${report.spent ?? '?'}; -> ${path.join(OUT, 'index.html')}`);
