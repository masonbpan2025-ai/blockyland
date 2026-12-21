// // Clip 19 story sounds the library did not have (III.1b: the granary, the pack train, the post, the volley, the piglins, the armies), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip17/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'No music, no words: ';
export const CLIP19_SFX = {
  'sfx-e4-granary': { model, prompt: Q + 'two huge wooden granary doors dragged open on dry hinges with a long creak and a heavy wooden thud, then a few wooden chests of grain being lifted and thumped one after another onto the packsaddles of donkeys and llamas, sacks rustling, about five seconds.' },
  'sfx-e4-packwalk': { model, prompt: Q + 'a line of donkeys and llamas walking along a dirt road with wooden chests knocking and creaking on their packsaddles, soft hooves on packed earth, a snort, about six seconds.' },
  'sfx-e4-postcut': { model, prompt: Q + 'a sharp iron blade biting into a thick wooden training post: one clean hard thock of steel in wood with a short ring, then a pause, about two seconds.' },
  'sfx-e4-postchain': { model, prompt: Q + 'four fast sword cuts in a row on a wooden post, each a hard wooden thock with a ring of steel, whooshes between them, about three seconds.' },
  'sfx-e4-volley': { model, prompt: Q + 'a rank of archers loosing arrows one after another not together: bowstrings twanging at different moments, arrows whistling away and thudding into straw targets far off, about six seconds.' },
  'sfx-e4-pigroar': { model, prompt: Q + 'a band of warrior piglins roaring and snorting in fury one after another, not together, deep grunting war cries and a clank of golden axes lifted, about five seconds.' },
  'sfx-e4-armystamp': { model, prompt: Q + 'thousands of soldiers stamping their boots on the ground together in time, a slow heavy rhythmic tread of ranks, the clash and rattle of armour on every beat, growing louder, about four seconds.' },
  'sfx-e4-armyroll': { model, prompt: 'The rolling echo of a vast crowd of soldiers roaring across an open field, a long thunderous cheer dying away with a rattle of weapons, no music, no words, about three seconds.' },
  'sfx-e4-armywait': { model, prompt: 'Three great armies standing drawn up in ranks on open ground: thousands of men shifting their feet, a creak of leather and armour, a banner flapping in the wind, a distant horse snorting, no music, no words, about eight seconds.' },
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
  for (const [id, t] of Object.entries(CLIP19_SFX)) {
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
