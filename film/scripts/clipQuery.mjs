// clipQuery(): the page query that asks a film to set up only the stretch a check sweeps ("clip mode").
//
// Why: a film check (check-film-motion, -solids, -bodies, ...) loads the whole film, every scene of every clip, before
// its first frame: about 6 minutes for The Age of Broken Blocks episode 1 (2026-11-28, "ready in 364 s"), when the
// check then sweeps a few seconds of it. A film in clip mode builds only the scenes of the stretch it is asked for, as
// a Theater clip does (ready in under a minute). See film/BUILDER_CRITIC.md, "Speed-up 1: checks in clip mode".
//
// On a check's command line:
//   --clip            the stretch is the check's own --from/--to (or the first and last of --at=)
//   --clip=<a>-<b>    the stretch is a to b, in film seconds
// With neither, the check loads the whole film, as before. The film must read ?clip=<a>-<b> (episode 1 of The Age of
// Broken Blocks does: brokenFilmGemini4.js, `CLIP`); a film that does not ignores it and loads in full. A check run in
// clip mode measures only the stretch it names: never compare a clip-mode result with a whole-film one outside it.
//
// Returns '' or 'clip=<a>-<b>&', to put straight after the '?' of the page's URL.

export function clipStretch(argv = process.argv.slice(2)) {
  const arg = (k) => { const a = argv.find((x) => x === `--${k}` || x.startsWith(`--${k}=`)); return a == null ? undefined : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
  const c = arg('clip');
  if (c === undefined || c === 'off') return null;
  if (typeof c === 'string' && /^\d+(\.\d+)?-\d+(\.\d+)?$/.test(c)) { const [a, b] = c.split('-').map(Number); return b > a ? { from: a, to: b } : null; }
  let from = +arg('from'), to = +arg('to');
  if (!(to > from)) {
    const at = String(arg('at') ?? '').split(',').map(Number).filter(Number.isFinite);
    if (at.length) { from = Math.min(...at); to = Math.max(...at); }
  }
  if (!(to > from)) { console.warn('[clip] --clip needs --from and --to (or --at=, or --clip=<a>-<b>): loading the whole film'); return null; }
  // a little either side: what is set up at the edge of the stretch (a figure walking in, a cut) is set up too
  return { from: Math.max(0, +(from - 1).toFixed(2)), to: +(to + 1).toFixed(2) };
}

// --nodraw (film/README.md, "Running the checks fast"): adds `draw=off&`. A film on the director (claudeDirector.js)
// then poses every frame and places its lens without drawing it; a pixel read of the screen draws its frame first, and
// capture()/poster() always draw. Measured on Broken Blocks episode 1 (outputs/test-logs/check-speed-ep1/REPORT.md):
// the same findings, 6-15 times faster, for motion, solids, bodies, story (--still), crowdcam, grips and faces. Use it
// only on a check proven both ways (that list); a check about the picture (look, magic --pixels, frames) draws.
export function drawQuery(argv = process.argv.slice(2)) {
  if (!argv.includes('--nodraw')) return '';
  console.log('[draw] --nodraw: frames are posed, not drawn (a pixel read draws its frame)');
  return 'draw=off&';
}

export function clipQuery(argv) {
  const s = clipStretch(argv), draw = drawQuery(argv);
  if (!s) return draw;
  console.log(`[clip] clip mode: the film sets up ${s.from}-${s.to} s only`);
  return `clip=${s.from}-${s.to}&${draw}`;
}
