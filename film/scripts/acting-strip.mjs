// Frame strips of a body performance without a browser (film/guides/BODY_ACTING.md, "Look at every frame").
// A film page takes minutes to load and a slot of film/scripts/heavy.mjs; a pose does not need either. This draws
// plain box figures (the same rig, ironFigure.js makeFigure, in flat colours: the left side warm, the right side cool,
// the weapon white) with a small software rasteriser, every frame at 30 fps, and tiles them into sheets, so the line
// of a pose, the frames of a strike, a foot that floats or a blade through a body can be seen in seconds while the
// move is being written. It shows the blocking only: light, faces, costumes and the lens still need the film's own
// stills (film/scripts/probe-film.mjs).
//
//   node film/scripts/acting-strip.mjs <study.mjs> [name,name...] [--out=dir] [--cols=8] [--w=320] [--h=240]
//
// The study module exports `studies`: [{ name, from, to, step = 1/30 (s), pose(t): poses its figures for time t,
//   figures: [Object3D...] (what to draw; anything with meshes), camera(t) -> { pos: [x,y,z] | Vector3, look, fov,
//   roll }, ground = 0 (a checkerboard is drawn at this height, 1 m squares), cols, w, h }].
// It can also export `setup()` (awaited first). film/scripts/acting-strip-lib.mjs has the pieces a study needs:
// boxFigure (a plain figure with the proportions of the films' cast), blade, shieldBoard, cloak, and draw/png.
// Example: film/guides/tests/BODY_ACTING/study.mjs (the skill test's five acts, the film's own moves and cameras).
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { draw, png } from './acting-strip-lib.mjs';

const args = process.argv.slice(2), flag = (k, d) => { const a = args.find(a => a.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const [file, names] = args.filter(a => !a.startsWith('--'));
if (!file) { console.error('usage: node film/scripts/acting-strip.mjs <study.mjs> [name,name...] [--out=dir] [--cols=8] [--w=320] [--h=240]'); process.exit(2); }
const mod = await import(pathToFileURL(path.resolve(file)).href); await mod.setup?.();
const out = flag('out', 'outputs/skill-tests/strips'); mkdirSync(out, { recursive: true });
const want = names ? names.split(',') : null;
for (const s of mod.studies) {
  if (want && !want.includes(s.name)) continue;
  const w = +flag('w', s.w ?? 320), h = +flag('h', s.h ?? 240), cols = +flag('cols', s.cols ?? 8), step = s.step ?? 1 / 30;
  const tmp = path.join(out, `.${s.name}`); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const times = []; for (let t = s.from; t <= s.to + 1e-9; t += step) times.push(+t.toFixed(4));
  const label = [];
  times.forEach((t, i) => {
    const figs = s.pose(t) ?? s.figures, cam = s.camera(t);
    writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.png`), png(draw(figs, cam, { w, h, ground: s.ground ?? 0, centre: s.centre?.(t) }), w, h));
    label.push(t.toFixed(3));
  });
  const rows = Math.ceil(times.length / cols), sheet = path.join(out, `${s.name}.jpg`);
  // the time of each frame is burnt in by ffmpeg from the frame number (30 fps studies: from + n / 30)
  const txt = `drawtext=text='%{eif\\:${s.from}+n*${step}\\:d}.%{eif\\:mod((${s.from}+n*${step})*1000+0.5\\,1000)\\:d\\:3}':x=4:y=4:fontsize=13:fontcolor=white:box=1:boxcolor=black@0.55`;
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-start_number', '0', '-i', path.join(tmp, '%04d.png'), '-frames:v', '1', '-vf', `${txt},tile=${cols}x${rows}`, '-q:v', '3', sheet], { encoding: 'utf8' });
  if (r.status !== 0) console.error(r.stderr?.split('\n').filter(l => !/Fontconfig/.test(l)).join('\n'));
  rmSync(tmp, { recursive: true, force: true });
  console.log(`${sheet}  ${times.length} frames ${s.from.toFixed(3)}-${s.to.toFixed(3)} s`);
}
