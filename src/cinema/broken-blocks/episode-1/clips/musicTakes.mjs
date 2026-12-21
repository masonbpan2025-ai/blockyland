// The Age of Broken Blocks, episode 1: the music trial's takes (2026-12-03, EP/sound/clip01/MUSIC-TRIAL.md). Each take
// is one request to a music model on OpenRouter with a prompt from clips/musicPrompts.js (only the prompt and the
// model's settings are sent), saved as it came into EP/sound/clip01/music-trial/raw/<id>.mp3 (out of git), with
// raw/manifest.json: the request (model, prompt key, seed), the cost OpenRouter reports, the length, and what a
// listening model (google/gemini-3.8-flash) heard, section by section.
//   node src/cinema/broken-blocks/episode-1/clips/musicTakes.mjs [id ...] [--force] [--no-judge]
// Lyria 3 (clip and pro): POST /api/v1/chat/completions { model, messages, modalities: ['audio'], seed, stream: true }
//   (audio output needs stream: true); the audio arrives base64 in choices[0].delta.audio.data (an MP3, 44.1 kHz).
// Seed Audio 1.5: POST /api/v1/audio/speech { model, input, response_format: 'mp3' } with no voice (a named voice reads
//   the prompt aloud).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MUSIC_PROMPTS } from './musicPrompts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const OUT = path.join(ROOT, 'outputs/broken-blocks/episode 1 - Ashes of the Oath/sound/clip01/music-trial/raw'); mkdirSync(OUT, { recursive: true });
export const TAKES = {
  'lyriaClip-s7-a': { model: 'google/lyria-3-clip-preview', prompt: 'lyriaClip', seed: 7 },
  'lyriaClip-s7-b': { model: 'google/lyria-3-clip-preview', prompt: 'lyriaClip', seed: 7 }, // the same seed again: is it the same music?
  'lyriaClip-s8': { model: 'google/lyria-3-clip-preview', prompt: 'lyriaClip', seed: 8 },
  'lyriaPro-s7': { model: 'google/lyria-3-pro-preview', prompt: 'lyriaPro', seed: 7 },
  'lyriaPro-s8': { model: 'google/lyria-3-pro-preview', prompt: 'lyriaPro', seed: 8 },
  'seedAudio-a': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'seedAudio', api: 'speech' },
  'seedAudio-b': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'seedAudio', api: 'speech' },
};
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force'), JUDGE = !args.includes('--no-judge');
let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
if (!key) throw new Error('Set OPEN_ROUTER_API');
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const usage = async () => { try { return (await (await fetch('https://openrouter.ai/api/v1/key', { headers: H })).json())?.data?.usage ?? null; } catch { return null; } };
const mfile = path.join(OUT, 'manifest.json'), manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
const JUDGE_ASK = `This is a piece of instrumental film music. List, as JSON only:
{"instruments":["..."],"vocals":false,"choir":false,"synth_or_electronic":false,"sound_effects":false,"tempo_bpm":64,"key":"D minor","sections":[{"from":0,"to":13,"what":"..."}],"drum_hits":[25.1],"last_sound_ends":27.0,"loudest_moments":[14.0],"note":"one sentence on how it sounds"}
Times in seconds from the start. "sections": each change of texture or loudness (a swell, the music darkening, strings alone, plucks and drum). "drum_hits": every hit of a drum. Be exact about times.`;

async function judge(id, mp3) {
  const b64 = execFileSync('ffmpeg', ['-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 'wav', '-'], { maxBuffer: 64 << 20 }).toString('base64');
  const r = await (await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: 'google/gemini-3.8-flash', messages: [{ role: 'user', content: [{ type: 'text', text: JUDGE_ASK }, { type: 'input_audio', input_audio: { data: b64, format: 'wav' } }] }] }) })).json();
  const txt = r?.choices?.[0]?.message?.content ?? '';
  try { manifest[id].heard = JSON.parse(txt.replace(/^```json\s*|```\s*$/g, '')); } catch { manifest[id].heard = { raw: txt.slice(0, 600) }; }
  manifest[id].judgeCost = r?.usage?.cost ?? null;
}

const u0 = await usage();
for (const [id, t] of Object.entries(TAKES)) {
  if (only.length && !only.includes(id)) continue;
  const mp3 = path.join(OUT, id + '.mp3');
  if (!FORCE && existsSync(mp3) && manifest[id]) {
    if (JUDGE && !manifest[id].heard) { await judge(id, mp3); writeFileSync(mfile, JSON.stringify(manifest, null, 1)); console.log(`${id}: judged`, JSON.stringify(manifest[id].heard).slice(0, 600)); }
    else console.log(`${id}: kept`);
    continue;
  }
  const prompt = MUSIC_PROMPTS[t.prompt]; let buf = null, cost = null, note = '';
  for (let attempt = 0; attempt < 3 && !buf; attempt++) {
    if (t.api === 'speech') {
      const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify({ model: t.model, input: prompt, response_format: 'mp3' }) });
      if (!res.ok) { note = `${res.status} ${(await res.text()).slice(0, 200)}`; console.log(`${id}: ${note}`); await new Promise(r => setTimeout(r, 5000)); continue; }
      buf = Buffer.from(await res.arrayBuffer());
    } else {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: t.model, messages: [{ role: 'user', content: prompt }], modalities: ['audio'], seed: t.seed, stream: true }) });
      if (!res.ok) { note = `${res.status} ${(await res.text()).slice(0, 200)}`; console.log(`${id}: ${note}`); await new Promise(r => setTimeout(r, 5000)); continue; }
      let b64 = '', text = '';
      for (const l of (await res.text()).split('\n')) {
        if (!l.startsWith('data: {')) continue; const j = JSON.parse(l.slice(6)), d = j.choices?.[0]?.delta;
        if (d?.audio?.data) b64 += d.audio.data; if (d?.content) text += d.content; if (j.usage?.cost != null) cost = j.usage.cost;
      }
      if (b64) buf = Buffer.from(b64, 'base64'); else { note = `no audio; text: ${text.slice(0, 200)}`; console.log(`${id}: ${note}`); }
      if (text) note = text.slice(0, 300);
    }
  }
  if (!buf) continue;
  writeFileSync(mp3, buf);
  const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=sample_rate,channels', '-of', 'json', mp3]).toString();
  const p = JSON.parse(probe);
  manifest[id] = { model: t.model, prompt: t.prompt, seed: t.seed ?? null, seconds: +(+p.format.duration).toFixed(3), sampleRate: +p.streams[0].sample_rate, channels: p.streams[0].channels, cost, note, made: new Date().toISOString() };
  if (JUDGE) await judge(id, mp3);
  writeFileSync(mfile, JSON.stringify(manifest, null, 1));
  console.log(`${id}: ${manifest[id].seconds} s, $${cost}`, JSON.stringify(manifest[id].heard ?? {}).slice(0, 600));
}
await new Promise(r => setTimeout(r, 30000)); // the key's usage is counted a little after the request
const u1 = await usage();
if (u0 != null && u1 != null) console.log(`spent $${(u1 - u0).toFixed(5)} (the key's counter, ${u0} -> ${u1})`);
