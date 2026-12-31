// Build a self-contained Interactive Theater Mode web movie (or clip) from any Blockyland film page in seconds,
// instead of hours of offline MP4 rendering.
//
// Usage (film/guides/THEATER_MODE.md):
//   node film/scripts/build-theater.mjs broken-blocks-2.html --in-place ^
//     --out="outputs/broken-blocks/episode 2 - The First Hegemon/broken-blocks-2-theater"
// Defaults are for speed, like the game: the Fast preset and no soundtrack. A soundtrack is added only when asked for:
// --audio=<wav> (made by film/scripts/export-soundtrack.mjs), or --sound=mix to mix it in the viewer's browser.
// --silent drops the soundtrack.mp3 an --in-place build would keep: the picture's times have moved, or no sound is wanted yet.
// --in-place rebuilds a bundle someone is watching (its folder locked by serve.mjs) and keeps its soundtrack.mp3.
// --watch keeps running and rebuilds whenever a file the film imports changes; the page open through serve.mjs
// (watch-theater.cmd) reloads itself after each build and comes back to the same moment.
import { build } from 'vite';
import { install as installWatchStory } from './watch-story.mjs';
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = { _: [] };
  for (const a of argv) {
    if (a.startsWith('--')) {
      const i = a.indexOf('=');
      if (i > 0) args[a.slice(2, i)] = a.slice(i + 1);
      else args[a.slice(2)] = true;
    } else args._.push(a);
  }
  return args;
}

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH;
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return 'ffmpeg'; } catch {}
  const winget = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages');
  if (existsSync(winget)) {
    for (const d of readdirSync(winget)) {
      if (!/ffmpeg/i.test(d)) continue;
      const sub = path.join(winget, d);
      for (const s of readdirSync(sub)) {
        const cand = path.join(sub, s, 'bin', 'ffmpeg.exe');
        if (existsSync(cand)) return cand;
      }
    }
  }
  throw new Error('ffmpeg not found (set FFMPEG_PATH or add ffmpeg to PATH)');
}

/** Copy a folder's files that are not there yet, differ in size or are older than their source (a copy keeps its source's time). The game's 4,700 pictures
 *  hardly ever change, and copying them twice a build was 6.6 of a build's 9 s, and as much again for the virus scanner (2026-12-24). */
function copyChanged(from, to) {
  let copied = 0;
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { copied += copyChanged(a, b); continue; }
    const st = statSync(a), had = statSync(b, { throwIfNoEntry: false });
    if (had && had.size === st.size && had.mtimeMs > st.mtimeMs - 2) continue; // (a copy older than its source is stale; a younger one was made from it)
    mkdirSync(to, { recursive: true }); copyFileSync(a, b); utimesSync(b, st.atime, st.mtime); copied++;
  }
  return copied;
}

function dirSize(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name), st = statSync(p);
    total += st.isDirectory() ? dirSize(p) : st.size;
  }
  return total;
}

const args = parseArgs(process.argv.slice(2));
const pageFile = args._[0];
if (!pageFile || !args.out) {
  console.error('Usage: node film/scripts/build-theater.mjs <page.html> --out=<dir> [--in-place] [--watch] [--from=0] [--to=180] [--audio=<file>] [--audioDir=<public sub-path>] [--quality=cinema] [--no-minify] [--draft]');
  process.exit(1);
}

let tStart = performance.now();
const root = path.resolve('.');
const from = args.from != null ? Number(args.from) : 0;
const to = args.to != null ? Number(args.to) : null;
const quality = args.quality || 'fast'; // the game's renderer; --quality=cinema for bloom and depth of field
const watch = Boolean(args.watch);
if (!watch) await (await import('./job-slots.mjs')).takeSlot('build', `build-theater ${path.basename(pageFile)}`); // machine-wide job slots (2026-12-19)

// 1. Clean & Vite-bundle the film page + Theater Mode into outDir (no publicDir bloat). --in-place builds next to an
// existing bundle and copies over it at the end: its folder may be locked by a running serve.mjs (EPERM on delete)
const finalDir = path.resolve(args.out), inPlace = Boolean(args['in-place']) && existsSync(finalDir);
const outDir = inPlace ? finalDir + '.__build' : finalDir;
if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const viteConfig = {
  configFile: false,
  root,
  base: './',
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: false,
    target: 'esnext',
    rollupOptions: { input: path.resolve(root, pageFile) },
    // --no-minify keeps function names, so a CPU profile of the bundle's load reads (outputs/cinema-lab/theater-load/)
    ...(args['no-minify'] ? { minify: false } : {}),
    // only the files the film imports are watched, so other work in the repository does not trigger a rebuild
    ...(watch ? { watch: { buildDelay: 600 } } : {}),
  },
};

const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let customChapters = null;
if (args.chapters) {
  try {
    customChapters = JSON.parse(args.chapters);
  } catch {
    // Also accept shell-safe pipe format: "485:Wall Duel|533:Ram IK|551.4:Vex-Ahl Sweep"
    const parsed = args.chapters.split('|').map(s => {
      const i = s.indexOf(':');
      return i > 0 ? { t: Number(s.slice(0, i)), title: s.slice(i + 1).trim() } : null;
    }).filter(x => x && Number.isFinite(x.t) && x.title);
    if (parsed.length) customChapters = parsed;
  }
}
const theaterConfig = {
  from,
  ...(to != null ? { to } : {}),
  audio: './soundtrack.mp3',
  audioOffset: from,
  quality,
  // --draft: a coarse preview that loads fast; the figures keep the cast kit's own paint (cineFigureSurface.js filmDraft)
  ...(args.draft ? { draft: true } : {}),
  // --film-look=off: the look the films had before 2026-12-22 (src/cinema/filmLook.js)
  ...(args['film-look'] ? { filmLook: args['film-look'] !== 'off' } : {}),
  ...(args.sound ? { sound: args.sound } : {}),
  subs: args.subs || 'bi',
  ...(args.camera ? { camera: args.camera } : {}),
  ...(args.rig ? { rig: args.rig } : {}),
  ...(customChapters ? { chapters: customChapters } : {}),
  ...(args.compare ? { compareToggle: true } : {}),
  ...(args.skillHud ? { skillHud: true } : {}),
  ...(to != null ? { clipLabel: args.label || `Clip · ${fmt(from)}–${fmt(to)}` } : {}),
};
// Live reload: serve.mjs tells the page over /__live when build-stamp.txt changes (each build writes it last). Served
// any other way (no /__live), the EventSource fails once and is closed.
const liveReload = `<script>try{const es=new EventSource('./__live');es.onmessage=e=>{if(e.data==='reload')location.reload()};`
  + `es.onerror=()=>{if(es.readyState===2)es.close()}}catch(e){}</script>`;

let round = 0;
function finish(buildMs) {
  // Rename <page>.html -> index.html and inject Theater Mode config so it opens straight into Theater Mode
  const builtHtml = path.join(outDir, path.basename(pageFile));
  const indexHtml = path.join(outDir, 'index.html');
  let html = readFileSync(builtHtml, 'utf8');
  const inject = `<script>window.__THEATER_CONFIG__ = ${JSON.stringify(theaterConfig)};</script>${liveReload}`;
  html = html.replace('</head>', `${inject}</head>`);
  writeFileSync(indexHtml, html, 'utf8');
  if (path.resolve(builtHtml) !== path.resolve(indexHtml)) rmSync(builtHtml);
  const builtAssets = new Set(existsSync(path.join(outDir, 'assets')) ? readdirSync(path.join(outDir, 'assets')) : []);

  // 2. Copy required assets (block, item, and mob entity textures + audio manifest). 'packs' holds the game's default
  // resource pack (faithful_64x, resourcePackManager.js), where the block textures actually load from: without it
  // every block in the bundle falls back to a flat colour (episode 2's theater, 2026-11-23). A --watch rebuild after
  // the first one changes only the code, so these are copied once.
  let audioMs = 0;
  if (round === 0) {
    for (const sub of ['blocks', 'block', 'items', 'entity', 'packs']) {
      const src = path.join(root, 'public', 'assets', sub);
      if (existsSync(src)) copyChanged(src, path.join(finalDir, 'assets', sub)); // (straight into the bundle, also with --in-place)
    }

    let audioDir = args.audioDir;
    if (!audioDir) {
      // Auto-detect audioDir from the film script referenced by the HTML page
      const m = readFileSync(path.resolve(root, pageFile), 'utf8').match(/src="\/?([^"]+\.js)"/);
      if (m) {
        const js = readFileSync(path.resolve(root, m[1]), 'utf8');
        const am = js.match(/audioDir:\s*['"]([^'"]+)['"]/);
        if (am) audioDir = am[1];
      }
    }
    if (audioDir) {
      // the director reads <audioDir>/audio/manifest.json (line timings, lip-sync); a film's audioDir may or may not
      // end in /audio (episode 2's bundles had no manifest at all before this)
      let cleanDir = audioDir.replace(/^\/+/, '').replace(/\/+$/, '');
      if (!existsSync(path.join(root, 'public', cleanDir, 'manifest.json')) && existsSync(path.join(root, 'public', cleanDir, 'audio', 'manifest.json'))) cleanDir += '/audio';
      const manSrc = path.join(root, 'public', cleanDir, 'manifest.json');
      if (existsSync(manSrc)) {
        const manDst = path.join(outDir, cleanDir, 'manifest.json');
        mkdirSync(path.dirname(manDst), { recursive: true });
        cpSync(manSrc, manDst);
        // --sound=mix mixes the soundtrack in the browser, which needs every voiced line
        if (args.sound === 'mix') cpSync(path.dirname(manSrc), path.dirname(manDst), { recursive: true });
      } else console.warn(`no voice manifest under public/${cleanDir}: the lines use estimated timings`);
    }

    // 3. Encode trimmed streaming soundtrack.mp3 (and optionally full MP3 into public/ for dev ?theater)
    if (args.audio && existsSync(path.resolve(args.audio))) {
      const ff = findFfmpeg();
      const tAudio0 = performance.now();
      const audioSrc = path.resolve(args.audio);
      const clipMp3 = path.join(outDir, 'soundtrack.mp3');
      const ffArgs = ['-y'];
      if (from > 0) ffArgs.push('-ss', String(from));
      if (to != null) ffArgs.push('-t', String(Math.max(1, to - from)));
      ffArgs.push('-i', audioSrc, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', clipMp3);
      execFileSync(ff, ffArgs, { stdio: 'ignore' });
      if (args.alsoPublic && audioDir) {
        const pubMp3 = path.join(root, 'public', audioDir.replace(/^\/+/, '').replace(/\/audio\/?$/, ''), 'soundtrack.mp3');
        execFileSync(ff, ['-y', '-i', audioSrc, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', pubMp3], { stdio: 'ignore' });
      }
      audioMs = Math.round(performance.now() - tAudio0);
    }
  }

  // 4. Write zero-dependency local launcher (serve.mjs + watch-theater.cmd) for one-click playback
  writeFileSync(path.join(outDir, 'serve.mjs'), `// Zero-dependency static server for this Interactive Theater Movie.
// It also reloads the open page when the bundle is rebuilt: build-theater.mjs writes build-stamp.txt last, and every
// page listening on /__live is told to reload (it comes back to the same moment, cineTheater.js).
import http from 'node:http';
import { createReadStream, existsSync, statSync, watchFile } from 'node:fs';
import { exec } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.svg': 'image/svg+xml' };
const live = new Set();
watchFile(path.join(root, 'build-stamp.txt'), { interval: 700 }, (cur, prev) => {
  if (cur.mtimeMs === prev.mtimeMs) return;
  console.log(new Date().toLocaleTimeString(), 'new build: reloading', live.size, 'page(s)');
  for (const res of live) res.write('data: reload\\n\\n');
});
const server = http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]);
  if (clean === '/__live') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(': live\\n\\n');
    live.add(res);
    req.on('close', () => live.delete(res));
    return;
  }
  const rel = clean === '/' ? 'index.html' : clean.replace(/^\\/+/, '');
  const full = path.resolve(root, rel);
  if (!full.startsWith(root) || !existsSync(full) || statSync(full).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
  const stat = statSync(full), ext = path.extname(full).toLowerCase(), type = MIME[ext] || 'application/octet-stream';
  const head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', ...(ext === '.html' ? { 'Cache-Control': 'no-cache' } : {}) };
  if (req.method === 'HEAD') { res.writeHead(200, { ...head, 'Content-Length': stat.size }); res.end(); return; }
  const range = req.headers.range;
  if (range) {
    const [a, b] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(a, 10) || 0, end = b ? parseInt(b, 10) : stat.size - 1;
    res.writeHead(206, { ...head, 'Content-Range': \`bytes \${start}-\${end}/\${stat.size}\`, 'Content-Length': end - start + 1 });
    createReadStream(full, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { ...head, 'Content-Length': stat.size });
    createReadStream(full).pipe(res);
  }
});
server.listen(0, '127.0.0.1', () => {
  const url = \`http://127.0.0.1:\${server.address().port}/\`;
  console.log('Theater Movie ready at', url, '(Ctrl+C to close; the page reloads itself after a rebuild)');
  if (!process.argv.includes('--no-open')) {
    const cmd = process.platform === 'win32' ? \`start "" "\${url}"\` : process.platform === 'darwin' ? \`open "\${url}"\` : \`xdg-open "\${url}"\`;
    exec(cmd);
  }
});
`, 'utf8');
  writeFileSync(path.join(outDir, 'watch-theater.cmd'), `@echo off\r\ncd /d "%~dp0"\r\nnode serve.mjs\r\n`, 'utf8');

  // 5. --in-place: copy the new build over the bundle being watched (files replaced, folder kept), keeping its
  // soundtrack.mp3 unless this build made a new one; remove it yourself if the film's timing changed (THEATER_MODE.md).
  // The old build's code files (hashed names in assets/) are removed, so rebuilds do not pile up.
  if (inPlace) {
    cpSync(outDir, finalDir, { recursive: true, force: true });
    rmSync(outDir, { recursive: true, force: true });
    const assetsDir = path.join(finalDir, 'assets');
    if (existsSync(assetsDir)) {
      for (const name of readdirSync(assetsDir)) {
        const p = path.join(assetsDir, name);
        if (!builtAssets.has(name) && statSync(p).isFile()) rmSync(p, { force: true });
      }
    }
  }
  const shown = inPlace ? finalDir : outDir;
  if (args.silent) rmSync(path.join(shown, 'soundtrack.mp3'), { force: true });
  // The films' look: its textures (film/look, 48 MB) are the same in every bundle, so they are hard links to the one copy
  // on this disk and take no room of their own; on another disk they are copied. Copy a bundle elsewhere and it holds them.
  if (round === 0 && args['film-look'] !== 'off') {
    const from = path.join(root, 'film', 'look'), to = path.join(shown, 'look');
    for (const name of readdirSync(from, { recursive: true })) {
      const a = path.join(from, name), b = path.join(to, name), st = statSync(a); if (st.isDirectory()) continue;
      const had = existsSync(b) ? statSync(b) : null; if (had && had.ino === st.ino) continue; if (had) rmSync(b);
      mkdirSync(path.dirname(b), { recursive: true }); try { linkSync(a, b); } catch { cpSync(a, b); }
    }
  }
  // a story's clip (theater0, theater1, ...): the folder above gets watch-story.cmd, the whole story in one page
  if (/^theater\d+[a-z]?$/.test(path.basename(shown))) installWatchStory(path.dirname(shown));
  // written last: serve.mjs reloads the open page when it changes
  writeFileSync(path.join(shown, 'build-stamp.txt'), `${new Date().toISOString()}\n`, 'utf8');
  const totalMs = Math.round(performance.now() - tStart);
  if (round === 0) {
    const totalMB = (dirSize(shown) / (1024 * 1024)).toFixed(2);
    console.log(`Built Interactive Theater Movie in ${(totalMs / 1000).toFixed(2)}s (vite ${(buildMs / 1000).toFixed(2)}s, audio ${(audioMs / 1000).toFixed(2)}s)`);
    console.log(`Output: ${shown} (${totalMB} MB)${inPlace ? ' (updated in place: an open page reloads itself)' : ''}`);
    console.log(existsSync(path.join(shown, 'soundtrack.mp3')) ? 'Sound: soundtrack.mp3' : `Sound: ${args.sound === 'mix' ? 'mixed in the browser on Play' : 'none (subtitles only); make one with film/scripts/export-soundtrack.mjs + --audio'}`);
    console.log(`Watch:  double-click watch-theater.cmd  OR  node "${path.join(shown, 'serve.mjs')}"`);
  } else {
    console.log(`${new Date().toLocaleTimeString()} rebuilt in ${(totalMs / 1000).toFixed(1)}s: the open page reloads`);
  }
  round++;
}

if (!watch) {
  const tBuild0 = performance.now();
  await build(viteConfig);
  finish(Math.round(performance.now() - tBuild0));
} else {
  const watcher = await build(viteConfig);
  let tBuild0 = performance.now();
  watcher.on('event', ev => {
    if (ev.code === 'START') { tStart = tBuild0 = performance.now(); if (round > 0) console.log(`${new Date().toLocaleTimeString()} code changed: rebuilding…`); }
    else if (ev.code === 'BUNDLE_END') {
      ev.result?.close?.();
      try { finish(Math.round(performance.now() - tBuild0)); } catch (e) { console.error('finishing the bundle failed:', e.message); }
    } else if (ev.code === 'ERROR') {
      ev.result?.close?.();
      console.error(`${new Date().toLocaleTimeString()} build failed (the open page keeps the last good build): ${ev.error?.message ?? ev.error}`);
    }
  });
  console.log('Watching the film\'s code; Ctrl+C to stop.');
}
