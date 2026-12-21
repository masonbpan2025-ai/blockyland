// // Clip 16 story sounds the library did not have (II.4a: Qin's parade ground, the gates, the host, the hand on the shoulder), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip16/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'No music, no words: ';
export const CLIP16_SFX = {
  'sfx-e4-qingate': { model, prompt: Q + 'the huge iron-bound gates of a stone fortress grinding slowly open: deep chains rattling and a heavy groan of metal on stone, then a low boom as they stop, about four seconds.' },
  'sfx-e4-qinwind': { model, prompt: 'A dry desert wind over open badlands, red sand hissing across hard ground, and big cloth banners snapping and flapping steadily in the wind, a leather creak of a flagpole now and then, distant, no music, no words, about eight seconds.' },
  'sfx-e4-qinhost': { model, prompt: Q + 'a very large body of cavalry standing in ranks on dry hard ground: hundreds of horses shifting weight, hooves scraping and stamping, bits jingling, saddle leather creaking, an occasional soft snort, thick and wide, about six seconds.' },
  'sfx-e4-qinblow': { model, prompt: Q + 'a few horses blowing and snorting through their lips close by, a bridle shaking and a horse tossing its head with a jingle of metal and a hoof stamp, about three seconds.' },
  'sfx-e4-qinwalk': { model, prompt: Q + 'a heavy armoured man striding across hard dry sand, plate armour clinking, boots crunching, a cloak swishing, six unhurried steps, about three seconds.' },
  'sfx-e4-shoulder': { model, prompt: Q + 'a heavy gloved hand clasping a shoulder with a firm thump and then patting it twice, a warm, solid slap of leather on a cloak, about two seconds.' },
  'sfx-e4-qintack': { model, prompt: Q + 'riders sitting their horses in a line: leather creaks, stirrups clinking, a bit jingling, a horse stamping once and a rider settling in the saddle, about four seconds.' },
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
  for (const [id, t] of Object.entries(CLIP16_SFX)) {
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
