// The film checks' record, and the gate a render goes through (film/README.md, "Every check, over the whole film,
// before every render").
//
// Every film check (check-film-motion, -solids, -bodies, -shots, -story) ends with recordCheck(): which check, over
// which stretch of the film, clean or not, and for which version of the film's sources (the same fingerprint
// scripts/render-film.mjs gives its segments). They are kept in outputs/<theme>/<film>/checks.json.
//
// scripts/render-film.mjs calls checksFor() before it renders a frame: every check in REQUIRED must have run clean on
// the current sources over the whole stretch being rendered. A check that failed, ran on older sources, or did not
// cover the stretch stops the render, whoever wrote the scene. (It happened twice: a render went out with a body
// walking through a barrel that the solids check, run only over the battles, never looked at; and with a coup told
// over a stroll that the story check had flagged as a still line.)
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';

export const REQUIRED = ['motion', 'solids', 'bodies', 'shots', 'story'];

/** The source files a film page loads: its module and everything that imports, statically, under src/ (several
 *  agents edit other films all day; a change to another film must not undo this film's checks). */
export async function filmSources(page) {
  const html = await readFile(page, 'utf8'), entry = /<script[^>]+src="\/?([^"]+\.js)"/.exec(html)?.[1];
  const seen = new Set(), todo = entry ? [path.normalize(entry)] : [];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue; seen.add(f);
    let src; try { src = await readFile(f, 'utf8'); } catch { continue; }
    for (const m of src.matchAll(/(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
      const dep = path.normalize(path.join(path.dirname(f), m[1] ?? m[2]));
      if (dep.endsWith('.js') && !seen.has(dep)) todo.push(dep);
    }
  }
  return [...seen].sort();
}
/** The fingerprint of the sources that shape a film's frames: the page and every file it loads. */
export async function filmFingerprint(page) {
  const list = [...await filmSources(page), page];
  const h = createHash('sha1');
  for (const f of list) h.update(f.replaceAll('\\', '/')).update(await readFile(f));
  return h.digest('hex').slice(0, 12);
}

// the sources as they were when this check started (it imports this module first): a file edited while the check runs
// must not be recorded as checked
// (a check run as `node check.mjs page.html`; not an option such as render-film's --page=x.html, read as a file it broke the render)
const page0 = process.argv[2]?.endsWith('.html') && !process.argv[2].startsWith('-') ? process.argv[2] : null;
const START = page0 ? await filmFingerprint(page0) : null;

const fileOf = film => path.join(outputDir(film), 'checks.json');
const load = async film => { try { return JSON.parse(await readFile(fileOf(film), 'utf8')); } catch { return {}; } };

/** Record one run of a check: page (e.g. broken-blocks-2.html), name ('solids'), the stretch it covered (seconds;
 *  to: Infinity for the end of the film), and how many problems it found. A run over only the comic's panels
 *  (--comic) is recorded, but never clears a render. */
export async function recordCheck(page, name, { from = 0, to = Infinity, problems = 0, comic = false } = {}) {
  const film = path.basename(page, '.html'), all = await load(film);
  all[name] ??= [];
  all[name].unshift({ at: new Date().toISOString(), fingerprint: page === page0 && START ? START : await filmFingerprint(page), from, to: Number.isFinite(to) ? to : 'end', problems, comic });
  all[name] = all[name].slice(0, 20);
  await mkdir(outputDir(film), { recursive: true });
  await writeFile(fileOf(film), JSON.stringify(all, null, 1));
}

/** Which of the required checks have not cleared [from, to] on the current sources. Returns [{ check, why }]. */
export async function checksFor(page, from, to, fingerprint) {
  const film = path.basename(page, '.html'), all = await load(film), fp = fingerprint ?? await filmFingerprint(page), out = [];
  for (const name of REQUIRED) {
    const runs = (all[name] ?? []).filter(r => r.fingerprint === fp && !r.comic);
    if (!runs.length) { out.push({ check: name, why: all[name]?.length ? 'not run since the film last changed' : 'never run' }); continue; }
    // every moment of the stretch is judged by the newest run that covered it: it must exist and have been clean
    const end = r => r.to === 'end' ? Infinity : r.to;
    // A render by --page does not know the film's length until its page loads (to = Infinity): a run must reach the
    // end, and the moments are judged up to the last one a run names. (With to = Infinity the step was Infinity and
    // t stayed Infinity: the gate spun for ever instead of answering, 2026-12-10, episode 1's clip 6.)
    let last = to;
    if (!Number.isFinite(last)) {
      if (!runs.some(r => r.to === 'end')) { out.push({ check: name, why: 'no run covers the end of the film' }); continue; }
      last = Math.max(from, ...runs.map(r => r.from), ...runs.filter(r => r.to !== 'end').map(r => r.to));
    }
    for (let t = from; t <= last + 1e-9; t += Math.max(.25, (last - from) / 400)) {
      const r = runs.find(r => r.from <= t + .05 && end(r) >= t - .05);
      if (!r) { out.push({ check: name, why: `no run covers ${t.toFixed(1)} s` }); break; }
      if (r.problems) { out.push({ check: name, why: `${r.problems} problem(s) in its run over ${r.from}-${r.to} s (${r.at})` }); break; }
    }
  }
  return out;
}
