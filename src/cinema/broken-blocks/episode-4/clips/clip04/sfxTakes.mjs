// Clip 4's story sounds the library did not have (I.2b at the Redwater: Chu's men clambering out of the river up the bank, its line dressing its ranks, the
// captain's shove, a helmet pushed straight), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 3's) into public/cinema-broken-e4/sfx/<id>.wav,
// with sfx-manifest.json beside it. Only the prompt is sent. (Clip 3's sfxTakes.mjs, its takes table changed.)
//   node src/cinema/broken-blocks/episode-4/clips/clip04/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors on the grassy bank of a wide river on a grey, windy winter day, no music: ';
export const CLIP04_SFX = {
  'sfx-e4-climb': { model, prompt: Q + 'a crowd of soaked soldiers clambering out of the river up a steep muddy bank: water pouring off armour and cloth, boots slipping and squelching in the mud, wooden shields knocking together, mail clinking, men bumping into each other, short grunts without words. About seven seconds. No music.' },
  'sfx-e4-dress': { model, prompt: Q + 'a long line of soldiers shuffling into their ranks: wooden shields knocking against each other, mail clinking, boots stamping into place in the wet grass, a shield rim scraping, low grunts without words. About seven seconds. No music.' },
  'sfx-e4-shove': { model, prompt: Q + 'one rough shove: a heavy hand slammed onto a mail-clad back with a thump and a clink of mail, boots stumbling forward two quick steps in wet grass, a startled grunt without words. One event only. No music.' },
  'sfx-e4-helmet': { model, prompt: Q + 'a soldier pushing his steel helmet straight on his head: a short metallic scrape and a light tap of a gloved hand on the metal. One event only. No voices, no music.' },
  // (round 02: the marshal's shout as his sword goes up, the order to the drums; the drummers' walk out to their drums, feet and sticks)
  'sfx-e4-zoshout': { model, prompt: Q + 'a proud war-leader on a standing horse bellowing one short, fierce, wordless shout of command, a deep man\'s voice, "HAAH!", the horse shifting once under him. About one second. No words, no music.' },
  'sfx-e4-drumwalk': { model, prompt: Q + 'four drummers stepping out of a waiting line and walking a few paces to their drums: boots squelching on wet grass, a light jingle of mail, wooden drumsticks clicking together once or twice. About three seconds. No voices, no drumming, no music.' },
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
  for (const [id, t] of Object.entries(CLIP04_SFX)) {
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
