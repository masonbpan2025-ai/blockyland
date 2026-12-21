// Clip 12's story sounds the library did not have (III.3: the silent valley at dawn, the host of heavy horse blowing and stamping, the bows and the boards of the silent line, the buckle polished, the mace
// thrown up), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 26's sfxTakes.mjs) into public/cinema-broken-e2/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
// The ids are new (sfx-ls12-*): nothing of the old Longspoon clips' takes (sfx-c12-*, sfx-c13-*) is used or written over.
//   node src/cinema/broken-blocks/episode-2/clips/clip12/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP12_SFX = {
  'sfx-ls12-mist': { model, prompt: 'Dawn in a narrow wet valley: a low cold wind over mud and standing water, slow drips, the faint creak of leather and wood from hundreds of men standing utterly silent, one distant crow. Very quiet and tense. No voices, no music.' },
  'sfx-ls12-host': { model, prompt: 'A large army of heavy armoured cavalry standing in formation on an open plain at dawn: many big horses blowing hard through their nostrils, heavy hooves stamping on dry ground, bits and plate barding jingling, cloth banners snapping in the wind, armour shifting. No voices, no music.' },
  'sfx-ls12-blow': { model, prompt: 'One heavy warhorse, very close: a long loud blow through the nostrils, then a snort and a shake of the head with the bridle jingling. No voices, no music.' },
  'sfx-ls12-stamp': { model, prompt: 'One heavy armoured warhorse, close, stamping a hoof hard on dry packed earth three times, then pawing the ground, with plate barding clinking. No voices, no music.' },
  'sfx-ls12-bows': { model, prompt: 'A rank of archers standing silent with arrows on the string: wooden bows creaking softly under tension, a few arrow shafts ticking against bow staves, a leather glove creaking. Very close, very quiet. No voices, no music.' },
  'sfx-ls12-boards': { model, prompt: 'Wooden shields set edge to edge and pressed together by braced men: a few dull knocks of wood on wood, a creak of leather straps, boots shifting in wet mud. Close and quiet. No voices, no music.' },
  'sfx-ls12-polish': { model, prompt: 'A man rubbing a large metal belt buckle with the heel of his gloved hand: short squeaky rubs of leather on polished metal, a small metallic clink. Very close. No voices, no music.' },
  'sfx-ls12-mace': { model, prompt: 'An armoured arm throwing a heavy metal mace up overhead: a sharp rattle of plate armour, a short heavy whoosh, the weight creaking in a leather grip. Close. No voices, no music.' },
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
  for (const [id, t] of Object.entries(CLIP12_SFX)) {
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
