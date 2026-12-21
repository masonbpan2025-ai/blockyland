// // Clip 13 story sounds the library did not have (II.2e: Sorrel's yard, the book, the horses led in, the mount), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip13/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'No music, no words: ';
export const CLIP13_SFX = {
  'sfx-e4-sorrelyard': { model, prompt: 'The paved yard of a small walled city on a bright afternoon: a faint breeze, doves, a distant hammer and muffled townsfolk far off, a horse shifting its weight now and then. An even loop-able bed with no loud events, about eight seconds. No words, no music.' },
  'sfx-e4-bookclose': { model, prompt: Q + 'a thick leather-bound book closed slowly with a dry leather creak and a soft thump of its cover, then tapped twice with a fingertip on the cover, about two seconds.' },
  'sfx-e4-hoovesrank': { model, prompt: Q + 'three horses walking abreast on stone paving, unhurried: the clop of twelve hooves, a faint jingle of bridles and a soft snort, about five seconds.' },
  'sfx-e4-hoovesmany': { model, prompt: Q + 'many horses, about a dozen, walking in ranks over cobbled stone paving: a steady, thick clatter of hooves, leather creaking, bits jingling and an occasional snort, about six seconds.' },
  'sfx-e4-groomclick': { model, prompt: Q + 'a groom clicking his tongue softly to a horse, three gentle clicks, and a low murmured encouraging hum, about two seconds.' },
  'sfx-e4-saddle': { model, prompt: Q + 'a man swinging up into a saddle: a leather creak, the jingle of a stirrup, a soft thud as he settles and a horse snorting and stamping once, about three seconds.' },
  'sfx-e4-horsestand': { model, prompt: Q + 'a horse standing in a yard, shifting its weight with a few hoof scrapes on stone, a soft nicker and the creak of its saddle leather, about four seconds.' },
  'sfx-e4-sorinsmile': { model, prompt: Q + 'a gentle, proud little breath of a laugh from a young man, content and warm, with a soft pleased exhale, about two seconds.' },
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
  for (const [id, t] of Object.entries(CLIP13_SFX)) {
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
