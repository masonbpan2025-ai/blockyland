// Clip 6's story sounds the library did not have (I.2d at the Redwater: the bow drawn and loosed on the far bank, the THWACK in Sorin's thigh, the
// horse's sliding stop, the two horses galloping away, an arrow hissing past and into the turf), recorded once each through OpenRouter (ByteDance Seed
// Audio 1.5, as clips 3-5's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent. (Clip 5's sfxTakes.mjs,
// its takes table changed; every take a new id.)
//   node src/cinema/broken-blocks/episode-4/clips/clip06/sfxTakes.mjs [id ...]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors on a wide grassy river flat on a grey, windy winter day, no music: ';
export const CLIP06_SFX = {
  'sfx-e6-bow': { model, prompt: Q + 'one archer close by draws a big wooden war bow: the creak of the bending wood and the string stretching for one second, a held breath, then the sharp twang and thrum of the release as the arrow leaves. About two seconds. No words, no music.' },
  'sfx-e6-thwack': { model, prompt: Q + 'an arrow arriving fast and striking a man in the leg: a short whistle, then one hard, wet THWACK of the arrow punching through cloth into flesh, the shaft quivering. About one second. No words, no music.' },
  'sfx-e6-skid': { model, prompt: Q + 'two horses galloping up and pulling up hard on wet grass: hooves thundering, then a skidding slide of hooves tearing through turf, a loud snort and a whinny, harness jingling as they stand blowing. About three seconds. No words, no music.' },
  'sfx-e6-gallop': { model, prompt: Q + 'two horses breaking from a standstill into a full gallop and racing away together across wet grass: heavy hoofbeats speeding up, harness and saddle leather creaking and jingling, the horses blowing hard. About six seconds. No words, no music.' },
  'sfx-e6-whiz': { model, prompt: Q + 'a single arrow hissing past very close at great speed, a sharp rising and falling whistle, then a dull THUNK as it drives into soft turf and the shaft quivers with a short wooden buzz. About one and a half seconds. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP06_SFX)) {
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
