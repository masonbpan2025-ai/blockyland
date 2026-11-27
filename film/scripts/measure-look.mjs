// Measure the light and colour of any picture or video frame with the same code the look check uses
// (src/cinema/cineLookMetrics.js): a reference frame, a rendered still, a frame of a finished film.
//   node film/scripts/measure-look.mjs <image | video> [--t=seconds] [--rects=file.json | --rect=name:x,y,w,h ...]
//        [--crop=x,y,w,h] [--boxes=out.jpg] [--json] [--judge [--size=close|medium|wide] [--night]]
// Rectangles are in the picture's own pixels (1920-wide frames: cut them as outputs/references/*/NOTES.md says).
// Named rectangles are measured one by one; these pairs are also compared when both are given:
//   face / behind       a face against the background behind it     (brightness difference, colour ΔE)
//   subject / around    a figure against its surroundings
//   rim / body          a lit edge strip against the body beside it  (p95 of the strip - the body's median: the rim gain)
//   cheekLit / cheekShade   the two cheeks of one face (their ratio: under 1.2 the face is lit flat)
//   sharp / soft        the subject against the background           (the ratio of their acutance, sharpness over contrast: depth of field)
// --rects file: { "<label>": { "src": "frame.jpg" | "video.mp4", "t": 3.0, "rects": { "face": [x, y, w, h], ... } }, ... }
// measures every entry and prints one table. --boxes draws the rectangles on a copy, to check them by eye.
// --judge holds each picture to the look check's limits (judgeLook, LOOK_LIMITS) and prints what it breaks: the
// reference's frames hold up, a flat or crushed frame does not. An entry of a --rects file may say "size" and "night",
// and "crop": [x, y, w, h] for a film frame with a letterbox. Exit code 1 when a judged picture has a problem.
// ffmpeg decodes (it must be on PATH); nothing is installed.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { frameStats, acutance, separation, offShare, judgeLook } from '../../src/cinema/cineLookMetrics.js';

const argv = process.argv.slice(2), flags = argv.filter(a => a.startsWith('--')), files = argv.filter(a => !a.startsWith('--'));
const flag = n => flags.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const asJson = flags.includes('--json');

/** Decode one frame to raw RGB at its own size. */
export function decode(src, t, crop) {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
  let [width, height] = probe;
  const vf = crop ? ['-vf', `crop=${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]}`] : [];
  if (crop) { width = crop[2]; height = crop[3]; }
  const px = execFileSync('ffmpeg', ['-v', 'error', ...(t != null ? ['-ss', String(t)] : []), '-i', src, '-frames:v', '1', ...vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
  if (px.length !== width * height * 3) throw new Error(`${src}: decoded ${px.length} bytes, expected ${width * height * 3}`);
  return { px, width, height };
}

export function measure({ px, width, height }, rects = {}) {
  const o = { channels: 3 }, R = ([x, y, w, h]) => ({ x, y, w, h });
  const out = { frame: frameStats(px, width, height, { ...o, step: 2 }) };
  for (const [name, r] of Object.entries(rects)) out[name] = { ...frameStats(px, width, height, { ...o, rect: R(r) }), sharp: acutance(px, width, height, { ...o, rect: R(r), step: 1, cell: Math.max(1, Math.round(width / 640)) }) };
  if (out.face && out.behind) out.faceSep = separation(out.face, out.behind);
  if (out.subject && out.around) { out.subjectSep = separation(out.subject, out.around); out.subjectOff = offShare(px, width, height, { ...o, rect: R(rects.subject) }, out.around); }
  if (out.rim && out.body) out.rimGain = +(out.rim.p95 - out.body.p50).toFixed(3); // a hand-drawn strip is all rim: its bright end against the body's middle
  if (out.sharp && out.soft) out.focusRatio = +(out.sharp.sharp / Math.max(1e-4, out.soft.sharp)).toFixed(2);
  return out;
}

/** What judgeLook is given for a picture measured with rectangles: the same regions the page's probe finds by itself. */
export function judged(m, opts = {}) {
  const { size = 'medium', night = false } = opts;
  const q = { frame: m.frame, size, night };
  for (const n of ['face', 'behind', 'subject', 'around', 'subjectOff']) if (m[n] !== undefined) q[n] = m[n];
  if (m.rimGain != null) q.rimEdge = m.rimGain; // the lit strip against the body beside it
  if (m.cheekLit && m.cheekShade) q.cheeks = { lit: m.cheekLit.mean, paint: 1, ratio: +(m.cheekLit.mean / Math.max(.01, m.cheekShade.mean)).toFixed(2) }; // lit: the judge's face-hot (a lit cheek over 0.55)
  if (opts.figure) q.figureMax = opts.figure; if (opts.backlit) q.backlit = true;
  if (m.sharp && m.soft) q.sharp = { subject: m.sharp.sharp, background: m.soft.sharp };
  return judgeLook(q);
}

function boxes(src, t, rects, outFile) {
  const colours = ['yellow', 'cyan', 'magenta', 'lime', 'orange', 'white', 'red', 'blue'];
  const vf = Object.values(rects).map(([x, y, w, h], i) => `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=${colours[i % 8]}:t=3`).join(',');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...(t != null ? ['-ss', String(t)] : []), '-i', src, '-frames:v', '1', '-vf', vf || 'null', '-q:v', '3', outFile]);
}

const row = (label, m) => {
  const f = m.frame, pct = v => `${(v * 100).toFixed(0)}%`.padStart(4);
  let s = `${label.padEnd(26)} mean ${f.mean.toFixed(2)}  p05 ${f.p05.toFixed(2)}  p95 ${f.p95.toFixed(2)}  contrast ${f.contrast.toFixed(2)}  black ${pct(f.black)}  white ${pct(f.white)}  sat ${f.saturation.toFixed(2)}  colourful ${f.colourfulness.toFixed(2)}  warm ${pct(f.warm)} cool ${pct(f.cool)}  hues ${f.hues}`;
  if (m.face) s += `\n${''.padEnd(26)} face ${m.face.mean.toFixed(2)} (p05 ${m.face.p05.toFixed(2)})` + (m.behind ? `  behind ${m.behind.mean.toFixed(2)}  dLuma ${m.faceSep.dLuma.toFixed(2)}  dE ${m.faceSep.dE}` : '');
  if (m.subject) s += `\n${''.padEnd(26)} subject ${m.subject.mean.toFixed(2)}` + (m.around ? `  around ${m.around.mean.toFixed(2)}  dLuma ${m.subjectSep.dLuma.toFixed(2)}  dE ${m.subjectSep.dE}  stands off ${(m.subjectOff * 100).toFixed(0)}%` : '');
  if (m.rimGain != null) s += `\n${''.padEnd(26)} rim p95 ${m.rim.p95.toFixed(2)}  body p50 ${m.body.p50.toFixed(2)}  rim gain ${m.rimGain.toFixed(2)}`;
  if (m.focusRatio != null) s += `\n${''.padEnd(26)} sharpness subject ${m.sharp.sharp}  background ${m.soft.sharp}  ratio ${m.focusRatio}`;
  return s;
};

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('measure-look.mjs')) {
  const crop = flag('crop')?.split(',').map(Number);
  const all = {}, verdicts = {}, judge = flags.includes('--judge');
  if (flag('rects')) {
    const file = flag('rects'), spec = JSON.parse(readFileSync(file, 'utf8')), base = path.dirname(file);
    for (const [label, e] of Object.entries(spec)) {
      if (label.startsWith('_')) continue;
      const src = existsSync(e.src) ? e.src : path.join(base, e.src);
      all[label] = measure(decode(src, e.t, e.crop), e.rects);
      if (judge) verdicts[label] = judged(all[label], e);
      if (flag('boxes')) boxes(src, e.t, e.rects ?? {}, path.join(flag('boxes'), `${label.replace(/[^\w.-]+/g, '_')}.jpg`));
    }
  } else {
    if (!files[0]) { console.error('usage: node film/scripts/measure-look.mjs <image | video> [--t=s] [--rect=name:x,y,w,h ...] [--rects=file.json] [--boxes=out] [--json]'); process.exit(2); }
    const rects = Object.fromEntries(flags.filter(a => a.startsWith('--rect=')).map(a => { const [n, v] = a.slice(7).split(':'); return [n, v.split(',').map(Number)]; }));
    const t = flag('t') != null ? Number(flag('t')) : null;
    const label = path.basename(files[0]) + (t != null ? `@${t}` : '');
    all[label] = measure(decode(files[0], t, crop), rects);
    if (judge) verdicts[label] = judged(all[label], { size: flag('size'), night: flags.includes('--night') });
    if (flag('boxes')) boxes(files[0], t, rects, flag('boxes'));
  }
  if (asJson) console.log(JSON.stringify(judge ? { measured: all, problems: verdicts } : all, null, 1));
  else for (const [label, m] of Object.entries(all)) {
    console.log(row(label, m));
    if (judge) console.log(`${''.padEnd(26)} ${verdicts[label].length ? verdicts[label].map(p => `PROBLEM ${p.kind}: ${p.why} (${(+p.value).toFixed(2)} against ${p.limit})`).join(`
${''.padEnd(27)}`) : 'holds up: within every limit of the look check'}`);
  }
  if (judge) { const bad = Object.values(verdicts).filter(v => v.length).length; console.log(`${bad} of ${Object.keys(verdicts).length} picture(s) with a problem`); process.exitCode = bad ? 1 : 0; }
}
