// Clip 10 story sounds the library did not have (II.2b: Qi's walled rose garden at golden hour, the last cup), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip10/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors in a quiet walled rose garden at golden hour, a little birdsong far off, no music: ';
export const CLIP10_SFX = {
  'sfx-e4-qibirds': { model, prompt: 'A walled rose garden in the warm late afternoon: several songbirds singing and calling softly in the trees, now and then a wing flutter, a faint breeze in leaves, an even loop-able bed with no human sounds, about eight seconds. No words, no music.' },
  'sfx-e4-content': { model, prompt: Q + 'a middle-aged man seated at a wooden table letting out a long slow contented sigh, then a low warm easy chuckle, relaxed and happy, about three seconds. No words, no music.' },
  'sfx-e4-jesslaugh': { model, prompt: Q + 'a woman beside him giving a soft, amused, affectionate laugh through her nose, short and elegant, about two seconds. No words, no music.' },
  'sfx-e4-hughhm': { model, prompt: Q + 'an old man giving one dry, knowing little hum in the throat and a small sly clearing of the throat, deadpan, about two seconds. No words, no music.' },
  'sfx-e4-pour': { model, prompt: Q + 'wine poured from a clay jug into a clay cup on a wooden table: a steady trickling gurgle of liquid filling the cup, then the last drops and a soft clay tick as the jug is set down, about three seconds. No words, no music.' },
  'sfx-e4-claycup': { model, prompt: Q + 'a clay cup full of wine being handed from one hand to another: a soft dull clay clink against fingers, a small slosh, a silk sleeve brushing, about one and a half seconds. No words, no music.' },
  'sfx-e4-gulp': { model, prompt: Q + 'a man drinking deep from a clay cup: three big slow swallows, then a satisfied wet exhale "ahh", then a small cloth rub of a sleeve wiped across the mouth, about four seconds. No words, no music.' },
  'sfx-e4-cupdown': { model, prompt: Q + 'a clay cup set down on a wooden table with a soft hollow knock, then a long slow sleepy, drowsy sigh from a man who is getting heavy-eyed and comfortable, about three seconds. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP10_SFX)) {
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
