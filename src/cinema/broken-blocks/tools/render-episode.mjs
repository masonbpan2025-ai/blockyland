// An episode's full movie, one clip at a time (the user, 2026-12-28: "render episode 2 from scratch, one clip at a time"; tools live here, not under outputs/, which gets deleted).
// Each clip is its own render (scripts/render-film.mjs) into EP/render/clipNN/ with its finished mix (EP/sound/clipNN/mix.wav); with --join the episode's clips are joined after the last one.
//   node src/cinema/broken-blocks/tools/render-episode.mjs <episode> [all | 3,7 | 1-4] [--join] [--rf=<a render-film flag, e.g. --redo=12-20>]        the log: EP/render/render.log
// The clips are loaded from their Theater bundles (render-film --bundle: about 30 s instead of 6 min from the source files, the same picture; 2026-12-28); a bundle older than its sources is rebuilt first.
// They are drawn by the plain browser: the drawing jobs' fast one saved only 5% a frame and differed more. One clip at a time: they share one graphics chip, and the next clip's load is too short to do ahead.
// Start it detached. A render that stopped goes on from its finished 10 s segments when it is started again. One that writes nothing for 25 minutes is stopped (its own process tree only) and started again.
// A clip that fails twice is logged and the next one goes on; then there is no join.
import { spawn, execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, openSync, closeSync, statSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, episode, clipList } from './episode.mjs';
import { filmSources } from '../../../../film/scripts/checkStamps.mjs';
const E = episode(process.argv[2]), EP = E.ep, OUT = path.join(EP, 'render'), LOG = path.join(OUT, 'render.log');
process.chdir(ROOT); mkdirSync(OUT, { recursive: true });
const say = s => appendFileSync(LOG, `[${new Date().toLocaleString('sv')}] ${s}\n`), rf = process.argv.filter(a => a.startsWith('--rf=')).map(a => a.slice(5));
const clips = clipList(process.argv[3]?.startsWith('--') ? '' : process.argv[3], E.clips), IDLE = 25 * 60e3, failed = [];
const mtime = f => { try { return statSync(f).mtimeMs; } catch { return 0; } }, newest = d => { try { return Math.max(0, ...readdirSync(d).map(f => mtime(path.join(d, f)))); } catch { return 0; } };
/** Is a clip's bundle older than one of the files its page loads? */
const stale = async (n, dir) => { const built = Date.parse(readFileSync(path.join(dir, 'build-stamp.txt'), 'utf8').trim()); return !built || (await filmSources(E.page(n))).some(f => mtime(f) > built + 1000); };
const run = (args, watch, exe = process.execPath) => new Promise(res => {
  const fd = openSync(LOG, 'a'), t0 = Date.now(), p = spawn(exe, args, { stdio: ['ignore', fd, fd], windowsHide: true }); closeSync(fd);
  const iv = setInterval(() => { if (!watch || Date.now() - Math.max(t0, mtime(LOG), newest(watch)) < IDLE || /waiting for a page slot[^\n]*\s*$/.test(readFileSync(LOG, 'utf8').slice(-400))) return;
    say(`nothing written for 25 min: stopping this render (pid ${p.pid})`); try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); } catch {} }, 30e3);
  p.on('close', c => { clearInterval(iv); res(c ?? 1); });
});
say(`START clips ${clips.join(' ')} (pid ${process.pid})`);
for (const n of clips) {
  const nn = E.two(n), dir = path.join(OUT, `clip${nn}`), t0 = Date.now(); let code = 1;
  const bundle = path.join(EP, 'theater_mode_clips', `theater${n}`);
  for (let k = 0; k < 2 && code; k++) {
    if (await stale(n, bundle)) { say(`clip ${nn}: its bundle is older than its sources: rebuilding it`); await run([`src/cinema/broken-blocks/episode-${E.n}/clips/deliver.sh`, nn, '--fg', 'build'], null, 'C:/Program Files/Git/bin/bash.exe'); }
    say(`clip ${nn}: render start${k ? ' (again)' : ''}`);
    code = await run(['scripts/render-film.mjs', `--page=${E.page(n)}`, `--audio=${path.join(EP, 'sound', `clip${nn}`, 'mix.wav')}`, `--bundle=${path.relative(ROOT, bundle)}`, `--out=${dir}`, ...rf], path.join(dir, 'segments')); }
  say(`clip ${nn}: render ${code ? `FAILED (exit ${code})` : 'done'} in ${((Date.now() - t0) / 60e3).toFixed(0)} min`); if (code) failed.push(nn);
}
if (process.argv.includes('--join')) {
  if (failed.length) say(`join: not made, clips ${failed.join(' ')} failed`);
  else { const c = await run(['film/scripts/render-clips.mjs', `--page=${E.pre}{NN}.html`, `--audio=${EP}/sound/clip{NN}/mix.wav`, `--out=${OUT}`, `--clips=${E.clips.join(',')}`, `--join=${E.name}`, '--join-only']); say(`join: ${c ? `FAILED (exit ${c})` : 'done'}`); if (c) failed.push('join'); }
}
say(failed.length ? `FINISHED with failures: ${failed.join(' ')}` : 'ALL DONE');
