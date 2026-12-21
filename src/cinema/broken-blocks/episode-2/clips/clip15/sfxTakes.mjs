// Clip 15's story sounds the library did not have (III.5: heavy breathing in the mud, the cloth ripped off a drum, the reserves' roar, the shield wall swinging open, horses floundering in mud, the rout, a warhorse rearing),
// recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 26's sfxTakes.mjs) into public/cinema-broken-e2/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
// The ids are new (sfx-ls15-*): nothing of the old Longspoon clips' takes (sfx-c12-*, sfx-c13-*) is used or written over.
//   node src/cinema/broken-blocks/episode-2/clips/clip15/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP15_SFX = {
  'sfx-ls15-gasp': { model, prompt: 'Exhausted armoured soldiers standing in deep wet mud, bent over and gasping for breath: several men panting hard and hoarse, chests heaving, a cough, armour plates creaking, boots sucking in mud. Close. No words, no music.' },
  'sfx-ls15-cloth': { model, prompt: 'A heavy thick cloth ripped off a big wooden drum in one violent pull and flung aside: a loud sharp whoosh and snap of heavy fabric, then the cloth slapping down on wet ground. Close. No voices, no music.' },
  'sfx-ls15-roar': { model, prompt: 'A hundred fresh soldiers hidden behind an earth bank leap up together with one sudden huge battle roar and charge: an explosive mass shout of many men, then running feet and rattling swords. No music.' },
  'sfx-ls15-gates': { model, prompt: 'A long wall of heavy wooden shields swings open like a pair of gates: boards knocking and scraping apart, leather straps creaking, a line of men stamping sideways in step through wet mud. No voices, no music.' },
  'sfx-ls15-flounder': { model, prompt: 'Heavy armoured warhorses stuck and floundering in deep sucking mud: panicked whinnies and snorts, hooves thrashing and squelching, plate horse armour clanking, riders cursing wordlessly. No music.' },
  'sfx-ls15-rout': { model, prompt: 'An exhausted army breaking and running away in panic across a muddy field: frightened shouts and screams with no clear words, hundreds of feet running and slipping in mud, shields and swords thrown down and clattering. No music.' },
  'sfx-ls15-stir': { model, prompt: 'Many warhorses held waiting out of sight behind an earth bank, then stirring: snorts and low blowing, hooves shifting and stamping in mud, bridles jingling, leather saddles creaking, armour rattling softly as riders draw swords. Tense, close, muffled by the bank. No voices.' },
  'sfx-ls15-cavalry': { model, prompt: 'A whole regiment of cavalry bursting out of mist at the gallop: the thunder of many hundreds of hooves in mud, horses snorting, riders roaring a war cry together, drawn swords and armour clattering, the ground shaking, passing close from left to right. No music.' },
  'sfx-ls15-rear': { model, prompt: 'One big warhorse rearing up in terror: a long shrill scream of a neigh, plate horse armour clashing, front hooves thudding back down on hard earth, then the horse spinning round. Close. No voices, no music.' },
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
  const OUT = path.join(ROOT, 'public/cinema-broken-e2/sfx'); mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), FORCE = args.includes('--force');
  let key = process.env.OPEN_ROUTER_API ?? process.env.OPENROUTER_API_KEY;
  if (!key && process.platform === 'win32') key = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('OPEN_ROUTER_API','User')"]).toString().trim();
  if (!key) throw new Error('Set OPEN_ROUTER_API');
  const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const mfile = path.join(OUT, '..', 'sfx-manifest.json'), manifest = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : {};
  for (const [id, t] of Object.entries(CLIP15_SFX)) {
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
    manifest[id] = { hash, model: t.model, seconds: +seconds.toFixed(3), made: new Date().toISOString() };
    writeFileSync(mfile, JSON.stringify(manifest, null, 1)); console.log(`${id}: ${manifest[id].seconds} s`);
  }
  console.log('ALL DONE');
}
