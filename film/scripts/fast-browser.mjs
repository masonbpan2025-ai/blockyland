// The browser a drawing job starts (2026-12-24): Edge as before, but it speaks Vulkan to the graphics chip and keeps its prepared
// graphics code (compiled shaders) on disk, so the next job does not prepare the same code again.
//
// Measured on the review laptop (eight clips of episodes 5-9, outputs/.job-slots/measured-2026-12-24.jsonl): through Direct3D 11 the graphics
// process burns about 36 s of processor time a job, most of it in the driver's own compile threads; through Vulkan with the code
// kept, 1.5 s, and about 1.4 GB less memory. The pictures are the same but for a very distant hill's shade, a touch stronger.
//
// A script goes on writing `chromium.launch({ channel: 'msedge', headless: true })`, `browser.newPage(...)`, `browser.close()`.
// on-bundle.mjs calls install() for every job it runs; any other page script: `import { chromium } from '@playwright/test';
// import { install } from '<...>/film/scripts/fast-browser.mjs'; install(chromium);` before its launch.
//
// Each browser is a fresh one and is closed for good at the job's end; only a folder stays (outputs/.job-slots/profiles/<n>, one
// browser at a time each, about 30 MB). A folder that will not open is thrown away and the job starts a plain browser instead.
// FILM_FAST_BROWSER=0: the plain browser (Direct3D 11), as the final films are rendered (render-film.mjs, render-clips.mjs).
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, unlinkSync, writeSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const HOME = process.env.FILM_PROFILE_DIR || path.join(ROOT, 'outputs', '.job-slots', 'profiles');
export const ARGS = ['--use-angle=vulkan', '--ignore-gpu-blocklist', '--disk-cache-size=1048576', '--js-flags=--expose-gc']; // (the page's own files are not kept; gc: tidy() below)
/** In the page: once the clip is ready, what its loading left behind is thrown away at once (about 600 MB of 2,000 in a full clip). */
export const tidy = () => { let n = 0; const id = setInterval(() => { if (window.pilot?.ready) { clearInterval(id); window.gc?.(); } else if (++n > 6000) clearInterval(id); }, 200); };
const MOST = 8;
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/** The first folder nobody uses: its path and how to give it back, or null. The lowest first: the most used one knows the most. */
export function takeFolder(home = HOME) {
  mkdirSync(home, { recursive: true });
  for (let n = 0; n < MOST; n++) {
    const lock = path.join(home, `${n}.lock`), dir = path.join(home, String(n));
    if (existsSync(lock)) { let pid = 0; try { pid = JSON.parse(readFileSync(lock, 'utf8')).pid; } catch { continue; } if (alive(pid)) continue; try { unlinkSync(lock); } catch { continue; } }
    let fd; try { fd = openSync(lock, 'wx'); } catch { continue; } // taken this instant by another
    writeSync(fd, JSON.stringify({ pid: process.pid, since: new Date().toISOString() })); closeSync(fd);
    let given = false; const giveBack = () => { if (given) return; given = true; try { unlinkSync(lock); } catch { /* gone */ } };
    process.once('exit', giveBack); return { dir, giveBack };
  }
  return null;
}

/** Only a hidden Edge that asks for nothing special (or for Direct3D 11, which headless Edge takes anyway) is changed. */
export const mine = (o = {}) => o.channel === 'msedge' && o.headless !== false && !o.executablePath && !o.proxy && !o.env;

/** A job that saves pictures INTO a film (an opening's hooks, a trailer: grab*.mjs, capture*.mjs, hooks*.mjs) keeps the plain browser, as the final render
 *  does: the fast one can leave small black specks round glowing things (a lit bow, episode 3 clip 1, 2026-12-24). */
export const intoFilm = (argv = process.argv) => argv.slice(1).some(a => /(^|[\\/])(grab|capture|hooks)[^\\/]*\.mjs$/i.test(a));

/** From now on this script's chromium.launch() starts the fast browser. */
export function install(chromium, home = HOME) {
  if (process.env.FILM_FAST_BROWSER === '0' || chromium.__fast || intoFilm()) return;
  const launch = chromium.launch.bind(chromium); chromium.__fast = true;
  chromium.launch = async (o = {}) => {
    if (!mine(o)) return launch(o);
    const theirs = (o.args ?? []).filter(a => !/^--(use-angle|enable-gpu$|ignore-gpu-blocklist)/.test(a)), taken = [];
    try {
      for (let tries = 0; tries < 2; tries++) { // (the last job's Edge may still be shutting down in the first folder: then the next one)
        const folder = takeFolder(home); if (!folder) break; taken.push(folder);
        try {
          const context = await chromium.launchPersistentContext(folder.dir, { ...o, args: [...theirs, ...ARGS] }), browser = context.browser();
          if (!browser) { await context.close(); throw new Error('no browser handle'); }
          taken.pop(); browser.once('disconnected', folder.giveBack);
          const newPage = browser.newPage.bind(browser); browser.newPage = async (...a) => { const page = await newPage(...a); await page.addInitScript(tidy); return page; };
          return browser;
        } catch (e) {
          console.log(`[fast-browser] folder ${path.basename(folder.dir)} did not open: ${String(e.message).split('\n')[0].slice(0, 200)}`);
          try { rmSync(folder.dir, { recursive: true, force: true }); } catch { /* still held: the next job tries again */ }
        }
      }
    } finally { for (const f of taken) f.giveBack(); }
    console.log('[fast-browser] a plain browser instead'); return launch(o);
  };
}
