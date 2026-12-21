// The Age of Broken Blocks, episode 1: sounds a sound model makes better than synthesis (birds, gulls, a swamp's frogs),
// recorded once each through OpenRouter (ByteDance Seed Audio 1.5) into public/cinema-broken-g4/sfx/<id>.wav (out of
// git), with sfx/manifest.json (prompt hash, length, what a listening model heard). The clips play them as ambience
// (`take` in clips/sound.js). Only the prompt in SFX_TAKES is sent: nothing else from the repository.
//   node src/cinema/broken-blocks/episode-1/clips/sfxTakes.mjs [id ...] [--force] [--no-judge]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SFX_TAKES } from './sound.js';
import { CLIP07_SFX } from './clip07Sound.js';
import { CLIP12_SFX } from './clip12/sfx.js';
import { CLIP15_SFX } from './clip15/sfx.js';
import { CLIP16_SFX } from './clip16/sfx.js';
import { CLIP17_SFX } from './clip17/sfx.js';
import { CLIP18_SFX } from './clip18/sfx.js';
import { CLIP19_SFX } from './clip19/sfx.js';
import { CLIP20_SFX } from './clip20/sfx.js';
import { CLIP21_SFX } from './clip21/sfx.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const OUT = path.join(ROOT, 'public/cinema-broken-g4/sfx'); mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force'), JUDGE = !args.includes('--no-judge');
let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
if (!key) throw new Error('Set OPEN_ROUTER_API');
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const usage = async () => { try { return (await (await fetch('https://openrouter.ai/api/v1/key', { headers: H })).json())?.data?.usage ?? null; } catch { return null; } };
const mfile = path.join(OUT, 'manifest.json'), manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};

const u0 = await usage();
for (const [id, t] of Object.entries({ ...SFX_TAKES, ...CLIP07_SFX, ...CLIP12_SFX, ...CLIP15_SFX, ...CLIP16_SFX, ...CLIP17_SFX, ...CLIP18_SFX, ...CLIP19_SFX, ...CLIP20_SFX, ...CLIP21_SFX })) {
  if (only.length && !only.includes(id)) continue;
  const body = { model: t.model, voice: t.voice, input: t.prompt, response_format: 'mp3' };
  const hash = createHash('sha1').update(JSON.stringify(body)).digest('hex').slice(0, 12), wav = path.join(OUT, id + '.wav');
  if (!FORCE && manifest[id]?.hash === hash && existsSync(wav)) { console.log(`${id}: kept`); continue; }
  let ok = false;
  for (let attempt = 0; attempt < 4 && !ok; attempt++) {
    const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify(body) });
    if (!res.ok) { console.log(`${id}: ${res.status} ${(await res.text()).slice(0, 200)}`); if (![408, 429, 500, 502, 503, 504].includes(res.status)) break; await new Promise(r => setTimeout(r, 4000 * (attempt + 1))); continue; }
    const raw = wav + '.raw'; writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ar', '48000', '-sample_fmt', 's16', wav]); rmSync(raw); ok = true;
  }
  if (!ok) continue;
  const seconds = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString().trim();
  manifest[id] = { hash, model: t.model, seconds: +seconds.toFixed(3), made: new Date().toISOString() };
  if (JUDGE) {
    // what is in it, second by second: a listening model (google/gemini-3.8-flash), so a take with a voice or music in it is not used
    const b64 = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'wav', '-']).toString('base64');
    const ask = `This is a sound effect recording that was asked for as: "${t.prompt}"\nList what you hear and when (in seconds), say whether any human voice, speech or music is in it, and score 0-10 how well it fits the request. Answer JSON only: {"heard":[{"from":0,"to":1.5,"what":"..."}],"voice":false,"music":false,"score":7,"note":"one sentence"}`;
    const r = await (await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: H, body: JSON.stringify({ model: 'google/gemini-3.8-flash', messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'input_audio', input_audio: { data: b64, format: 'wav' } }] }] }) })).json();
    const txt = r?.choices?.[0]?.message?.content ?? '';
    try { manifest[id].judge = JSON.parse(txt.replace(/^```json\s*|```\s*$/g, '')); } catch { manifest[id].judge = { raw: txt.slice(0, 400) }; }
  }
  writeFileSync(mfile, JSON.stringify(manifest, null, 1));
  console.log(`${id}: ${manifest[id].seconds} s`, JSON.stringify(manifest[id].judge ?? {}));
}
await new Promise(r => setTimeout(r, 20000)); // the key's usage is counted a little after the request
const u1 = await usage();
if (u0 != null && u1 != null) console.log(`spent $${(u1 - u0).toFixed(5)}`);
