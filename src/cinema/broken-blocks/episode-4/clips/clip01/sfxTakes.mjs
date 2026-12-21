// Clip 1's story sounds the library did not have (P.1-P.2 at Five-Deer: the snort, the squelch, the mud, the knee, the breath, the clod), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip01/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Close up, outdoors in steady rain on a muddy farm field, no music: ';
export const CLIP01_SFX = {
  'sfx-e4-snort': { model, prompt: Q + "a grumpy old farmer's snort through his nose, then a short sour grunt and a mutter under his breath without words, about two seconds. No words, no music." },
  'sfx-e4-squelch': { model, prompt: Q + 'one heavy wet SQUELCH of a block of mud and dirt dropped into a wooden bowl, a thick sloppy splat and a soft slump, then a few drops of rain pattering on it. One event only. No voices, no music.' },
  'sfx-e4-mudsteps': { model, prompt: Q + 'a man in worn leather boots taking three or four quick steps through deep wet mud, each a sucking squelch and a splash, cloth swishing. No voices, no music.' },
  'sfx-e4-knee': { model, prompt: Q + 'a man dropping onto one knee in thick wet mud, a soft heavy squelch and a cloth rustle of a long coat, then silence but rain. One event only. No voices, no music.' },
  'sfx-e4-breath': { model, prompt: Q + 'a hungry, humiliated man breathing hard through his teeth, shaking with fury, a low strained exhale and a faint growl in the throat, leather creaking on a clenched fist. No words, no music.' },
  'sfx-e4-clod': { model, prompt: Q + 'a heavy damp clod of earth lifted off a wooden fence rail, a soft wet scrape and a dull thud as it is picked up, then a few crumbs falling. One event only. No voices, no music.' },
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
  for (const [id, t] of Object.entries(CLIP01_SFX)) {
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
