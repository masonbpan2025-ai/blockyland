// Clip 14's story sounds the library did not have (III.4: the flat of a sword slammed on a saddle, the horse bogged in the mud, the foot running through it, swords hacking at oak boards, the spent
// assault giving back), recorded once each through OpenRouter (ByteDance Seed Audio 1.5, as clip 12's sfxTakes.mjs) into public/cinema-broken-e2/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
// The ids are new (sfx-ls14-*): no take is written over.
//   node src/cinema/broken-blocks/episode-2/clips/clip14/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP14_SFX = {
  'sfx-ls14-slam': { model, prompt: 'A furious armoured rider slams the flat of a sword blade down hard on a leather saddle, once: one sharp heavy smack of steel on thick leather with a wooden thump under it and a rattle of plate armour; then the horse under him snorts and its bridle jingles. Close. No voices, no music.' },
  'sfx-ls14-bogged': { model, prompt: 'Heavy armoured warhorses stuck belly-deep in thick wet mud, struggling: deep sucking squelches as legs pull free and sink again, strained snorts and grunting breaths, plate barding and harness clanking, mud slopping. No voices, no music.' },
  'sfx-ls14-mudrun': { model, prompt: 'Dozens of armoured foot soldiers running through deep wet mud: fast heavy squelching bootsteps, splashes, mail and plate jingling and clattering, wooden shields knocking, hard panting. Continuous. No shouting, no words, no music.' },
  'sfx-ls14-hack': { model, prompt: 'A shield wall under attack: many swords chopping hard into thick oak shields again and again, irregular heavy wooden thocks and cracks, now and then a ring of blade on blade, grunts of effort, boots shifting in mud. Continuous and close. No shouted words, no music.' },
  'sfx-ls14-gasp': { model, prompt: 'An attack that has failed: exhausted armoured men backing away through deep mud, heavy ragged gasping and coughing, slow squelching dragging steps, a shield dropped in the mud, low groans of wounded men lying on the ground. No words, no music.' },
  'sfx-ls14-lash': { model, prompt: 'Riders on armoured horses stuck deep in mud, lashing them on: the flat of a sword smacking hard on a horse\'s rump again and again, hoarse wordless urging shouts, a horse squealing and heaving, mud sucking and splashing, harness and plate clanking. Close. No words, no music.' },
  'sfx-ls14-down': { model, prompt: 'An armoured rider swings quickly down from his saddle into deep wet mud beside his stuck horse: a creak of leather and a jingle of mail, a heavy splash and squelch as both boots land and sink, a grunt, then two slow sucking steps wading away. Close. No words, no music.' },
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
  for (const [id, t] of Object.entries(CLIP14_SFX)) {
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
