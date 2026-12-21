// Clip 2's story sound the library did not have (I.1, B-10, 2026-12-18: the ram on the oak, the gate bursting, the host's roar, the garrison loosing from the wall,
// the champion's steps and the arrows in him, his knees, Aaron's slow release, the fall and the axe, the host's laughter, the boards locked, the next arrow nocked),
// recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 3's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it (read
// again just before each write, so another clip's takes written meanwhile are kept). Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip02/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP02_SFX = {
  'sfx-e3a-ram': { model, prompt: 'A heavy iron-headed battering ram on wooden wheels driven into thick oak gates in a howling blizzard: wheels creaking and rumbling forward, then one huge deep booming impact that shudders the timbers, wood groaning, men grunting with effort. About 4 seconds. No words, no music.' },
  'sfx-e3a-burst': { model, prompt: 'Thick oak castle gates bursting inward under a battering ram: an enormous splintering crack as the crossbeam snaps in two, the heavy doors flung open and slamming against stone, splinters showering onto snow, then the wind. About 4 seconds. No voices, no music.' },
  'sfx-e3a-roar': { model, prompt: 'Two hundred savage warriors roaring in triumph in a snowstorm: a great rising war cry of many men, axes banging on wooden shields, the wind howling over it. About 4 seconds. No words, no music.' },
  'sfx-e3a-loose': { model, prompt: 'Archers on a castle wall loosing arrows straight down into a snowstorm: a dozen bowstrings snapping one after another, arrows hissing down, then sharp thuds of arrowheads into wooden shields. About 3 seconds. No voices, no music.' },
  'sfx-e3a-steps': { model, prompt: 'A huge armoured warrior walking slowly and heavily through deep snow: crunching heavy boot steps, iron plates clanking, chain mail jingling, his deep heavy breathing, wind. About 6 seconds. No words, no music.' },
  'sfx-e3a-hits': { model, prompt: 'Arrows striking an armoured giant one after another as he walks: sharp thunks of arrowheads into iron plate and padded leather, a pained grunt after several of them, heavy steps going on in the snow. About 4 seconds. No words, no music.' },
  'sfx-e3a-kneel': { model, prompt: 'A huge armoured man dropping hard to his knees in deep snow with a heavy crunch and a clank of iron, a long pained groan, then struggling back up onto his feet with an angry roar. About 3 seconds. No words, no music.' },
  'sfx-e3a-slow': { model, prompt: 'Slow motion: a single bowstring released, the twang stretched deep and long, a lone arrow flying with a low drawn-out whistling whoosh, a slow deep heartbeat under it. About 3 seconds. No voices, no music.' },
  'sfx-e3a-fall': { model, prompt: 'A huge armoured warrior struck in the chest by an arrow: a sharp thunk, a choked gasp, he falls backwards heavily into deep snow with a crash of iron plates, his heavy axe spinning through the air and landing in the snow with a dull thud; then only the wind. About 4 seconds. No words, no music.' },
  'sfx-e3a-laugh': { model, prompt: 'A crowd of rough warriors laughing and jeering together in a snowstorm: mocking hoots and coarse laughter rolling through the crowd, axes banging on wooden shields, the wind. About 4 seconds. No words, no music.' },
  'sfx-e3a-lock': { model, prompt: 'Three soldiers raising heavy wooden shields and locking them edge to edge: wooden boards knocking and scraping together, a solid clack, mail rattling, boots stamping once in snow. About 2 seconds. No voices, no music.' },
  'sfx-e3a-nock': { model, prompt: 'An archer drawing one arrow from a leather quiver and fitting it to his bowstring, close up: a soft rattle of arrow shafts, the slide of the shaft, a small click of the nock on the string, the bow creaking softly. About 2 seconds. No voices, no music.' },
  // (round 02, 2026-12-19, COMMON "A take is used only where its prompt fits": the borrowed takes whose prompts were another place or action, replaced)
  'sfx-e3a-storm': { model, prompt: 'Field recording at night outdoors beside a burnt stone castle wall in a blizzard: a hard cold wind with driven snow hissing over stone, gusts rising and falling, and close under it the low crackle and tick of embers still glowing in charred timber. About 8 seconds. No voices, no music.' },
  'sfx-e3a-draw1': { model, prompt: 'One archer drawing a single longbow outdoors in a cold wind, close: the wooden bow creaking as it bends, the string stretching taut, a breath held at full draw. About 1.5 seconds. No voices, no music.' },
  'sfx-e3a-boardhit': { model, prompt: 'Outdoors at night in a snowstorm, close: a single arrow driving into a heavy wooden shield held up by a man: one hard wooden thunk and a short quivering buzz of the shaft, then only the wind. One hit only, about 1.5 seconds. No voices, no music.' },
  'sfx-e3a-snowhits': { model, prompt: 'Outdoors at night in a snowstorm: four arrows dropping steeply into deep snow a few paces away, one after another at uneven moments, each a faint hiss and a soft muffled thump into the snow, wind. About two seconds. No voices, no music.' },
  'sfx-e3a-shift': { model, prompt: 'Close, outdoors in snow: a man in mail and leather shifting behind a heavy wooden shield stuck with arrows, mail rattling softly, leather creaking, the shield knocking once, his boots crunching in the snow, wind. About 1.5 seconds. No voices, no music.' },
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
    const fresh = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {}; fresh[id] = manifest[id];
    writeFileSync(mfile, JSON.stringify(fresh, null, 1)); console.log(`${id}: ${manifest[id].seconds} s`);
  }
}
