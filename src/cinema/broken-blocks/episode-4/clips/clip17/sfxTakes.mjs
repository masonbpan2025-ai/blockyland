// // Clip 17 story sounds the library did not have (II.4b: the wedge, the ford, the rein-in, the emerald), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip17/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'No music, no words: ';
export const CLIP17_SFX = {
  'sfx-e4-wedge': { model, prompt: Q + 'a troop of about twenty horsemen galloping hard in a tight group over dry red desert ground: a thick drumming of hooves, leather, bits jingling and the rush of wind, about five seconds.' },
  'sfx-e4-fordwalk': { model, prompt: Q + 'many horses wading in single file across a shallow river ford: steady heavy splashing of hooves in knee-deep water, gravel crunching under them, bits jingling, an occasional snort, about six seconds.' },
  'sfx-e4-river': { model, prompt: 'A broad slow river flowing on a quiet afternoon: gentle steady water rushing and lapping against a bank, a light breeze over sand, distant birds, no music, no words, about eight seconds.' },
  'sfx-e4-reinin': { model, prompt: Q + 'a horse brought to a halt on a river bank: hooves slowing and scuffing in sand, a bit jingling, a long soft snort and the creak of saddle leather, about three seconds.' },
  'sfx-e4-pouch': { model, prompt: Q + 'a small leather pouch flap opening and a man taking a gem from it with a tiny glassy clink, about one second.' },
  'sfx-e4-gemthrow': { model, prompt: Q + 'an arm swinging overarm in a hard throw: a short low whoosh of cloth and air, then a small thin whistle of a stone flying away, about two seconds.' },
  'sfx-e4-gemsplash': { model, prompt: Q + 'a small stone dropping into deep river water far out: a short sharp plop and splash, droplets pattering on the surface and ripples lapping outward, about two seconds.' },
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
  for (const [id, t] of Object.entries(CLIP17_SFX)) {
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
