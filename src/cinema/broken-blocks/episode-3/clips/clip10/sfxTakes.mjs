// Clip 10 (and clip 9's falls): outdoor takes of the Westmarch meadow, recorded once each through OpenRouter into public/cinema-broken-e3/sfx/<id>.wav (the lead, 2026-12-19, COMMON.md "A take is used only where its prompt fits"). Only the prompt is sent.
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip10/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP10_SFX = {
  'sfx-e3j-fallgrass': { model, prompt: 'Outdoors in an open sunlit meadow, no room and no echo: one armoured soldier is struck and falls onto short grass and packed earth, the heavy thump of his body, the dull clank and rattle of his mail and iron helmet, a short grunt of breath knocked out of him, a sword dropping softly into the grass, then birdsong and quiet. About 3 seconds. No music.' },
  'sfx-e3j-horngrass': { model, prompt: 'A single war-horn blown from horseback across an open sunlit meadow on a calm day: one long deep brass blast that swells and fades, a faint short echo off distant woods, almost no wind, hooves thudding softly under it. About 4 seconds. No voices, no music.' },
  'sfx-e3j-routgrass': { model, prompt: 'A beaten band of raiders breaks and runs across an open grassy meadow: panicked shouts, many boots pounding on turf, axes and wooden shields dropped and clattering on the ground, riders galloping after them on a soft earth, the cries fading away across the fields. About 5 seconds. No music.' },
  // round 03 (2026-12-19): outdoor takes for what the library's room takes did not fit (COMMON.md "A take is used only where its prompt fits"): no sickroom wheeze, no women's cries over raiders, one horse, wood struck
  'sfx-e3j-windgrass': { model, prompt: 'Outdoors on an open sunlit meadow at the edge of a dirt road, a calm afternoon after danger has passed: a soft wind moving through long grass and distant tree leaves, a few far-off birds, a faint creak of a harness, no voices, no music, no room tone. About 6 seconds, even and quiet.' },
  'sfx-e3j-horsesnort': { model, prompt: 'Outdoors beside a dirt road on a sunlit meadow: one single large horse snorts and blows, shakes its head so the bridle and harness jingle, and stamps one hoof on packed earth; one animal only, close, dry open-air sound, no echo, no other horses, no voices. About 4 seconds.' },
  'sfx-e3j-menhowl': { model, prompt: 'Outdoors in an open meadow: three grown men, rough warriors, running in panic and howling in fear and shouting hoarsely as they flee, heavy boots pounding on dry turf, gear rattling, a gasp for breath between shouts; deep male voices only, no women, no children, no music. About 4 seconds.' },
  'sfx-e3j-axeboard': { model, prompt: 'Outdoors, dry open air, no echo: a heavy iron axe head chopped down hard into a thick wooden shield, one solid splintering thud of wood with a short creak, a grunt of effort from the man, then quiet. One blow only, about 1.5 seconds.' },
  'sfx-e3j-steelblock': { model, prompt: 'Outdoors, dry open air, no echo: a swordsman turns a heavy axe-stroke with the flat of an iron sword, one bright ringing clang of steel on steel that rings off for a moment, a short grunt. One clean blow only, about 1.5 seconds.' },
  'sfx-e3j-bashwood': { model, prompt: 'Outdoors, dry open air, no echo: a soldier drives the face of a big wooden shield into another man, one dull heavy thump of wood on leather and cloth, a breath knocked out, boots scuffing on packed earth. One blow only, about 1.3 seconds.' },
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
  for (const [id, t] of Object.entries(CLIP10_SFX)) {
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
