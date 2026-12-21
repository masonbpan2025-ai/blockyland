// Clip 15's story sound the library did not have (III.3, 2026-12-19: the rush), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip15/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP15_SFX = {
  // clip 15's own takes (III.3, the rush: 2026-12-19; a take is used only where its prompt fits): the bank, the charge, the hoglins, the beast over the lens, the dragon's wings, the dismount
  'sfx-e3r-leap': { model, prompt: 'Armoured soldiers leaping down a muddy earth bank onto a grass meadow one after another: boots thudding down hard, mail and shields clanking on each landing, short grunts, then running on across the turf. About 3 seconds. No words, no music.', seconds: 3 },
  'sfx-e3r-charge': { model, prompt: 'Two armies in full charge across a wide grass meadow at dawn: thousands of boots pounding the turf, shields and mail rattling, a rising ragged roar of men shouting war cries without clear words, a far-off war drum. About 6 seconds. No music.', seconds: 6 },
  'sfx-e3r-hoglin': { model, prompt: 'Giant armoured hoglins charging across a grass meadow among running soldiers: heavy pounding hooves, deep furious snorts and grunts, tusks tossing, the thunder of a herd running, men shouting around them. About 4 seconds. No words, no music.', seconds: 4 },
  'sfx-e3r-over': { model, prompt: 'A huge beast passes right over the camera on a battlefield: a rushing whoosh of air, a heavy thud of hooves landing on grass just beyond, a deep snort, then the roar of a battle all around. About 2 seconds. No words, no music.', seconds: 2 },
  'sfx-e3r-wing': { model, prompt: 'A colossal dragon taking wing from a green field: enormous leathery wings beating slow and heavy, a rushing gust of wind that bends the grass, a deep rumbling growl rising into a roar. About 4 seconds. No voices, no music.', seconds: 4 },
  'sfx-e3r-dismount': { model, prompt: 'A big heavy man jumps down off a running beast and lands running on a grass meadow: a heavy thud of boots on turf, a leather rein whipping through the air and a catch, a gold axe slapping into a palm, rapid heavy footsteps. About 2 seconds. No words, no music.', seconds: 2 },
  // round 03 (2026-12-19, the critics' F-15, F-16): the war-drums with a prompt (the old sfx-c15r10-wardrums had none and is no longer used), a landing and a catch that match what is on screen
  'sfx-e3r-wardrums': { model, prompt: 'Chu\'s war drums beating behind a river levee at dawn, heard from the meadow below: a steady, slow, deep beat of big drums, far and heavy, with a faint murmur of a huge crowd and wind over grass. Drums only, no horns, no shouting, no melody. About 12 seconds, steady and even.' },
  'sfx-e3r-land': { model, prompt: 'A huge heavy man jumps off a running beast and lands on a grass meadow: a heavy thud of boots on turf, a grunt, torn grass, then he breaks into a run with pounding heavy footsteps. About 2 seconds. No music, no words.' },
  'sfx-e3r-catch': { model, prompt: 'A leather rein is flung through the air and caught with a firm slap in a gloved hand; a horse snorts and its hooves trot alongside, a metal bit jingles. About 1.5 seconds. No music, no words.' },
  'sfx-e3r-din': { model, prompt: 'The far din of a great battle beginning on a wide grass meadow beside a river: distant shouting of thousands of men, war horns and drums, mail and shields clashing far off, wind. No close voices, no words. About 8 seconds, steady.', seconds: 8 },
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
  for (const [id, t] of Object.entries(CLIP15_SFX)) {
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
