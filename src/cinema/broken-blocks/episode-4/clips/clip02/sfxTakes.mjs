// Clip 2's story sounds the library did not have (I.1 at Goldport: the wrestle over the buckle, the yard brawl, the kick, the leap into the saddle, the gallop under the gate), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip02/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors in a sunlit stone palace yard at midday, no music: ';
export const CLIP02_SFX = {
  'sfx-e4-wrestle': { model, prompt: Q + 'two young men straining against each other, tugging and twisting a heavy gold belt buckle between their fists: leather and cloth creaking, boots scraping on paving stones, a metallic scrape and a dull clank of the buckle, short strained grunts without words, about five seconds. No words, no music.' },
  'sfx-e4-yardbrawl': { model, prompt: Q + 'a brawl of young men across a wide stone courtyard: scuffling boots on paving, cloth ripping, bodies shoving, swords clanging against wooden boards and against each other, short furious grunts and yelps without words, echo off palace walls, about seven seconds. No words, no music.' },
  'sfx-e4-kick': { model, prompt: Q + 'a heavy boot kicked into a man\'s chest, a dull thump, then the man thudding flat onto his back on stone paving with the breath knocked out of him, a groan, and a sword clattering away across the stones. One event, about three seconds. No words, no music.' },
  'sfx-e4-mount': { model, prompt: Q + 'a man running up to a saddled horse and vaulting onto it in a hurry: quick boots on stone, a hand slapping the leather saddle, a creak and a scrabble, the horse snorting and stamping, a bridle jingling. No words, no music.' },
  'sfx-e4-gate': { model, prompt: 'Outdoors at a stone city gate, no music: two horses at full gallop clattering through a stone gate archway, the hoofbeats loud and echoing under the arch, then fading away down a dirt road, harness jingling, about six seconds. No voices, no music.' },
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
  for (const [id, t] of Object.entries(CLIP02_SFX)) {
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
