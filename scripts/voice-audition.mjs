// Voice audition: the same lines of each main character, voiced by several speech models and voices through
// OpenRouter (MiniMax, ElevenLabs, Gemini), beside the film's current recording, on one page to listen and pick from.
// Writes outputs/<theme>/<film>-voices/index.html (opens by double-click) and clips/. Clips already made are kept.
//   node scripts/voice-audition.mjs iron-door            needs OPEN_ROUTER_API (or OPENROUTER_API_KEY)
import { mkdirSync, existsSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { outputDir } from './outputDirs.mjs';

const film = process.argv[2] ?? 'iron-door';
if (film !== 'iron-door') throw new Error('only iron-door has an audition plan so far');
const { LINES, VOICES, ACT } = await import('../src/cinema/ironStory.js');
const AUDIO = 'public/cinema-iron/audio';

let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
// a key saved in the Windows user environment after this shell started
if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
if (!key) throw new Error('Set OPEN_ROUTER_API to an OpenRouter key');

// candidates: [label, model, voice]; MiniMax ids are its own, ElevenLabs and Gemini take premade names
const MM = 'minimax/speech-2.8-hd', EL = 'elevenlabs/eleven-v4', GM = 'google/gemini-3.8-flash-tts', zh = v => 'Chinese (Mandarin)_' + v;
const PLAN = {
  luxixi: { lines: ['l-trouble', 'l-cant-home', 'l-lunch', 'l-protect'], age: 'a ten-year-old Chinese girl',
    cands: [['MiniMax · lovely_girl', MM, 'lovely_girl'], ['MiniMax · Cute_Spirit', MM, zh('Cute_Spirit')], ['ElevenLabs v4 · jessica', EL, 'jessica'], ['Gemini · Leda', GM, 'Leda']] },
  pipilu: { lines: ['both-whoa', 'p-brains', 'p-hand', 'p-smiling'], age: 'a ten-year-old Chinese boy',
    cands: [['MiniMax · cute_boy', MM, 'cute_boy'], ['MiniMax · clever_boy', MM, 'clever_boy'], ['ElevenLabs v4 · harry', EL, 'harry'], ['Gemini · Puck', GM, 'Puck']] },
  oldVine: { lines: ['v-shh', 'v-deep', 'v-ingot', 'v-coming'], age: 'a very old, kind grandfather',
    cands: [['MiniMax · Humorous_Elder', MM, zh('Humorous_Elder')], ['MiniMax · Kind-hearted_Elder', MM, zh('Kind-hearted_Elder')], ['ElevenLabs v4 · bill', EL, 'bill'], ['Gemini · Algenib', GM, 'Algenib']] },
  ironKing: { lines: ['k-who', 'k-strangers', 'k-shut', 'k-thanks'], age: 'a huge, deep-voiced king',
    cands: [['MiniMax · male-qn-badao', MM, 'male-qn-badao'], ['MiniMax · Reliable_Executive', MM, zh('Reliable_Executive')], ['ElevenLabs v4 · george', EL, 'george'], ['Gemini · Alnilam', GM, 'Alnilam']] },
  bull: { lines: ['b-those-two', 'b-plan', 'b-training', 'b-warmup'], age: 'a big, jolly, gruff bull-headed king',
    cands: [['MiniMax · Unrestrained_Young_Man', MM, zh('Unrestrained_Young_Man')], ['MiniMax · Santa_Claus', MM, 'Santa_Claus'], ['ElevenLabs v4 · callum', EL, 'callum'], ['Gemini · Fenrir', GM, 'Fenrir']] },
  nappa: { lines: ['n-great', 'n-tin-cans', 'n-transform', 'n-take-this'], age: 'a huge, dim, loud cartoon brute',
    cands: [['MiniMax · Grinch', MM, 'Grinch'], ['MiniMax · Gentleman', MM, zh('Gentleman')], ['ElevenLabs v4 · adam', EL, 'adam'], ['Gemini · Orus', GM, 'Orus']] },
  narrator: { lines: ['n-doors', 'n-slam', 'n-dinner', 'n-helpers'], age: 'a warm storyteller',
    cands: [['MiniMax · Warm_Girl', MM, zh('Warm_Girl')], ['MiniMax · Sweet_Lady', MM, zh('Sweet_Lady')], ['ElevenLabs v4 · matilda', EL, 'matilda'], ['Gemini · Aoede', GM, 'Aoede']] },
};
// per line: MiniMax emotion (happy sad angry fearful disgusted surprised neutral) and an ElevenLabs tag
const DIR = {
  'l-trouble': ['fearful', 'worried, slow, a small gulp'], 'l-cant-home': ['sad', 'wailing, about to cry'], 'l-lunch': ['neutral', 'deadpan, then hopeful'], 'l-protect': ['neutral', 'soft and sincere'],
  'both-whoa': ['surprised', 'screaming, falling'], 'p-brains': ['angry', 'indignant, cheeky'], 'p-hand': ['fearful', 'straining, squashed, words squeezed out'], 'p-smiling': ['happy', 'delighted, full of wonder'],
  'v-shh': ['fearful', 'urgent creaky whisper'], 'v-deep': ['sad', 'grave and gentle'], 'v-ingot': ['happy', 'innocent, puzzled'], 'v-coming': ['neutral', 'quietly brave'],
  'k-who': ['angry', 'booming, menacing'], 'k-strangers': ['angry', 'angry and hurt'], 'k-shut': ['angry', 'thunderous command'], 'k-thanks': ['sad', 'humble and moved, soft'],
  'b-those-two': ['surprised', 'shocked, choking on food, roaring'], 'b-plan': ['neutral', 'grim, then mischievous'], 'b-training': ['happy', 'big hearty laugh'], 'b-warmup': ['surprised', 'coughing, caught out, then proud'],
  'n-great': ['happy', 'big dumb laugh, gloating'], 'n-tin-cans': ['happy', 'loud villainous laugh'], 'n-transform': ['surprised', 'dumbfounded'], 'n-take-this': ['angry', 'roaring attack shout'],
  'n-doors': ['neutral', 'slow and mysterious'], 'n-slam': ['fearful', 'fast and tense'], 'n-dinner': ['happy', 'amused'], 'n-helpers': ['happy', 'warm, a little moved'],
};
const spoken = s => s.replace(/（[^）]*）/g, '').replace(/["“”]/g, '').trim();

const out = outputDir(`${film}-voices`); mkdirSync(path.join(out, 'clips'), { recursive: true });
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const jobs = [];
for (const [who, p] of Object.entries(PLAN)) for (const id of p.lines) {
  const line = LINES.find(l => l.id === id); if (!line) throw new Error('no line ' + id);
  const [emotion, tag] = DIR[id], persona = VOICES[who]?.persona ?? who, act = ACT[id] ?? tag;
  for (const [label, model, voice] of p.cands) {
    const body = { model, voice, input: spoken(line.zh), response_format: model === GM ? 'pcm' : 'mp3' };
    if (model === MM) body.emotion = emotion;
    if (model === EL) body.input = `[${tag}] ${body.input}`;
    if (model === GM) body.instructions = `Speak Mandarin Chinese as ${p.age}, voice-acting in a lively Chinese children's cartoon. Character: ${persona}. Direction: ${act}`;
    jobs.push({ who, id, label, model, file: `clips/${who}/${id}__${label.replace(/\W+/g, '_')}.mp3`, body });
  }
}
// the current recording, for comparison
for (const [who, p] of Object.entries(PLAN)) for (const id of p.lines) {
  const f = `clips/${who}/${id}__current.mp3`; mkdirSync(path.join(out, 'clips', who), { recursive: true });
  if (!existsSync(path.join(out, f)) && existsSync(`${AUDIO}/${id}.wav`)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${AUDIO}/${id}.wav`, '-b:a', '128k', path.join(out, f)]);
}
const todo = jobs.filter(j => !existsSync(path.join(out, j.file)));
console.log(`${jobs.length} clips, ${todo.length} to make`);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let gemAt = 0; // Gemini allows new accounts 20 requests a minute
const make = async j => {
  for (let attempt = 0; ; attempt++) {
    if (j.model === GM) { const wait = gemAt - Date.now(); gemAt = Math.max(Date.now(), gemAt) + 3200; if (wait > 0) await sleep(wait); }
    const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify(j.body) });
    if (res.ok) {
      const b = Buffer.from(await res.arrayBuffer()), dst = path.join(out, j.file);
      if (j.model === GM) { const raw = dst.replace(/\.mp3$/, '.pcm'); writeFileSync(raw, b); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw, '-b:a', '128k', dst]); rmSync(raw); }
      else writeFileSync(dst, b);
      return console.log('ok  ', j.who.padEnd(9), j.id.padEnd(13), j.label);
    }
    const err = `${res.status} ${(await res.text()).slice(0, 160).replace(/\s+/g, ' ')}`;
    if (attempt < 4 && [408, 429, 500, 502, 503, 504].includes(res.status)) { await sleep(4000 * (attempt + 1)); continue; }
    j.error = err; return console.log('FAIL', j.who, j.id, j.label, err);
  }
};
const q = [...todo]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await make(q.shift()); }));

// pitch of every clip: a child's voice sits around 250-400 Hz, a man's around 85-180 Hz
const clips = [...jobs.map(j => j.file), ...Object.entries(PLAN).flatMap(([who, p]) => p.lines.map(id => `clips/${who}/${id}__current.mp3`))].filter(f => existsSync(path.join(out, f)));
const py = String.raw`
import sys, json, subprocess, numpy as np
SR = 48000; res = {}
for f in json.load(open(sys.argv[1], encoding='utf8')):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    v = []
    for i in range(0, len(x) - 1536, 960):
        w = x[i:i + 1536] * np.hanning(1536)
        if np.sqrt(np.mean(w ** 2)) < 0.02: continue
        ac = np.correlate(w, w, 'full')[1535:]; lo, hi = SR // 900, SR // 70; lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.3 * ac[0]: v.append(SR / lag)
    res[f] = { 'seconds': round(len(x) / SR, 2), 'pitch': round(float(np.median(v))) if v else None }
print(json.dumps(res))`;
const list = path.join(out, 'clips.json'); writeFileSync(list, JSON.stringify(clips.map(f => path.join(out, f))));
const python = [process.env.PYTHON, 'python3.10', 'python3', 'python'].filter(Boolean).find(p => { try { execFileSync(p, ['-c', 'import numpy'], { stdio: 'ignore' }); return true; } catch { return false; } });
const measured = python ? JSON.parse(execFileSync(python, ['-c', py, list]).toString()) : {};
const m = f => measured[path.join(out, f)] ?? {};

const data = { film, made: new Date().toISOString().slice(0, 16).replace('T', ' '), characters: Object.entries(PLAN).map(([who, p]) => ({
  who, name: (VOICES[who]?.persona ?? who).split(':')[0], persona: VOICES[who]?.persona ?? '', current: `OpenAI gpt-4o-mini-tts · ${VOICES[who]?.oa ?? '?'}`,
  cands: [{ label: 'Current (OpenAI)', model: 'openai/gpt-4o-mini-tts' }, ...p.cands.map(([label, model, voice]) => ({ label, model, voice }))],
  lines: p.lines.map(id => { const l = LINES.find(x => x.id === id); return { id, zh: l.zh, en: l.en, act: ACT[id] ?? '', emotion: DIR[id][0], tag: DIR[id][1],
    takes: [{ file: `clips/${who}/${id}__current.mp3`, ...m(`clips/${who}/${id}__current.mp3`) }, ...jobs.filter(j => j.who === who && j.id === id).map(j => ({ file: j.file, error: j.error, ...m(j.file) }))] }; }),
})) };
const html = readFileSync(path.resolve('scripts/voice-audition.html'), 'utf8').replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
writeFileSync(path.join(out, 'index.html'), html);
console.log('→ ' + path.join(out, 'index.html'));
