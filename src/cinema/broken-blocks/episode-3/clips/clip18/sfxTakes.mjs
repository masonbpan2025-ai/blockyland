// Clip 18's story sound the library did not have (III.4 second half, 2026-12-19: Corin's sword flourish, Luvale's shield wall at the run and into Chu's flank, Haldor's horse rearing,
// Qi's cavalry pushing off into the gallop), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 14's) into public/cinema-broken-e3/sfx/<id>.wav, with
// sfx-manifest.json beside it. Only the prompt is sent. Every id is new (never an overwrite).
//   node src/cinema/broken-blocks/episode-3/clips/clip18/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP18_SFX = {
  'sfx-e3k-flourish': { model, prompt: 'A steel sword swung fast through the air in a flourish by a soldier on an open grass meadow, close by: two quick sharp whooshes, one after the other, and a light metallic ring of the blade. About 1 second. No voices, no music.', seconds: 1 },
  'sfx-e3k-wallrun': { model, prompt: 'A wall of armoured soldiers with wooden shields charging at a run across a dry grass meadow in the morning: many boots pounding on turf, wooden shields and mail rattling in rhythm, a deep rising battle shout from the men without clear words. About 3 seconds. No music.', seconds: 3 },
  'sfx-e3k-wallhit': { model, prompt: 'A running wall of wooden shields slamming into the side of a line of fighting soldiers on a grass meadow: a heavy crash of oak boards on bodies and shields, men grunting and shouting, swords clanging, boots skidding on turf. About 3 seconds. No music.', seconds: 3 },
  'sfx-e3k-rear': { model, prompt: 'A big armoured warhorse rearing up in fright on a grass battlefield: a shrill loud whinny and a snort, hooves pawing the air, metal barding plates and harness jingling, then the front hooves thudding back down onto turf. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3k-gallop': { model, prompt: 'A troop of heavy armoured cavalry pushing off together and thundering into a full gallop across a grass meadow: a rising drumroll of many hooves on turf, metal barding and harness jingling, horses snorting, riders shouting a war cry. About 4 seconds. No music.', seconds: 4 },
  'sfx-e3k-fourrun': { model, prompt: 'Four soldiers sprinting past close by across a grass meadow on a battlefield toward a huge beast: pounding boots on turf, mail and buckles jingling, ragged fierce battle cries and shouts from each of them, running on away. No music.' },   // (round 02, Gemini F-03: the four at the dragon, not the shield wall\'s take)
  // (B-18, 2026-12-20: Chu sees Luvale's wall coming at its flank)
  'sfx-e3k-chualarm': { model, prompt: 'Soldiers in a crowded battle line suddenly crying out in alarm as an enemy shield wall charges at them from the side: three or four sharp startled wordless shouts from different men, one breaking into a frightened yell, a sharp gasp, outdoors on a meadow, about one and a half seconds. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP18_SFX)) {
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
