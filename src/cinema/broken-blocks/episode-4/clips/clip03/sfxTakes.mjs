// Clip 3's story sounds the library did not have (I.2a at the Redwater: the host wading, the few wading close, the book flipped open, the CLONK on the helmet,
// Sorrel's line waiting), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 1's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json
// beside it. Only the prompt is sent. (Clip 1's sfxTakes.mjs, its takes table changed.)
//   node src/cinema/broken-blocks/episode-4/clips/clip03/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors on the grassy bank of a wide river on a grey, windy winter day, no music: ';
export const CLIP03_SFX = {
  'sfx-e4-wade': { model, prompt: Q + 'a huge army wading waist-deep across the river: hundreds of men pushing slowly through the water, constant heavy splashing and sloshing, mail and armour clinking, wooden shields knocking together, low grunts without words. Continuous, about eight seconds. No music.' },
  'sfx-e4-wadeclose': { model, prompt: Q + 'close up, three soldiers wading waist-deep through cold water straight toward us, heavy slow sloshing strides, water pouring and dripping, mail clinking, a wooden shield held over a head knocking, hard breathing without words. About six seconds. No music.' },
  'sfx-e4-bookflip': { model, prompt: Q + 'a thick old leather-bound book flipped open in a hurry: the heavy cover thumps open and the pages riffle in the wind, then one page is smoothed flat with a hand. One event only. No voices, no music.' },
  'sfx-e4-clonk': { model, prompt: Q + 'one sharp comic CLONK: a heavy leather-bound book smacked down onto a bronze helmet, a hollow metallic bonk with a short ring after it. One event only. No voices, no music.' },
  'sfx-e4-linewait': { model, prompt: Q + 'a small army standing in one long line in a grassy field, waiting nervously: armour creaking, men shifting their feet in the grass, a wooden shield knocking a sword hilt, a cough, a low mutter without words, wind in the grass. About eight seconds. No music.' },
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
  for (const [id, t] of Object.entries(CLIP03_SFX)) {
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
