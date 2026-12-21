// Clip 16's story sounds the library did not have (III.6, the re-made Longspoon: the rout, Haldor on his horse's neck, the banners thrown down, hooves skidding in mud, the catch at the wrist, the swing down into
// the mud, the tracks, the vault, Luvale's horn, the pursuit), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 12's sfxTakes.mjs) into public/cinema-broken-e2/sfx/<id>.wav, with
// sfx-manifest.json beside it. Only the prompt is sent. The ids are new (sfx-ls16-*): nothing of the old Longspoon clips' takes (sfx-c12-* .. sfx-c16-*) is used or written over.
//   node src/cinema/broken-blocks/episode-2/clips/clip16/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP16_SFX = {
  'sfx-ls16-rout': { model, prompt: 'A beaten army running away across an open plain in panic: hundreds of running feet on dry ground, armour and gear clattering, scattered frightened shouts and cries, shields and wooden poles thrown down, horses galloping among the men. No music.' },
  'sfx-ls16-gallop': { model, prompt: 'One heavy armoured warhorse at a flat-out gallop on dry ground, very close: fast pounding hooves, plate barding rattling, the horse breathing hard. No voices, no music.' },
  'sfx-ls16-cling': { model, prompt: 'A terrified man clinging to the neck of a galloping horse: ragged panicked panting, a frightened yelp, a whimper, armour rattling against the saddle. No words, no music.' },
  'sfx-ls16-banner': { model, prompt: 'Heavy cloth banners on wooden poles thrown down onto dry dirt one after another: a flap of cloth, a wooden pole clattering and bouncing on the ground, then another, then another. No voices, no music.' },
  'sfx-ls16-pant': { model, prompt: 'Three frightened soldiers sprinting past very close: fast pounding boots, desperate gasping breath, armour and sword belts rattling, one gives a short cry of fear. No words, no music.' },
  'sfx-ls16-skid': { model, prompt: 'A horse pulled up hard in wet mud: hooves skidding and sliding through thick mud, mud spattering, a loud snort, the bridle jingling. No voices, no music.' },
  'sfx-ls16-catch': { model, prompt: 'A thin riding crop swished up through the air, then a hand closing hard on a leather-gloved wrist: one sharp swish, a firm slap of a grip, a creak of leather. Very close. No voices, no music.' },
  'sfx-ls16-leap': { model, prompt: 'A man swinging down from a saddle and landing in wet mud: saddle leather creaking, cloth sliding on leather, two boots landing heavily in thick mud with a squelch, then three quick squelching steps. No voices, no music.' },
  'sfx-ls16-mud': { model, prompt: 'A knee settling into wet mud, then a hand pressed into the mud and fingers dragged slowly through it: small close squelches and a wet scrape. Very close and quiet. No voices, no music.' },
  'sfx-ls16-vault': { model, prompt: 'A man runs three quick steps in mud, slaps both hands on a leather saddle, vaults up with a short grunt of effort and lands in the saddle: leather creaking, stirrup irons clinking, the horse shifting and snorting. No words, no music.' },
  'sfx-ls16-horn': { model, prompt: 'One triumphant war horn blast outdoors: a deep natural animal horn blown hard, a single long rising note that swells and holds, echoing off the hills of a valley. No voices, no drums, no music.' },
  'sfx-ls16-roar': { model, prompt: 'A hundred and fifty soldiers roaring a victorious war cry together outdoors and breaking into a run: one great swelling shout, then pounding feet and clattering wooden shields and swords. No music.' },
  'sfx-ls16-charge': { model, prompt: 'An army charging on foot past the listener over dry ground with two horses galloping past very close: pounding feet, thundering hooves going by, armour and shields clattering, fierce shouts. No music.' },
  'sfx-ls16-field': { model, prompt: 'A battlefield just after the fighting has stopped, quiet: wind over mud, a riderless horse snorting and shifting its hooves, a low groan, the far-off fading shouts and hoofbeats of an army running away. No music.' },
  'sfx-ls16-cheer': { model, prompt: 'A hundred soldiers cheering in ragged breathless triumph outdoors after a battle: whoops and shouts, swords banged on wooden shields. No music.' },
  'sfx-ls16-walk': { model, prompt: 'Two horses walking through wet mud and coming to a stop, close: slow squelching hoof steps, a snort, bits and harness jingling, leather creaking. No voices, no music.' },
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
  const OUT = path.join(ROOT, 'public/cinema-broken-e2/sfx'); mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force');
  let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
  if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
  if (!key) throw new Error('Set OPEN_ROUTER_API');
  const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const mfile = path.join(OUT, '..', 'sfx-manifest.json');
  for (const [id, t] of Object.entries(CLIP16_SFX)) {
    if (only.length && !only.includes(id)) continue;
    const body = { model: t.model, input: t.prompt, response_format: 'mp3' };
    const hash = createHash('sha1').update(JSON.stringify(body)).digest('hex').slice(0, 12), wav = path.join(OUT, id + '.wav');
    if (!FORCE && existsSync(wav)) { console.log(`${id}: kept (a take is never written over: give a new id)`); continue; }
    let ok = false;
    for (let attempt = 0; attempt < 4 && !ok; attempt++) {
      const res = await fetch('https://openrouter.ai/api/v1/audio/speech', { method: 'POST', headers: H, body: JSON.stringify(body) });
      if (!res.ok) { console.log(`${id}: ${res.status} ${(await res.text()).slice(0, 200)}`); if (![408, 429, 500, 502, 503, 504].includes(res.status)) break; await new Promise(r => setTimeout(r, 4000 * (attempt + 1))); continue; }
      const raw = wav + '.raw'; writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ar', '48000', '-sample_fmt', 's16', wav]); rmSync(raw); ok = true;
    }
    if (!ok) continue;
    const seconds = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString().trim();
    // (the manifest is read again for every take: another builder's recorder may have added its own entries since this run began)
    const manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
    manifest[id] = { hash, model: t.model, seconds: +seconds.toFixed(3), made: new Date().toISOString() };
    writeFileSync(mfile, JSON.stringify(manifest, null, 1)); console.log(`${id}: ${manifest[id].seconds} s`);
  }
  console.log('ALL DONE');
}
