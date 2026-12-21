// Clip 16's story sound the library did not have (III.3, 2026-12-19: the meeting), recorded once each through OpenRouter
// (ByteDance Seed Audio 1.5, as episode 2's) into public/cinema-broken-e3/sfx/<id>.wav, with sfx-manifest.json beside it. Only the prompt is sent.
//   node src/cinema/broken-blocks/episode-3/clips/clip16/sfxTakes.mjs [id ...] [--force]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const model = 'bytedance-seed/seed-audio-1-5';
export const CLIP16_SFX = {
  // clip 16's own takes (III.3, the meeting: 2026-12-19; a take is used only where its prompt fits): the cavalry, the hosts meeting on grass, the duel, the hoglin through the second rank, the dragon's fire, the drums doubled
  'sfx-e3s-gallop': { model, prompt: 'A troop of heavy warhorses thundering across a wide grass meadow at dawn at the gallop: a wall of pounding hooves on turf, harness and mail rattling, horses snorting, riders shouting, the thunder passing close and on. About 3 seconds. No voices of words, no music.' },
  'sfx-e3s-meet': { model, prompt: 'Two armies at the run collide on a grass meadow: a great roar from thousands of men, then the crash of wooden shields and steel meeting along the whole line, blades ringing on boards, men shouting and grunting, boots skidding on turf. About 5 seconds. No music.' },
  'sfx-e3s-duel': { model, prompt: 'Two swordsmen duel on a grass meadow with a battle raging behind: a hard ringing clang of steel on steel, a quick scrape of blades locked together, a swish of a blade cutting the air over a ducking head, a short fierce cut and grunt, a sword dropping on turf, a heavy body falling on grass. About 5 seconds. No music.' },
  'sfx-e3s-hogline': { model, prompt: 'A giant armoured hoglin tears through a rank of soldiers on a grass meadow: a furious squeal and snort, a heavy crash of wooden shields scattering, a man flung back and landing with a thud and clatter of armour, another bowled over, hooves pounding, men shouting. About 3 seconds. No music.' },
  'sfx-e3s-fire': { model, prompt: 'A dragon\'s green fire sweeps low over a line of soldiers on a grass field: a roaring rush of flame and hot wind passing overhead, wooden boards clattering up over heads, crackling, men crying out and falling back, a deep dragon growl. About 4 seconds. No music.' },
  'sfx-e3s-board': { model, prompt: 'A huge heavy piglin warrior leaps through the air and lands on a grass meadow, then brings a golden axe down with a mighty crack on a wooden shield, which splits into flying planks with a splintering crash; a man is flung flat onto his back with a thud and a clatter of armour; the warrior bellows a deep triumphant roar over him, wordless. About 4 seconds. No music.' },
  'sfx-e3s-drums2': { model, prompt: 'Great war drums on a river levee at dawn suddenly doubling their tempo: the slow deep beat breaks into a fast furious pounding twice as quick, rolling and driving, with a rising roar of a distant host answering. About 6 seconds. No voices of words, no melody.' },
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
  for (const [id, t] of Object.entries(CLIP16_SFX)) {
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
