// Clip 12 story sounds the library did not have (II.2d: Cairnhold's bathhouse, the bucket, the shutter, the town gate), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip12/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'No music, no words: ';
export const CLIP12_SFX = {
  'sfx-e4-bathamb': { model, prompt: Q + 'inside a quiet wooden bathhouse in the daytime: warm water lapping gently against a pool, a few slow drips echoing from the rafters, a faint hush of a town far outside, an even loop-able bed with no big events, about eight seconds.' },
  'sfx-e4-bathslosh': { model, prompt: Q + 'a man standing waist-deep in a wooden bathhouse pool, scooping water over his shoulders and rubbing his arms, soft sloshing, trickling and dripping, relaxed, about four seconds.' },
  'sfx-e4-bucketwhoosh': { model, prompt: Q + 'a heavy wooden bucket full of water swung overarm and thrown through the air: a short, low rushing whoosh with a little water slop inside it, about one second.' },
  'sfx-e4-bucketsplash': { model, prompt: Q + 'a whole bucket of water hitting a person in the face and the wall behind: one hard wet slap and a big splash with water spattering and running down, about two seconds.' },
  'sfx-e4-squeal': { model, prompt: Q + 'a petty grown man shrieking a high startled squeal like a scalded piglet, then a spluttering gasp and a wet cough, no words, about two seconds.' },
  'sfx-e4-shutterbang': { model, prompt: Q + 'a wooden window shutter slammed shut with a hard bang and a quick rattle of its hinges, then a few small drips, about two seconds.' },
  'sfx-e4-gateslam': { model, prompt: Q + 'two huge oak town-gate doors swung shut together and slammed with a deep boom, a clatter of the bar and a rattle of iron fittings, dust settling, about three seconds.' },
  'sfx-e4-streetsteps': { model, prompt: Q + 'a man in worn leather sandals striding briskly and firmly on packed dirt, eight steady steps, a faint jingle of a belt, a distant town street with a dog barking far off, about five seconds.' },
  'sfx-e4-creak': { model, prompt: Q + 'a small wooden shutter creaking open a few centimetres outside a bathhouse wall, then a stifled little giggle behind it, a man trying not to laugh, about two seconds.' },
  'sfx-e4-bucketlift': { model, prompt: Q + 'a heavy wooden bucket full of water lifted off a plank floor by its rope handle: a dull wooden scrape, the rope creaking, water slopping inside, about two seconds.' },
  'sfx-e4-townday': { model, prompt: 'A small walled town street on a bright day: far-off voices and a hammer, a cart creaking, doves and sparrows, a light breeze, an even loop-able bed with no loud events, about eight seconds. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP12_SFX)) {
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
