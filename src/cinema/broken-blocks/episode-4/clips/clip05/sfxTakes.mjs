// Clip 5's story sounds the library did not have (I.2c at the Redwater: the BOOM's charge, the lines meeting, blade on board, the bash, the rout),
// recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clips 3-4's) into public/cinema-broken-e4/sfx/<id>.wav, with sfx-manifest.json
// beside it. Only the prompt is sent. (Clip 4's sfxTakes.mjs, its takes table changed; every take a new id.)
//   node src/cinema/broken-blocks/episode-4/clips/clip05/sfxTakes.mjs [id ...]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
const Q = 'Outdoors on a wide grassy river flat on a grey, windy winter day, no music: ';
export const CLIP05_SFX = {
  'sfx-e5-charge': { model, prompt: Q + 'a host of several hundred soldiers breaking into a charge all at once: a great rising roar of wordless war cries, hundreds of boots pounding the wet ground faster and faster, wooden shields and mail rattling. About six seconds. No words, no music.' },
  'sfx-e5-sorcry': { model, prompt: Q + 'a small company of about eighty soldiers running forward to meet an enemy: their own thinner wordless battle cry, boots thudding on grass, shields knocking. About four seconds. No words, no music.' },
  'sfx-e5-clash': { model, prompt: Q + 'two lines of soldiers with swords and wooden shields crashing into each other at a run: one great crash of shields on shields and bodies, then steel ringing on steel and on wood all along the line, grunts and shouts without words. About five seconds. No music.' },
  'sfx-e5-board': { model, prompt: Q + 'one heavy sword blow landing on a wooden round shield held up close: a hard deep wooden thock with a ring of the steel blade, a short grunt without words. One event only. No music.' },
  'sfx-e5-cut': { model, prompt: Q + 'a sword swung hard through the air close by: a sharp whoosh, then a second sword cutting through a padded cloth coat with a dull slash and a gasp without words. About one second. No music.' },
  'sfx-e5-bash': { model, prompt: Q + 'a soldier slamming the face of his wooden round shield into another man: one heavy hollow wooden thump with a clink of mail and a winded grunt without words. One event only. No music.' },
  'sfx-e5-rout': { model, prompt: Q + 'a line of soldiers breaking and fleeing in panic: frightened wordless shouts, boots running hard on wet grass away from a battle, a shield dropped, and behind them the din of swords on shields going on. About six seconds. No words, no music.' },
  // round 02 (the lead's point 5): the runners past the knoll, each his own voice, wordless
  'sfx-e5-cry1': { model, prompt: Q + 'one young soldier running for his life away from a battle, alone and close: two short frightened wordless shouts, "Haa! Haaah!", breathless, his boots pounding the wet grass. About two seconds. No words, no music.' },
  'sfx-e5-cry2': { model, prompt: Q + 'one older soldier with a deep hoarse voice running hard away from a battle, close: a ragged gasping groan and heavy panting, his mail jingling with each stride. About two seconds. No words, no music.' },
  'sfx-e5-cry3': { model, prompt: Q + 'one soldier sprinting in panic, close: a high strained wordless yell that breaks into gasps, feet thudding on wet grass. About two seconds. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP05_SFX)) {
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
