// Clip 13's story sounds the library did not have (III.4, the first drum: the great drum's boom, the host's roar, the charge at the gallop, the mud, the pileup, the boards locking, the volleys and their hits,
// the boards broken through, horses rearing at the wall, the stalled field, a wrist caught), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 12's sfxTakes.mjs) into
// public/cinema-broken-e2/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent. The ids are new (sfx-ls13-*): nothing of the old Longspoon clips' takes (sfx-c12-*, sfx-c13-*) is used or written over.
//   node src/cinema/broken-blocks/episode-2/clips/clip13/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP13_SFX = {
  'sfx-ls13-boom': { model, prompt: 'One single enormous stroke on a colossal war drum with a heavy mallet: a deep thunderous boom that shakes the ground, with a long low tail. One hit only, starting at once. No voices, no music.' },
  'sfx-ls13-roar': { model, prompt: 'Hundreds of armoured soldiers and horsemen roaring a long war cry at full lungs as a charge begins on an open plain, swords beaten on shields, the roar swelling and holding. No music.' },
  'sfx-ls13-gallop': { model, prompt: 'A massed charge of heavy armoured cavalry at full gallop across a dry plain, very close: the thunder of hundreds of hooves, plate barding clattering, harness jingling, the ground shaking. Continuous and enormous. No voices, no music.' },
  'sfx-ls13-mud': { model, prompt: 'Heavy armoured horses floundering into deep wet mud at speed: loud splashes, thick squelching and sucking hooves, horses grunting and snorting with effort, barding clanking. Close. No voices, no music.' },
  'sfx-ls13-pileup': { model, prompt: 'A cavalry pileup: armoured horses sliding and crashing into one another in mud, shrill frightened neighs, a long clatter of plate armour and harness, riders thrown forward with grunts, alarmed shouts. Close and chaotic. No music.' },
  'sfx-ls13-clack': { model, prompt: 'Fifty iron-rimmed oak shields slammed together edge to edge all at the same instant: one single deafening wooden clack with a ring of iron, starting at once, then silence. No voices, no music.' },
  'sfx-ls13-volley': { model, prompt: 'A rank of forty archers loosing together at short range: a tight ripple of bowstring twangs, then a rush of arrows hissing away through the air. Close. No voices, no music.' },
  'sfx-ls13-hits': { model, prompt: 'A volley of arrows striking armoured riders, horses and wet mud at close range: sharp thuds into plate and leather, wet thwacks into mud, cries of pain, armoured bodies falling heavily into mud with a splash and a clatter. No music.' },
  'sfx-ls13-breach': { model, prompt: 'Heavy armoured warhorses smashing through a wall of wooden shields: a splintering crash of oak and iron starting at once, men thrown down with cries, hooves trampling in mud. Close. No music.' },
  'sfx-ls13-rear': { model, prompt: 'A warhorse rearing and screaming in fear in front of a wooden wall: a shrill long neigh, fore hooves striking the air and thudding down into mud, plate barding clattering, a rider cursing. Close. No music.' },
  'sfx-ls13-stalled': { model, prompt: 'The aftermath of a failed cavalry charge in a muddy valley: riderless horses snorting and shifting, wounded men groaning low, armour clinking, hooves sucking in mud, a cold wind. Low and uneasy. No music.' },
  'sfx-ls13-grip': { model, prompt: 'A hand closing hard and fast on a wrist in a leather bracer: one sharp slap of a palm on leather, starting at once, then the creak of the grip held and a short nervous breath. Very close. No music.' },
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
  for (const [id, t] of Object.entries(CLIP13_SFX)) {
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
