// Watch a whole story in one page: one server for every Theater clip of a folder, the next clip loading in the
// background while you watch, so it starts the moment this one ends.
//
//   node film/scripts/watch-story.mjs "outputs/broken-blocks/episode 3 - The First Hegemon/theater_mode_clips"
//     [--clip=5]      start at this clip (default: the first)
//     [--ahead=1]     how many clips to load ahead (each holds its whole world in memory and on the GPU)
//     [--port=4303]   the port (default: one of its own for each folder, so the browser's cache is still good tomorrow)
//     [--install]     only write watch-story.cmd into the folder, for a double-click, and stop
//     [--no-open]     do not open the browser
//
// It needs nothing of the clips: any bundle of build-theater.mjs plays in it as it is, and a clip built again reloads
// itself. How it works:
//   - Every clip is an iframe at an address of its own (127.0.1.<n>, this machine only). A browser gives each address a
//     process of its own, so the seconds a clip spends building its world do not stop the one being watched. (On one
//     address all clips would share one thread.)
//   - A clip not on the screen lies outside the window at its full size: it loads and draws its first picture, and then
//     the browser stops its frames until it is shown.
//   - serve() adds BRIDGE to each clip's page: it tells the player when the clip is ready and when it has ended, and
//     takes "play" and "pause".
import http from 'node:http';
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, unwatchFile, watchFile, writeFileSync } from 'node:fs';
import { exec } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { guardGpuLoss } from '../../src/cinema/cineGpuLoss.js';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.svg': 'image/svg+xml' };

/** A clip's name and its place in the story: a number (12), or a number and a letter (12b, 12c: clips put in after clip 12 without giving every later clip a new number). */
export const clipId = s => (/^\d+$/.test(s) ? +s : String(s));
export const inOrder = (a, b) => parseInt(a) - parseInt(b) || String(a).localeCompare(String(b));
/** The clips of a folder in story order: theater0, theater1, ... that hold a built page. */
export function clipsOf(folder) {
  return readdirSync(folder, { withFileTypes: true }).filter(d => d.isDirectory() && /^theater\d+[a-z]?$/.test(d.name) && existsSync(path.join(folder, d.name, 'index.html')))
    .map(d => { const n = clipId(d.name.slice(7)), title = readFileSync(path.join(folder, d.name, 'index.html'), 'utf8').match(/<title>([^<]*)/)?.[1] ?? ''; return { n, dir: path.join(folder, d.name), title: title.replace(/\s*·[^·]*,\s*clip \d+[a-z]?\s*$/i, '') || `Clip ${n}` }; })
    .sort((a, b) => inOrder(a.n, b.n));
}
/** Write watch-story.cmd into a story's folder, for a double-click; true when it was not there yet. Every clip's build calls this (build-theater.mjs). */
export function install(folder) {
  const file = path.join(folder, 'watch-story.cmd'), at = path.relative(path.resolve(folder), fileURLToPath(import.meta.url)), text = `@echo off\r\ncd /d "%~dp0"\r\nnode "${at}" .\r\nif errorlevel 1 pause\r\n`;
  if (existsSync(file) && readFileSync(file, 'utf8') === text) return false; writeFileSync(file, text); return true;
}
/** The clip's own address; clip numbers stay under 250 (clip 12b: 127.0.3.13). */
export const hostOf = n => `127.0.${1 + (/[a-z]$/.test(n) ? String(n).charCodeAt(String(n).length - 1) - 96 : 0)}.${parseInt(n) + 1}`;
/** A port of the folder's own, the same every day. */
export const portOf = folder => 4200 + [...path.resolve(folder).toLowerCase()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 700;

// In the clip's page. Its fullscreen button asks the player, which stays when the clips change.
function bridge(guardGpuLoss) {
  const tell = (type, more) => parent.postMessage({ watchStory: type, ...more }, '*'), t0 = performance.now();
  let th = null, wanted = false, over = false, full = false, last = null; guardGpuLoss(() => { th?.pause(); tell('lost'); });
  Element.prototype.requestFullscreen = async () => tell('fullscreen'); Document.prototype.exitFullscreen = async () => tell('fullscreen');
  Object.defineProperty(document, 'fullscreenElement', { get: () => (full ? document.documentElement : null) });
  addEventListener('message', async e => {
    if (e.source !== parent) return; const m = e.data?.watchStory;
    if (m === 'full') full = e.data.on;
    if (m === 'play') { wanted = true; over = false; if (th) { wanted = false; if (e.data.fromStart) th.seek(th.getMetrics().clipFrom); await th.play(); } }
    if (m === 'pause') { wanted = false; th?.pause(); }
  });
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ((k === 'n' || k === 'p') && !e.ctrlKey && !e.metaKey && !e.altKey) tell('key', { key: k }); });
  addEventListener('pointermove', () => tell('stir'));
  const wait = setInterval(() => {
    if (!window.pilot?.theater) { if (document.getElementById('error')?.textContent) tell('failed'); return; }
    clearInterval(wait); th = window.pilot.theater; const m = th.getMetrics();
    tell('ready', { ms: Math.round(performance.now() - t0), length: m.clipTo - m.clipFrom }); if (wanted) { wanted = false; th.play(); }
    setInterval(() => { // the end: the position came to the last moment by playing, not by a drag of the bar
      const { position: p, clipTo } = th.getMetrics(), step = last === null ? 0 : p - last; last = p;
      if (p < clipTo - .06) over = false; else if (!over && step > 0 && step < 3) { over = true; tell('ended'); }
    }, 120);
  }, 100);
}
export const BRIDGE = `<script>(${bridge})(${guardGpuLoss})</script>`;

// The player: the top page.
function player(CLIPS, AHEAD, START) {
  const $ = id => document.getElementById(id), held = new Map(); let at = -1, ahead = AHEAD, auto = true, begun = false, hide = 0;
  const say = (n, m) => held.get(n)?.frame.contentWindow?.postMessage({ watchStory: m.type, ...m }, '*');
  const state = n => { const h = held.get(n); return h ? h.failed ? 'failed' : h.ready ? 'ready' : 'loading' : ''; };
  window.story = { held, get at() { return CLIPS[at]?.n; }, go: n => go(CLIPS.findIndex(c => c.n === n)), state }; // (for a test)
  function hold(i) { // start loading a clip, off the screen
    const c = CLIPS[i]; if (!c || held.has(c.n)) return; const frame = document.createElement('iframe');
    frame.allow = 'autoplay; fullscreen'; frame.title = c.title; frame.src = c.url; frame.className = 'off'; $('stage').append(frame); held.set(c.n, { frame, since: performance.now(), ready: false }); paint();
  }
  /** The clip on the screen, then the ones after it, one at a time; every other is let go. */
  function tend() {
    const keep = new Set(); for (let i = at; i <= at + ahead && i < CLIPS.length; i++) keep.add(CLIPS[i].n);
    for (const [n, h] of held) if (!keep.has(n)) { h.frame.remove(); held.delete(n); }
    for (let i = at; i <= at + ahead && i < CLIPS.length; i++) { hold(i); if (!held.get(CLIPS[i].n).ready && !held.get(CLIPS[i].n).failed) break; }
    paint();
  }
  function go(i, play = begun) {
    if (i < 0 || i >= CLIPS.length || i === at) return; if (at >= 0) say(CLIPS[at].n, { type: 'pause' });
    at = i; ahead = AHEAD; begun ||= play; const n = CLIPS[at].n; tend(); for (const [k, h] of held) h.frame.className = k === n ? '' : 'off';
    if (play) say(n, { type: 'play', fromStart: true }); held.get(n).play = play; $('over').hidden = true; held.get(n).frame.focus(); history.replaceState(null, '', `#${n}`); document.title = `${n} · ${CLIPS[at].title}`; stir(); paint();
  }
  function paint() {
    const c = CLIPS[at]; if (!c) return; const next = CLIPS[at + 1], s = next && state(next.n);
    $('wait').hidden = state(c.n) !== 'loading'; $('wait').textContent = `Loading clip ${c.n} · ${c.title}…`; $('now').value = String(at);
    $('next').textContent = next ? `Next: ${next.n} · ${next.title} ▸` : 'The last clip'; $('next').disabled = !next; $('prev').disabled = at < 1;
    $('ready').textContent = !next ? '' : s === 'ready' ? 'ready' : s === 'failed' ? 'did not load' : s === 'loading' ? 'loading…' : 'waiting'; $('ready').className = s;
  }
  function stir() { $('bar').classList.remove('away'); clearTimeout(hide); hide = setTimeout(() => $('bar').classList.add('away'), 2600); }
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  document.addEventListener('fullscreenchange', () => { for (const n of held.keys()) say(n, { type: 'full', on: Boolean(document.fullscreenElement) }); });
  addEventListener('message', e => {
    const hit = [...held].find(([, h]) => h.frame.contentWindow === e.source), m = e.data?.watchStory; if (!hit || !m) return; const [n, h] = hit, mine = n === CLIPS[at].n;
    if (m === 'ready') { const again = h.ready; h.ready = true; h.failed = false; h.ms = e.data.ms; say(n, { type: 'full', on: Boolean(document.fullscreenElement) }); if (!again && mine && h.play) say(n, { type: 'play' }); tend(); }
    if (m === 'lost') { ahead = 0; h.ready = false; h.play = false; tend(); } // (the graphics card ran out of room: the clips loaded ahead are let go, so this one can come back; loading ahead begins again at the next clip)
    if (m === 'failed') { h.failed = true; tend(); }
    if (m === 'stir' && mine) { stir(); }
    if (m === 'key') go(at + (e.data.key === 'n' ? 1 : -1), true);
    if (m === 'fullscreen') fullscreen();
    if (m === 'ended' && mine) { h.ended = performance.now(); if (auto && at + 1 < CLIPS.length) go(at + 1, true); else { $('over').hidden = at + 1 < CLIPS.length; stir(); } }
  });
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === 'n') go(at + 1, true); if (k === 'p') go(at - 1, true); if (k === 'f') fullscreen(); });
  addEventListener('pointermove', stir);
  for (const [i, c] of CLIPS.entries()) $('now').add(new Option(`${c.n} · ${c.title}`, String(i)));
  $('now').onchange = e => go(+e.target.value, true); $('next').onclick = () => go(at + 1, true); $('prev').onclick = () => go(at - 1, true);
  $('auto').onclick = e => { auto = !auto; e.target.classList.toggle('on', auto); e.target.textContent = `Play on: ${auto ? 'yes' : 'no'}`; };
  const from = CLIPS.findIndex(c => String(c.n) === (location.hash.slice(1) || String(START))); go(Math.max(0, from), false);
}

/** The top page's html. */
export function page(clips, port, { ahead = 1, start = clips[0]?.n ?? 0, name = 'The story' } = {}) {
  const list = JSON.stringify(clips.map(c => ({ n: c.n, title: c.title, url: `http://${hostOf(c.n)}:${port}/` }))).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name.replace(/</g, '&lt;')}</title><style>
html,body{margin:0;height:100%;background:#000;overflow:hidden;color:#efe8d8;font:500 14px/1.3 system-ui,sans-serif}
#stage{position:fixed;inset:0;overflow:hidden}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}iframe.off{transform:translateX(-300vw)}
#bar{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;gap:10px;align-items:center;padding:10px 14px;background:linear-gradient(#000c,#0000);transition:opacity .35s}
#bar.away:not(:hover):not(:focus-within){opacity:0}button,select{font:inherit;color:inherit;background:#18201cd9;border:1px solid #fff3;border-radius:7px;padding:6px 11px;max-width:32vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button:not(:disabled){cursor:pointer}button:hover:not(:disabled){background:#2c3a33}button:disabled{opacity:.45}#auto.on{border-color:#9fd8a8}#gap{flex:1}#ready{min-width:62px;opacity:.75}#ready.ready{color:#9fe0ab;opacity:1}#ready.failed{color:#ff9a8a;opacity:1}
#wait,#over{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:4;padding:14px 22px;border-radius:10px;background:#0a0e0cd9;font-size:17px;pointer-events:none}[hidden]{display:none!important}</style></head><body>
<div id="stage"></div><div id="wait" hidden></div><div id="over" hidden>The end</div>
<div id="bar"><button id="prev" title="P">◂ Back</button><select id="now" title="Go to a clip"></select><button id="auto" class="on" title="Go on to the next clip by itself">Play on: yes</button><span id="gap"></span><span id="ready"></span><button id="next" title="N"></button></div>
<script>(${player})(${list}, ${ahead}, ${JSON.stringify(start)});</script></body></html>`;
}

/** One file of a clip's folder; its page with the bridge in it. */
function serve(clip, live, req, res) {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/__live') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' }); res.write(': live\n\n'); live.add(res); req.on('close', () => live.delete(res)); return; }
  const full = path.resolve(clip.dir, url === '/' ? 'index.html' : url.replace(/^\/+/, ''));
  if (!full.startsWith(clip.dir + path.sep) || !existsSync(full) || statSync(full).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
  const stat = statSync(full), ext = path.extname(full).toLowerCase(), tag = `"${stat.size}-${Math.round(stat.mtimeMs)}"`;
  // A name with the build's own hash never changes its contents; anything else is asked for again and answered "as before".
  const head = { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', ETag: tag, 'Cache-Control': ext === '.js' && /-[\w-]{8}\.js$/.test(full) ? 'max-age=31536000, immutable' : 'no-cache' };
  if (ext === '.html') { const html = readFileSync(full, 'utf8').replace('</head>', () => `${BRIDGE}</head>`); res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(html) }); res.end(req.method === 'HEAD' ? undefined : html); return; }
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return; }
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? ''), start = m ? m[1] ? +m[1] : Math.max(0, stat.size - +m[2]) : 0, end = m && m[1] && m[2] ? Math.min(+m[2], stat.size - 1) : stat.size - 1;
  if (m && start > end) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); res.end(); return; }
  res.writeHead(m ? 206 : 200, { ...head, ...(m ? { 'Content-Range': `bytes ${start}-${end}/${stat.size}` } : {}), 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD') res.end(); else createReadStream(full, { start, end }).on('error', () => res.destroy()).pipe(res);
}

/** Serve a folder's story: { url, close }. Only this machine can reach it. */
export async function watchStory(folder, { port = portOf(folder), ahead = 1, clip } = {}) {
  folder = path.resolve(folder); const clips = clipsOf(folder); if (!clips.length) throw new Error(`no built clips (theater0, theater1, ...) in ${folder}`);
  const name = path.basename(path.dirname(folder)), servers = [];
  const listen = (host, on) => new Promise((ok, no) => { const s = http.createServer(on); s.once('error', no); s.listen(port, host, () => { servers.push(s); ok(); }); });
  const watched = [], close = () => { for (const s of servers) { s.closeAllConnections(); s.close(); } for (const f of watched) f(); };
  const served = new Map(), add = c => { // one clip's address; a clip built while the story is open is added when the page is loaded again
    if (served.has(c.n)) return served.get(c.n);
    const live = new Set(), stamp = path.join(c.dir, 'build-stamp.txt'), up = listen(hostOf(c.n), (req, res) => serve(c, live, req, res)).then(() => {
      watchFile(stamp, { interval: 1500 }, (a, b) => { if (a.mtimeMs !== b.mtimeMs && a.mtimeMs) for (const r of live) r.write('data: reload\n\n'); }); watched.push(() => unwatchFile(stamp));
    }); served.set(c.n, up); return up;
  };
  try {
    await listen('127.0.0.1', async (req, res) => { if (req.url.split('?')[0] !== '/') { res.writeHead(404); res.end(); return; } const now = []; for (const c of clipsOf(folder)) try { await add(c); now.push(c); } catch { served.delete(c.n); }
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' }); res.end(page(now, port, { ahead, start: clip ?? clips[0].n, name })); });
    for (const c of clips) await add(c);
  } catch (e) { close(); throw e; }
  return { url: `http://127.0.0.1:${port}/`, clips, close };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, folder = args.find(a => !a.startsWith('--'));
  if (!folder) throw new Error('usage: node film/scripts/watch-story.mjs <theater_mode_clips folder> [--clip=N] [--ahead=1] [--port=N] [--install] [--no-open]');
  if (args.includes('--install')) {
    console.log(`${install(folder) ? 'wrote' : 'already there:'} ${path.join(folder, 'watch-story.cmd')}`);
  } else {
    const port = +opt('port', portOf(folder)), show = u => { if (!args.includes('--no-open')) exec(process.platform === 'win32' ? `start "" "${u}"` : process.platform === 'darwin' ? `open "${u}"` : `xdg-open "${u}"`); };
    try { const s = await watchStory(folder, { port, ahead: +opt('ahead', 1), clip: opt('clip') === undefined ? undefined : clipId(opt('clip')) }); console.log(`${s.clips.length} clips at ${s.url} (close this window to stop)`); show(s.url); }
    catch (e) { if (e.code !== 'EADDRINUSE') throw e; console.log(`already being served: http://127.0.0.1:${port}/`); show(`http://127.0.0.1:${port}/`); }
  }
}
