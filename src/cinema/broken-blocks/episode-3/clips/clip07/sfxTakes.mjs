// Clip 7's story sound the library did not have (I.4b, 2026-12-18: the hammer's riders coming round, the garrison's roar as it goes out of the gate, the raiders'
// rout, the Qi host's cheer), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 6's) into public/cinema-broken-e3/sfx/<id>.wav, with
// sfx-manifest.json beside it. Only the prompt is sent. Each id is new; nothing is overwritten.
//   node src/cinema/broken-blocks/episode-3/clips/clip07/sfxTakes.mjs [id ...]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP07_SFX = {
  'sfx-e3g-ride': { model, prompt: 'A great body of cavalry thundering across frozen ground, hooves drumming louder as they come round, harness jingling, a war horn blowing twice over them. About 4 seconds. No music.' },
  'sfx-e3g-sally': { model, prompt: 'A small garrison bursts out of a broken town gate with a fierce roar, men shouting as they charge out, boots pounding over snow and timber, shields knocking. About 4 seconds. No music.' },
  'sfx-e3g-rout': { model, prompt: 'A beaten army breaks and flees: panicked shouts, men running away over snow, weapons dropped clattering, horses galloping after them, the cries fading into the distance. About 5 seconds. No music.' },
  'sfx-e3g-cheer': { model, prompt: 'An army cheers its victory on a snowy field at dawn: a long rising roar of many men, weapons beaten on shields, a horn blown long. About 4 seconds. No music.' },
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
  for (const [id, t] of Object.entries(CLIP07_SFX)) {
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
