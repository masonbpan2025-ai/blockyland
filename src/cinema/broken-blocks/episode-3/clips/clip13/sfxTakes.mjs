// Clip 13's story sound the library did not have (III.1, B-10, 2026-12-18: the dragon wading, Chu's men forming on the levee, the staff set down in the mud, the swords brandished), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip13/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP13_SFX = {
  // round 03 (the user's rule: a take is used only where its prompt fits): clip 13's own takes for what other clips' takes were recorded for elsewhere (snow, a marble hall, a sickroom)
  'sfx-e3m-dragonroar': { model, prompt: 'A colossal dragon roaring across a wide river valley at dawn: a huge deep guttural bellow that rises into a long rasping shriek, a rumbling growl in its chest, the echo rolling back off the far bank. About 3 seconds. No voices, no words, no music.', seconds: 3 },
  'sfx-e3m-boatcreak': { model, prompt: 'Outdoors on a misty river at dawn: the slow creak of a wooden boat hull and oar locks, a hanging iron lantern ticking on its wooden pole, small waves slapping the planks. About 6 seconds. No voices, no music.', seconds: 6 },
  'sfx-e3m-hostgrass': { model, prompt: 'Outdoors on a green grass meadow at dawn: a large army standing in ranks, the low murmur of thousands of soldiers, mail and shields clinking, horses snorting and stamping on soft grass, banners flapping in a light wind. No snow. About 8 seconds. No music.', seconds: 8 },
  'sfx-e3m-bowloose': { model, prompt: 'Four archers on a riverbank earth wall loosing arrows one after another, each with a crisp bowstring snap and a hissing arrow flying away, with a faint magical crackle on the arrow. About 2 seconds. No voices, no music.', seconds: 2 },
  'sfx-e3m-rush': { model, prompt: 'A line of armoured soldiers breaking into a run along a muddy earth bank: many boots pounding and splashing on wet earth, mail and shields rattling, a ragged shout from the men without clear words. About 2 seconds. No music.', seconds: 2 },
  'sfx-e3m-oars': { model, prompt: 'Four long wooden boats rowed toward a river bank in the mist: many oars creaking in their locks, steady splashes of oar strokes, water lapping against the hulls, a slow deep war drum far off. About 6 seconds. No voices.', seconds: 6 },
  'sfx-e3m-bank': { model, prompt: 'A wide river in thin morning mist before a battle: calm water lapping on a muddy bank, reeds rustling in a light wind, a distant bird, a tense hush. Quiet, steady, about 8 seconds. No voices, no music.', seconds: 8 },
  'sfx-e3m-wade': { model, prompt: 'A colossal beast wading slowly out of a wide river in thick morning mist: very heavy slow footfalls in deep water, huge splashes and the rush of water streaming off a massive body, a deep low rumbling breath, mud sucking at its feet. About 6 seconds. No voices, no music.', seconds: 6 },
  'sfx-e3m-forming': { model, prompt: 'Hundreds of armed men leap out of long boats into shallow river water and run up a muddy bank: a wave of splashing, boots squelching in mud, leather and mail rattling, wooden oars knocking, men grunting and shouting orders without clear words, then they settle into ranks. About 8 seconds. No music.', seconds: 8 },
  'sfx-e3m-staff': { model, prompt: 'A woman steps down from a boat onto a soft muddy river bank: one boot squelching in mud, cloth rustling, then the wooden butt of a tall staff set down firmly in the mud with a dull thunk and a faint crystal chime, then a sudden hush with only wind and water. About 3 seconds. No voices, no music.', seconds: 3 },
  'sfx-e3m-swords': { model, prompt: 'Hundreds of soldiers raise their swords above their heads together on a muddy river bank: a rolling ring of steel along a line, blades scraping and chiming, then a short deep roar of many men, a great beast bellowing behind them. About 4 seconds. No music.', seconds: 4 },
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
  for (const [id, t] of Object.entries(CLIP13_SFX)) {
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
