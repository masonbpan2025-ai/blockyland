// Clip 20's story sound the library did not have (III.5 second part, 2026-12-20: the drum failing in the lead boat, Chu into the shallows and aboard, the boats rowed away, the parry,
// the dismount on the mud spit, the standard planted, the rout from above), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clips 14-18's) into public/cinema-broken-e3/sfx/<id>.wav, with
// sfx-manifest.json beside it. Only the prompt is sent. Every id is new (never an overwrite).
//   node src/cinema/broken-blocks/episode-3/clips/clip20/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP20_SFX = {
  'sfx-e3t-falter': { model, prompt: 'A single big war drum played by one drummer standing in a wooden boat at a river bank, heard close: three steady strong beats, then one flat dull beat, one beat that comes late, one weak tired beat, then silence. Outdoors, water lapping against the boat. About 5 seconds. No voices, no music.', seconds: 5 },
  'sfx-e3t-shallows': { model, prompt: 'Many armoured soldiers running from a muddy river bank into shallow water: heavy splashing footsteps, water churning, men scrambling over the wooden sides of boats, gear clattering, frightened shouting far off with no words. About 6 seconds. No music.', seconds: 6 },
  'sfx-e3t-oars': { model, prompt: 'Several long wooden boats being rowed hard and fast away across a wide river: many oars churning and splashing in quick strokes, oarlocks creaking, water rushing against the hulls, slowly going into the distance. About 8 seconds. No voices, no music.', seconds: 8 },
  'sfx-e3t-clang': { model, prompt: 'One sword parry outdoors: a heavy blade striking another blade and being shoved aside, a bright ringing clang and a short metal scrape. About 1 second. No voices, no music.', seconds: 1 },
  'sfx-e3t-dismount': { model, prompt: 'A warhorse pulled up hard on a muddy river bank, hooves skidding in wet mud, a snort, then an armoured rider dropping from the saddle and landing in the mud with a heavy squelch and a clink of armour. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3t-plant': { model, prompt: 'A heavy wooden banner pole driven down into wet river mud: a deep squelch and thud, then a large cloth banner flapping in a strong wind. About 2 seconds. No voices, no music.', seconds: 2 },
  // (E, 2026-12-22: the Chu man of the parry leaps off the spit into the river, B-24; its splash is at the take's first sound)
  'sfx-e3t-plunge': { model, prompt: 'One armoured man jumping off a high river bank into deep water, heard close: at once a single heavy plunge and a big splash, then water spattering down and bubbling, two quick desperate strokes of swimming. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3t-rout': { model, prompt: 'A broken army fleeing across a wide grassy field toward a river, heard from high above: thousands of running feet, clattering gear, distant panicked shouting with no words, horses neighing. About 4 seconds. No music.', seconds: 4 },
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
  for (const [id, t] of Object.entries(CLIP20_SFX)) {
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
