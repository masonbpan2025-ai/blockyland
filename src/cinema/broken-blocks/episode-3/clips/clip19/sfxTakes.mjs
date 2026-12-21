// Clip 19's story sound the library did not have (III.5 first half, 2026-12-19: the cut from the saddle, a man bowled by a horse's shoulder, a sword across a board, the kick), recorded once each through
// OpenRouter (ByteDance Seed Audio 1.5, as clip 14's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent. Every id is new (never an overwrite).
//   node src/cinema/broken-blocks/episode-3/clips/clip19/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP19_SFX = {
  'sfx-e3p-ridecut': { model, prompt: 'Outdoors on a grass meadow, dry open air: a rider at the gallop cuts down from the saddle with a heavy sword onto a man braced behind a wooden shield: a hard sharp crack of steel biting wood and mail, a short cry of the man, a heavy body dropping onto turf with a clatter of armour, the horse thundering on. About 2 seconds. No music.', seconds: 2 },
  'sfx-e3p-bowl': { model, prompt: 'Outdoors on a grass meadow: a galloping warhorse\'s shoulder strikes a running man and throws him: a dull heavy thud of flesh and leather armour, a gasp and a shout, the man crashing and sliding on turf, a wooden shield skittering away, hooves pounding past. About 2 seconds. No music.', seconds: 2 },
  'sfx-e3p-swordboard': { model, prompt: 'Outdoors, dry open air, no echo: a heavy iron sword cuts hard across the face of a thick wooden shield: one sharp crack of steel on oak with a short scrape and a creak of the board giving, a grunt of effort. One blow only, about 1.3 seconds. No music.', seconds: 1.3 },
  'sfx-e3p-kick': { model, prompt: 'Outdoors on a grass meadow, dry open air: a soldier\'s heavy boot kicks another man square in the belly: one dull heavy thump, the breath knocked out of him in a harsh gasp and a groan, mail rattling, a boot scuffing turf. One blow, about 1.3 seconds. No voices of words, no music.', seconds: 1.3 },
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
  const OUT = path.join(ROOT, 'public/cinema-broken-e3/sfx'); mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force');
  let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
  if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
  if (!key) throw new Error('Set OPEN_ROUTER_API');
  const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const mfile = path.join(OUT, '..', 'sfx-manifest.json');
  for (const [id, t] of Object.entries(CLIP19_SFX)) {
    if (only.length && !only.includes(id)) continue;
    const manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
    const body = { model: t.model, voice: t.voice, input: t.prompt, response_format: 'mp3' };
    const hash = createHash('sha1').update(JSON.stringify(body)).digest('hex').slice(0, 12), wav = path.join(OUT, id + '.wav');
    if (manifest[id] && existsSync(wav) && !FORCE) { console.log(`${id}: kept (never an overwrite)`); continue; }
    let ok = false;
    for (let attempt = 0; attempt < 4 && !ok; attempt++) {
      const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify(body) });
      if (!res.ok) { console.log(`${id}: ${res.status} ${(await res.text()).slice(0, 200)}`); if (![408, 429, 500, 502, 503, 504].includes(res.status)) break; await new Promise(r => setTimeout(r, 4000 * (attempt + 1))); continue; }
      const raw = wav + '.raw'; writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ar', '48000', '-sample_fmt', 's16', wav]); rmSync(raw); ok = true;
    }
    if (!ok) continue;
    const seconds = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString().trim();
    const m2 = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};   // (re-read just before the write: other clips record too)
    m2[id] = { hash, model: t.model, seconds: +seconds.toFixed(3), made: new Date().toISOString() };
    writeFileSync(mfile, JSON.stringify(m2, null, 1)); console.log(`${id}: ${m2[id].seconds} s`);
  }
}
