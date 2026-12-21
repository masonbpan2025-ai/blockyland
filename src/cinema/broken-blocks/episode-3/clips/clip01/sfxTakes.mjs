// Clip 1's story sounds the library did not have (P.1-P.2: the old man's breath and steps, the weak knock, the bricks), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip01/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Very quiet, close up in a silent stone room at night: ';
export const CLIP01_SFX = {
  'sfx-e3-breath': { model, prompt: Q + "an old sick man's slow, laboured breathing, dry rasping wheezes in and out with long pauses, bedclothes rustling faintly. No words, no voices, no music." },
  'sfx-e3-steps': { model, prompt: Q + "an old man's slow, unsteady shuffling footsteps in soft slippers on wooden boards, one heavy step every second, a stumble and a pause, cloth dragging. No voices, no music." },
  'sfx-e3-knock': { model, prompt: Q + 'a weak, tired fist knocking on a thick heavy oak door from the inside, three slow feeble thumps with long pauses between, then a faint scrape of a hand sliding down the wood. No voices, no music.' },
  'sfx-e3-bricks': { model, prompt: 'Close Foley in a stone corridor at night: one heavy stone brick set down and scraped into place on a stone floor, a gritty drag and a dull stone thump; then another, then a third, calm and unhurried, about one and a half seconds apart. No voices, no music.' },
  'sfx-e3-shuffle': { model, prompt: Q + 'slow, heavy, shuffling footfalls of a frail elderly person in soft house slippers crossing a wooden floor, a soft scuff and a pause between each step, a cloth hem dragging. No voices, no music.' },
  'sfx-e3-torch': { model, prompt: 'Very quiet: wall torches crackling and guttering in a stone corridor at night, a faint draught, a soft pop of the flame. No voices, no music.' },
  'sfx-e3-slippers': { model, prompt: 'Foley in a stone corridor at night: three men in soft shoes walking slowly and unhurried, a few steps, a pause, the faint rustle of silk robes, one picking up a heavy stone and carrying it. No voices, no music.' },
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
