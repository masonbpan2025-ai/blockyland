// Clip 14's story sound the library did not have (III.2, 2026-12-19: the glowing arrows, the staff, the bolt, the fire thrown and its blast), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip14/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP14_SFX = {
  // round 02 (the user's rule: a take is used only where its prompt fits): clip 14's own takes where another clip's was recorded for snow, a marble hall, a dog or a bow
  'sfx-e3m-shieldlock': { model, prompt: 'A line of soldiers locking their wooden shields together on a wet grass meadow: oak boards knocking and clacking into one another, leather straps creaking, boots shifting on soft ground, short sharp grunts, a metallic rattle. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3m-boardhit': { model, prompt: 'Glowing magical arrows thudding one after another into wooden shields and an armoured chest: dull hard thunks of arrowheads into oak boards, a crackle of sparks fizzing on each, a hiss, a grunt of pain. About 3 seconds. No words, no music.', seconds: 3 },
  'sfx-e3m-bodyfall': { model, prompt: 'Outdoors on a meadow of wet grass: an armoured man thrown to the ground and landing hard, a heavy thump, iron plates clanging, a slide and scrape across soft turf, a short groan, then quiet. About 2 seconds. No music.', seconds: 2 },
  'sfx-e3m-hush': { model, prompt: 'A sudden deep hush in the middle of a battle, time slowing: all noise falling away to a low muffled drone, a slow deep heartbeat, a faint ringing, a long soft breath. About 3 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3m-greenburn': { model, prompt: 'A magical green fire burning on a grass field after an explosion: a low steady roar of flame, crackling and spitting of burning turf, a faint hiss and sizzle. About 5 seconds. No voices, no music.', seconds: 5 },
  'sfx-e3m-menbreath': { model, prompt: 'Soldiers crouched behind wooden shields breathing hard and fast, mail and leather creaking, a boot scraping on grass, a distant crackle of fire, tense and close. About 3 seconds. No words, no music.', seconds: 3 },
  'sfx-e3m-arrowglow': { model, prompt: 'A volley of magical glowing arrows loosed all at once from a hilltop and climbing into the sky: a crackling electric hiss and shimmer like sparks on each arrow, a rising whistle that bends and falls as they arc over a wide field, a faint eerie chime. About 4 seconds. No voices, no music.' },
  'sfx-e3m-staffcharge': { model, prompt: 'A witch twirls a long wooden staff twice in the air, a fast whoosh of wood cutting wind, then a magical crystal on its tip charges: a rising ringing chime that swells to a bright bursting flare with a crackle of energy. About 3 seconds. No voices, no music.' },
  'sfx-e3m-bolt': { model, prompt: 'A single violent bolt of lightning striking the ground in an open field: a sharp tearing electric crack, a blinding snap, then a deep rolling thunder and the thud of earth torn up, crackling sparks dying away. About 3 seconds. No voices, no music.' },
  'sfx-e3m-fireflight': { model, prompt: 'A huge magical fireball thrown across a wide field: a low roaring rush of flame and wind passing fast, a hissing crackle, a rising whine as it falls. About 2 seconds. No voices, no music.' },
  'sfx-e3m-blast': { model, prompt: 'A magical fireball bursts on the ground among men: a huge deep boom, a bright rushing roar of flame, earth and gravel thrown up and raining down, a long low rumble and crackle of fire afterwards. About 4 seconds. No voices, no music.' },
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
  for (const [id, t] of Object.entries(CLIP14_SFX)) {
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
