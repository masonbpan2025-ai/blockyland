// Clip 3's story sound the library did not have (I.2, B-07, 2026-12-18: the horn out of the storm, the horns answering, the host turning, the sunrise, Qi's host, the PING, the boards, the swords), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip03/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP03_SFX = {
  'sfx-e3b-horn': { model, prompt: 'A single enormous war-horn blown far away across a frozen valley in a howling blizzard: one long, deep, earth-shaking low brass blast that swells, holds and fades, echoing off the mountains, then the wind. No voices, no music.' },
  'sfx-e3b-horns': { model, prompt: 'War-horns answering one another across a snowy valley before dawn: a second deep horn, then a dozen horns together, long low brass blasts overlapping and echoing off the mountains, a strong wind blowing. No voices, no music.' },
  'sfx-e3b-turn': { model, prompt: 'Two hundred armed men standing in deep snow turn round together: boots crunching and shuffling in the snow, leather and mail rustling, wooden shields knocking, axes clinking, an uneasy low murmur without words, a blizzard wind. No music.' },
  'sfx-e3b-sunrise': { model, prompt: 'The howl of a blizzard dropping away to a soft breeze as the sun breaks through the clouds: a slow, warm, airy whoosh swelling and opening out, a deep soft rumble rising under it, the hiss of blown snow fading. No voices, no melody.' },
  'sfx-e3b-host': { model, prompt: 'A great army of cavalry and foot standing ready on a snowy field at dawn: horses snorting and pawing the snow, bridles and harness jingling, banners flapping and snapping in the wind, a distant low murmur of many men without words. No music.' },
  'sfx-e3b-ping': { model, prompt: 'One single bright metallic ping: a heavy polished gold belt buckle catching the sun, a crisp high clear ring of struck gold that rings out and decays slowly, in quiet open winter air. No voices, no music.' },
  'sfx-e3b-boards': { model, prompt: 'A long line of men raising wooden shields together: a rippling clatter of oak planks knocking against each other from near to far, leather straps creaking, boots shifting in snow, a few short grunts. No music.' },
  'sfx-e3b-swords': { model, prompt: 'Hundreds of soldiers raise their swords together on an open snowy field: a rolling ring of steel along a line, blades scraping and chiming, then a short deep roar of many men. No music.' },
  'sfx-e3b-sunrise2': { model, prompt: 'Sound effect, about eight seconds: a fierce snowstorm wind slowly dies down to a gentle breeze while a soft, deep, airy whoosh swells up and opens out, like a curtain of cloud parting. Only wind and air. No voices, no music.' },
  'sfx-e3b-host2': { model, prompt: 'Sound effect, about ten seconds, outdoors on a snowy plain: many horses snorting, stamping and pawing at the snow, bridles and harness jingling, flags flapping in a strong wind, the low murmur of a large crowd of soldiers far away. No music.' },
  // round 02 (the critics, 2026-12-18): the story's own sounds under Haldor's two shots, so the 3.55 s between Aaron's line and the PING is never empty
  'sfx-e3d-banner': { model, prompt: 'A large heavy silk war banner snapping and cracking in a strong cold wind, close by: three or four sharp loud flaps of cloth and the creak of its wooden pole. About 2 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3d-saddle': { model, prompt: 'A rider in armour shifting in his saddle, close by: leather creaking, mail rings chinking, a buckle clinking, a warhorse blowing out through its nose once. About 2 seconds. No voices, no music.', seconds: 3 },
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
