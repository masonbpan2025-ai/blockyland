// Clip 17's story sound the library did not have (III.4, 2026-12-19: the cloth torn off the great drum, its strokes, the corps' drums, the host's swords, the archers at the dragon, the arrows in its
// hide, its fall among the second line, the hoglin in its jaws), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 14's) into public/cinema-broken-e3/sfx/<id>.wav, with
// sfx-manifest.json beside it. Only the prompt is sent. Every id is new (never an overwrite).
//   node src/cinema/broken-blocks/episode-3/clips/clip17/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP17_SFX = {
  'sfx-e3q-cloth': { model, prompt: 'A heavy canvas cover torn off a great war drum on a windy hilltop and flung aside: a hard rip and rush of thick cloth, a loud flap in the wind, the cloth thumping down on the grass. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3q-boom': { model, prompt: 'One single enormous stroke on a great war drum on a hilltop in the morning: a deep thunderous boom that rolls out across a wide river valley below and echoes back, then fades away. Only one stroke. About 3 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3q-drumhit': { model, prompt: 'One single strong stroke on a war drum outdoors on a hilltop, close by: a sharp deep thump of a wooden stick on a taut hide, a short ring of the wooden shell. Only one stroke, then silence. About 1 second. No voices, no music.', seconds: 1 },
  'sfx-e3q-swords': { model, prompt: 'A host of soldiers on a hilltop raising their swords together in the morning wind: a rolling ring and scrape of steel drawn up all along the ranks, then a deep roar of many men answering the war drums. About 3 seconds. No music.', seconds: 3 },
  'sfx-e3q-draw': { model, prompt: 'A rank of archers on a grass meadow drawing longbows in the middle of a battle: bow wood creaking, bowstrings stretched taut, leather gloves creaking, held tension, the din of the battle far off. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3q-loose': { model, prompt: 'Archers on a battlefield loosing their arrows one after another, not together: a crisp bowstring snap and thrum for each, arrows hissing up high into the sky, then the high rushing whistle of a volley climbing away. About 3 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3q-hide': { model, prompt: 'Arrows striking the thick scaly hide of a huge dragon flying overhead: a rapid patter of hard thunks into scale and leather, then the dragon\'s shrieking roar of pain high in the sky and its great wings faltering in a rushing gust. About 3 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3q-swoop': { model, prompt: 'A colossal dragon falling out of the sky low over a line of soldiers on a grass meadow: a howling rush of wind from enormous wings passing just overhead, wooden shields clattering up, men crying out, then a huge earth-shaking crash as it hits the ground, a deep rumble, clods of earth raining down. About 4 seconds. No music.', seconds: 4 },
  'sfx-e3q-hogthrown': { model, prompt: 'A giant armoured hog charging on a battlefield is seized in a dragon\'s jaws: a crunch and a shrill furious squeal, hooves still thrashing in the air, then it is flung away with a whoosh and lands with a heavy thud and tumble on the grass of a meadow. About 3 seconds. No music.', seconds: 3 },
  // (round 03, the lead's fix round: the test's swish and grunt before each blow; one hoglin, not a herd)
  'sfx-e3q-swish': { model, prompt: 'A heavy wooden drum mallet swung hard through the air close by, outdoors: one short low whoosh. Only one swing, then silence. About 1 second. No voices, no music.', seconds: 1 },
  'sfx-e3q-grunt': { model, prompt: 'A strong man close by gives one short deep grunt of effort as he swings a heavy mallet down, outdoors on a windy hilltop: a single hard huh. Only one grunt, then silence. About 1 second. No words, no music.', seconds: 1 },
  'sfx-e3q-hogone': { model, prompt: 'One single giant armoured hog charging alone across a grass meadow in a battle: its heavy hooves pounding nearer, its harsh snorting grunts, the far din of the battle behind. Only one animal. About 2 seconds. No voices, no music.', seconds: 2 },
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
  for (const [id, t] of Object.entries(CLIP17_SFX)) {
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
