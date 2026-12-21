// // Clip 30's story sounds the library did not have (the cakes, the watch-bell, the dispatches in the fire, the village burning, the charge, the fall), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav. Only the prompt is sent.
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip30/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP30_SFX = {
  'sfx-e3-cakes': { model, prompt: 'Six seconds in a big marble hall: a tall tower of sponge cakes being built, plates and trays clinking, the soft thump of one more cake being set down on top, a tiny wobble, a proud gasp of a crowd; no voices, no music' },
  'sfx-e3-bell': { model, prompt: 'Five seconds on a windswept frontier watchtower: a heavy bronze bell lifted off its iron hook with a dull clang and a creak of the beam, wind whistling through timber, a distant rattle; no voices, no music' },
  'sfx-e3-paperfire': { model, prompt: 'Five seconds by a stone fireplace: a stack of parchment letters tossed into a crackling fire, the paper curling and catching with a whoosh, logs popping, a warm fire roar; no voices, no music' },
  'sfx-e3-villagefire': { model, prompt: 'Six seconds: a wooden village burning, a roaring fire, roofs crackling and beams groaning and cracking, sparks, distant shouting without words, a low rumble of wind; no voices, no music' },
  'sfx-e3-charge': { model, prompt: 'Six seconds in a marble hall: a man in a wooden pumpkin helmet running slowly in dramatic slow motion, stretched deep drums and a warped slow trumpet blare, boots thudding heavily and stretched out, a comic heroic air; no voices' },
  'sfx-e3-fall': { model, prompt: 'Five seconds in a marble hall: a man collapsing dramatically onto a carpeted floor with a heavy thump, a wooden pumpkin helmet rolling and rattling away on the stone, a comic groan, then quiet; no voices, no music' },
};


if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
  const OUT = path.join(ROOT, 'public/cinema-broken-e3/sfx'); mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force');
  let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
  if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
  if (!key) throw new Error('Set OPEN_ROUTER_API');
  const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const mfile = path.join(OUT, '..', 'sfx-manifest.json'), manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
  for (const [id, t] of Object.entries(CLIP30_SFX)) {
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
