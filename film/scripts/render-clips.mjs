// A film made as clips, rendered clip by clip and joined end to end into one video (film/guides/THEATER_MODE.md,
// "Rendering clip by clip"). Each clip is its own render (scripts/render-film.mjs --page) with its own finished mix under
// it and its own 10 s segments, so a render that stops resumes where it stopped, and a clip changed later is rendered
// again alone; the join copies the clips' pictures without encoding them again and lays their mixes end to end, each cut
// or padded to its picture's length, so it takes seconds. The sound is the clips' own, at the levels the Theater plays
// them: no loudness pass, which would change one clip against the next.
//   node film/scripts/render-clips.mjs --page="broken-blocks-1-clip{NN}.html" --audio="<EP>/sound/clip{NN}/mix.wav" \
//        --out="<EP>/render" --clips=0-4 [--join=<name>] [--join-only] [--query=<render-film query>] [--redo=<from>-<to>] [--unchecked]
// --redo and --unchecked go to each clip's render-film as they are: --redo (re-render only the seconds that changed,
// film/guides/PARTIAL_RERENDER.md) with one clip at a time; --unchecked for a clip whose page has the film checks
// (pilot.checkSolids) but not all five the gate asks for (episode 1's clip pages have no checkShots or checkStory).
// {NN} is the clip's number in two digits, {N} the number alone. --clips takes a range (0-4) or a list (0,2,5). Clip n
// goes to <out>/clipNN/<page>.mp4, the join to <out>/<name>.mp4 (by default clips-<first>-<last>). Run it as a detached
// job (AGENTS.md), with its output sent to a log.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const opt = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const page = opt('page'), audio = opt('audio'), out = opt('out'), clipsArg = opt('clips'), query = opt('query');
if (!page || !audio || !out || !clipsArg) {
  console.error('usage: render-clips.mjs --page=<page with {NN}> --audio=<wav with {NN}> --out=<dir> --clips=0-4 [--join=<name>] [--join-only]');
  process.exit(2);
}
const clips = clipsArg.includes('-') && !clipsArg.includes(',')
  ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(clipsArg.split('-').map(Number))
  : clipsArg.split(',').map(c => (/[a-z]$/.test(c) ? c : Number(c)));   // (12b: a clip put in after clip 12)
const fill = (s, n) => s.replaceAll('{NN}', String(n).padStart(/[a-z]$/.test(n) ? 3 : 2, '0')).replaceAll('{N}', String(n));
const stamp = () => new Date().toTimeString().slice(0, 8);
const ffmpeg = process.env.FFMPEG_PATH ?? 'ffmpeg', ffprobe = ffmpeg.replace(/ffmpeg(\.exe)?$/i, m => m.replace(/ffmpeg/i, 'ffprobe'));
const outDir = path.resolve(out); mkdirSync(outDir, { recursive: true });
const clipDir = n => path.join(outDir, `clip${String(n).padStart(/[a-z]$/.test(n) ? 3 : 2, '0')}`);
const videoOf = n => path.join(clipDir(n), path.basename(fill(page, n), '.html') + '.mp4');

for (const n of clips) {
  const wav = path.resolve(fill(audio, n));
  if (!existsSync(fill(page, n))) throw new Error(`clip ${n}: no page ${fill(page, n)}`);
  if (!existsSync(wav)) throw new Error(`clip ${n}: no mix ${wav}`);
}

if (!process.argv.includes('--join-only')) {
  for (const n of clips) {
    console.log(`[${stamp()}] clip ${n}: render start (${fill(page, n)})`);
    const t0 = Date.now();
    const args = ['scripts/render-film.mjs', `--page=${fill(page, n)}`, `--audio=${path.resolve(fill(audio, n))}`, `--out=${clipDir(n)}`, ...(query ? [`--query=${query}`] : []),
      ...process.argv.filter(x => x.startsWith('--redo=') || x === '--unchecked')];
    const code = await new Promise(res => spawn(process.execPath, args, { stdio: 'inherit', windowsHide: true }).on('close', res));
    if (code !== 0) { console.log(`[${stamp()}] clip ${n}: render FAILED (exit ${code})`); process.exit(1); }
    console.log(`[${stamp()}] clip ${n}: render done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${videoOf(n)}`);
  }
}

// the join: the pictures copied as they are, the mixes laid end to end, each to its picture's length
const seconds = file => Number(execFileSync(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'default=nw=1:nk=1', file], { encoding: 'utf8', windowsHide: true }).trim());
for (const n of clips) if (!existsSync(videoOf(n))) throw new Error(`clip ${n}: no video ${videoOf(n)} to join`);
const name = opt('join') ?? `clips-${clips[0]}-${clips.at(-1)}`, joined = path.join(outDir, `${name}.mp4`);
const list = path.join(outDir, `${name}.txt`);
writeFileSync(list, clips.map(n => `file '${videoOf(n).replace(/\\/g, '/')}'`).join('\n'));
const lengths = clips.map(n => seconds(videoOf(n)));
const pads = clips.map((n, i) => `[${i + 1}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=0:${lengths[i].toFixed(4)},asetpts=N/SR/TB[a${i}]`);
const filter = `${pads.join(';')};${clips.map((_, i) => `[a${i}]`).join('')}concat=n=${clips.length}:v=0:a=1[a]`;
console.log(`[${stamp()}] join: ${clips.length} clips, ${lengths.reduce((s, x) => s + x, 0).toFixed(1)} s`);
execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'warning', '-y', '-f', 'concat', '-safe', '0', '-i', list,
  ...clips.flatMap(n => ['-i', path.resolve(fill(audio, n))]),
  '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k',
  '-movflags', '+faststart', joined], { stdio: 'inherit', windowsHide: true });
console.log(`[${stamp()}] ALL DONE: ${joined}`);
