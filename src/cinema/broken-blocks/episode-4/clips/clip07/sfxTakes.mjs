// Clip 7 story sounds the library did not have (II.1a: the old duke's chamber at night, the garden), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip07/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Indoors in a quiet stone chamber at night, no music: ';
export const CLIP07_SFX = {
  'sfx-e4-slippers': { model, prompt: Q + 'a woman in soft slippers and a long silk gown walking slowly on a stone floor toward a seated old man: four or five soft unhurried steps, the swish of heavy silk, then a halt and a small rustle of cloth as she stops, about four seconds. No words, no music.' },
  'sfx-e4-fire': { model, prompt: Q + 'a brazier of burning logs crackling steadily and softly, small pops and a low warm hiss, an even loop-able bed with no big events, about eight seconds. No words, no music.' },
  'sfx-e4-logsettle': { model, prompt: Q + 'one burning log shifting and settling in a brazier with a soft crunch and a short spray of crackling sparks, then the fire crackling on, about three seconds. No words, no music.' },
  'sfx-e4-exhale': { model, prompt: Q + 'an old man seated in a chair, listening, drawing one slow heavy breath through his nose and letting it out in a long low exhale, ending in a short deep displeased grunt in the throat, without words, about three seconds. No words, no music.' },
  'sfx-e4-laugh': { model, prompt: 'Outdoors in a quiet walled garden at night with faint crickets, no music: three or four men laughing low and easily together, relaxed warm chuckles that rise a little and fade, a gentle clap on a shoulder, about five seconds. No words, no music.' },
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
  const OUT = path.join(ROOT, 'public/cinema-broken-e4/sfx'); mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force');
  let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
  if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
  if (!key) throw new Error('Set OPEN_ROUTER_API');
  const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const mfile = path.join(OUT, '..', 'sfx-manifest.json'), manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
  for (const [id, t] of Object.entries(CLIP07_SFX)) {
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
    writeFileSync(mfile, JSON.stringify(manifest, null, 1)); console.log(`${id}: ${manifest[id].seconds} s`);
  }
}
