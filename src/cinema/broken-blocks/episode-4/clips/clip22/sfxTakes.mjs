// Clip 22 story sounds the library did not have (III.2b: East-Hollow's square and hall), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
// (ByteDance Seed Audio 1.5, as episode 3's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-4/clips/clip22/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP22_SFX = {
  'sfx-e22-hoovestone': { model, prompt: 'A troop of six horses galloping hard across a paved stone town square and coming closer: loud iron-shod hooves clattering and ringing on cobblestones, harness jingling, a rider shouting once, no music, about five seconds.' },
  'sfx-e22-thud': { model, prompt: 'A man in leather armour knocked flat on a stone pavement: a heavy dull body thud, a wooden shield clattering down beside him on the stones, a short pained grunt, no music, about two seconds.' },
  'sfx-e22-rear': { model, prompt: 'A warhorse pulled up hard rearing on its hind legs: a loud ringing whinny, front hooves pawing the air, then both coming down with a heavy clop on stone, a snort, no music, about three seconds.' },
  'sfx-e22-banner': { model, prompt: 'A tall wooden banner pole wrenched over and torn down: the wood creaking and cracking at its base, heavy cloth ripping and flapping as it falls, then the pole crashing flat onto hard ground with a wooden clatter, no voices, no music, about three seconds.' },
  'sfx-e22-trumpets': { model, prompt: 'Ancient imperial bronze trumpets and long horns sounding a short regal fanfare in the open air of a courtyard, proud and bright, a little rough like old bronze, echoing off stone walls, no drums, no voices, about four seconds.' },
  'sfx-e22-cheers': { model, prompt: 'A crowd of townspeople outside in a sunlit square bursting into grateful, joyful cheering and clapping, some shouting with relief, heard from a little way off across a courtyard wall, no music, about five seconds.' },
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
  for (const [id, t] of Object.entries(CLIP22_SFX)) {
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
