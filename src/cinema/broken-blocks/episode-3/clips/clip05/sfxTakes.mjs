// Clip 5's story sound the library did not have (I.3, its second part, B-09, 2026-12-18: the champions' blow on the board, the two cavalries crashing through each other), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip05/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP05_SFX = {
  'sfx-e3e-joust': { model, prompt: 'Two horsemen meet at full gallop: hooves pounding closer, then one heavy crack of a sword blade driven into a wooden shield, wood splintering, a man grunting as he is thrown, the hooves running on. About 3 seconds. No music.', seconds: 4 },
  'sfx-e3e-clash': { model, prompt: 'Two troops of cavalry crash through each other at the gallop on snow: a wall of hooves, swords clanging on shields and helmets, horses screaming, men shouting and falling, the thunder passing through and away. About 4 seconds. No music.', seconds: 5 },
  // (round 02, the Opus critic's M-3: the cries on T's shout frames; a cry is not a line: no word in any of them)
  'sfx-e3e-cryq': { model, prompt: 'One soldier\'s fierce wordless battle cry as he spurs his warhorse into a charge: a single deep raw roar, about one second, close. No words, no music.' },
  'sfx-e3e-cryr': { model, prompt: 'A savage raider\'s harsh snarling wordless war cry as he charges on horseback: one guttural yell, about one second, close. No words, no music.' },
  'sfx-e3e-cryh': { model, prompt: 'A cavalryman at full gallop yelling a fierce wordless war cry, then a second rider answering with a shorter shout, hooves under them, about one and a half seconds. No words, no music.' },
  // (2026-12-19, COMMON "A take is used only where its prompt fits": the battle of Yan's own takes for what clips 5, 6 and 7 borrowed from halls,
  // parade squares, dry plains and mud; used by all three clips)
  'sfx-e3y-fall': { model, prompt: 'Outdoors in a snowstorm: a man in mail and leather armour thrown down hard into deep snow, one heavy muffled crunching thump, his mail and buckles clanking, a short knocked-out grunt, then only the wind. About 2 seconds. No words, no music.' },
  'sfx-e3y-land': { model, prompt: 'Outdoors in deep snow: an armoured man jumps down from a horse and lands hard on both boots, one heavy crunch of snow under his weight, mail jingling once, the horse shifting beside him. About 1.5 seconds. No words, no music.' },
  'sfx-e3y-clang': { model, prompt: 'Outdoors in a snowstorm: a heavy war axe strikes a thick gold belt buckle on an armoured man, one loud bright metallic CLANG that rings on and dies away in the wind. About 2 seconds. No voices, no music.' },
  'sfx-e3y-grunt': { model, prompt: 'Outdoors in wind, close: a man struck hard in battle, one short pained grunt as the breath is knocked out of him, no word. Then a second man, struck, cries out once, short and rough. About 2 seconds. No music.' },
  'sfx-e3y-neigh': { model, prompt: 'Outdoors in deep snow in a cold wind: one warhorse rearing and neighing loudly, a shrill whinny, its hooves thumping down into soft snow, bridle jingling. About 2 seconds. No voices, no music.' },
  'sfx-e3y-gallop': { model, prompt: 'One heavy warhorse at a flat-out gallop through deep snow, close: fast muffled thudding hooves churning snow, harness and mail rattling, the horse breathing hard, wind. About 5 seconds. No voices, no music.' },
  'sfx-e3y-charge': { model, prompt: 'A troop of heavy cavalry charging at full gallop across a snowfield in a blizzard, passing close: the deep muffled thunder of many hooves in snow, armour and harness clattering, riders shouting a war cry, wind. About 5 seconds. No music.' },
  'sfx-e3y-scatter': { model, prompt: 'Raiders on horseback breaking and scattering in panic across a snowfield: horses wheeling and galloping away in every direction, hooves churning snow, frightened shouts without words, wind. About 4 seconds. No music.' },
  // (clip 5 borrowed sfx-c12-snort and sfx-c13-clack, which are not in this episode's takes: its mix played nothing there)
  'sfx-e3y-snort': { model, prompt: 'Outdoors in deep snow in a cold wind, close: a warhorse standing under its rider snorts hard through its nostrils, shakes its head with the bridle jingling, and stamps once into the soft snow. About 2 seconds. No voices, no music.' },
  'sfx-e3y-board': { model, prompt: 'Outdoors in a snowstorm, close: a rider snaps a heavy wooden shield up before him, the board knocking against his mail and saddle with one hard wooden clack, leather straps creaking. About 1 second. No voices, no music.' },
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
