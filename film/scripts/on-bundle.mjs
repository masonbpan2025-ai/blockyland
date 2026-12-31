#!/usr/bin/env node
// Run any film check on a built Theater bundle instead of the page's sources (film/README.md, "Running the checks fast").
//
//   node film/scripts/heavy.mjs node film/scripts/on-bundle.mjs <bundle-dir> <film/scripts/check-...mjs> <page.html> [the check's own flags]
//   e.g. node film/scripts/heavy.mjs node film/scripts/on-bundle.mjs "outputs/<theme>/<film>/theater_mode_clips/theater6" \
//          film/scripts/check-film-solids.mjs broken-blocks-1-clip06.html --nodraw --from=0 --to=10
//
// The check runs unchanged. Its `import { createServer } from 'vite'` is resolved (a module hook) to a static server
// over the bundle, so the page loads already built: about a minute with the sweep instead of 3-20 minutes from Vite's
// dev server. Run it from the repository root, through heavy.mjs like any page load. The page name is the source page
// the bundle was built from: the check uses it for its output folder and its record, the server ignores it.
// Any other script that loads a page through Vite's createServer runs the same way: episode 1's clips/soundExport.mjs
// exports the same samples from a bundle in 2 minutes instead of 5 (clips/deliver.sh does).
//
// What the server serves:
// - any top-level `*.html` (the check's page, whatever its name) and `/`: the bundle's index.html, WITHOUT its
//   `window.__THEATER_CONFIG__` and its live-reload script, so the page runs exactly as the source page does under the
//   check's query (?export, ?theater, ...). ON_BUNDLE_KEEP_CONFIG=1 keeps them (the page then opens as the bundle does).
//   A bundle cut from a longer film (its config's from/to) therefore loads the whole film, as the source page does.
// - the bundle's own files, then `public/` (the voices and sounds a bundle does not copy: the soundtrack an export mixes).
// - a repo module the check imports into the page (`import('/src/cinema/cineHeld.js')`, `/src/outfitLayers.js`,
//   `/src/cinema/cineActing.js`, `cineFaceAct.js`, `cineStory.js`, `/film/scripts/background-three.js`; any other
//   `/src/...` or `/film/...` .js/.mjs as well): bundled on request by rolldown with its imports, cached under
//   node_modules/.on-bundle-cache/ (rebuilt when one of its files changes), with `three` left out and served as
//   `/@on-bundle/three.js`: the page's OWN three when the page exposes it as `window.pilot.THREE` (every episode-1 clip
//   and skill-test film does), so `instanceof` and three's state are the page's; else three from node_modules/three/build
//   (a second copy, said in the page's console). Nothing is written under src/ or film/.
// - `/__live` answers 204 (no live reload).
//
// What does not work, or differs:
// - A repo module injected into the page is a second copy of that module (its own module-level state), as in no
//   Vite run. The checks' helpers keep no state the film fills, so the findings are the same (proven for solids and
//   background on clip 6 of Ashes of the Oath, 2026-12-07: film/README.md, "Running the checks fast").
// - The findings are about the bundle: what the code was when it was built. When a source file of the page is newer than
//   the bundle's build-stamp.txt, it says so at the start, and the check's record (checks.json, the render gate) is NOT
//   written: rebuild the bundle, or run the check on the page.
// - A check that needs Vite itself (its module graph, HMR, `build`) cannot run this way; none of the check-film-*.mjs
//   does. Checks that take a bundle folder already (check-theater-*.mjs) need no shim.
// - A file the page asks for that is in neither the bundle, public/ nor the repo is a 404, printed as `[on-bundle] 404`.
import { registerHooks } from 'node:module';
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { takeSlot } from "./job-slots.mjs"; // machine-wide job slots (the user, 2026-12-19: queue jobs so the machine is not overloaded)

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..', '..');
const ROLE = new URL(import.meta.url).searchParams.get('role');
const VERSION = 'on-bundle-1';
const CACHE = path.join(ROOT, 'node_modules', '.on-bundle-cache');
const THREE_BUILD = path.join(ROOT, 'node_modules', 'three', 'build');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

// ---------------------------------------------------------------------------------------------- the server (role=vite)
const inside = (root, rel) => {
  const file = path.resolve(root, rel);
  return (file === root || file.startsWith(root + path.sep)) && existsSync(file) && statSync(file).isFile() ? file : null;
};

/** index.html as the source page: the Theater config and the live-reload script taken out (unless asked to keep them). */
function pageHtml(bundle, keep) {
  let html = readFileSync(path.join(bundle, 'index.html'), 'utf8');
  if (!keep) html = html.replace(/<script>window\.__THEATER_CONFIG__\s*=[\s\S]*?<\/script>/, '')
    .replace(/<script>try\{const es=new EventSource\('\.\/__live'\)[\s\S]*?<\/script>/, '');
  return html;
}

let threeShim = null;
/** `three` for the modules bundled here: the page's own (window.pilot.THREE) when it has every export, else a copy. */
async function threeModule() {
  if (threeShim) return threeShim;
  const names = Object.keys(await import(pathToFileURL(path.join(THREE_BUILD, 'three.module.js')).href)).filter(n => n !== 'default');
  threeShim = `// on-bundle.mjs: three for a module the check injects; the page's own when window.pilot.THREE has every export
const N = ${JSON.stringify(names)}, P = globalThis.pilot?.THREE;
const own = !!P && N.every(k => k in P);
if (!own) console.warn('[on-bundle] the page exposes no complete window.pilot.THREE: an injected module uses its own copy of three');
const T = own ? P : await import('/@on-bundle/three/three.module.js');
export const { ${names.join(', ')} } = T;
`;
  return threeShim;
}

const building = new Map();
/** A repo module, bundled with its imports (three left out), cached until one of its files changes. */
function bundled(rel) {
  if (!building.has(rel)) building.set(rel, (async () => {
    const entry = path.join(ROOT, rel), key = rel.replace(/[^\w.-]+/g, '_'), out = path.join(CACHE, key), meta = `${out}.json`;
    try {
      const m = JSON.parse(readFileSync(meta, 'utf8'));
      if (m.version === VERSION && existsSync(out) && m.files.every(([f, t, s]) => { try { const st = statSync(f); return st.mtimeMs === t && st.size === s; } catch { return false; } })) return out;
    } catch { /* not cached yet */ }
    const { rolldown } = await import('rolldown');
    const b = await rolldown({ input: entry, cwd: ROOT, platform: 'browser', external: [/^three$/], logLevel: 'silent' });
    try {
      const { output } = await b.generate({ format: 'esm', paths: { three: '/@on-bundle/three.js' }, codeSplitting: false });
      const chunk = output.find(o => o.type === 'chunk');
      mkdirSync(CACHE, { recursive: true });
      writeFileSync(out, chunk.code);
      const files = (chunk.moduleIds ?? [entry]).filter(f => path.isAbsolute(f) && existsSync(f)).map(f => { const st = statSync(f); return [f, st.mtimeMs, st.size]; });
      writeFileSync(meta, JSON.stringify({ version: VERSION, entry: rel, files }));
      console.log(`[on-bundle] bundled /${rel} (${files.length} module(s), ${Math.round(chunk.code.length / 1024)} KB) into ${path.relative(ROOT, out)}`);
      return out;
    } finally { await b.close(); }
  })().finally(() => building.delete(rel)));
  return building.get(rel);
}

function send(req, res, file, type) {
  const stat = statSync(file), head = { 'Content-Type': type ?? MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (range && req.method !== 'HEAD') {
    const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], stat.size - 1) : stat.size - 1;
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...head, 'Content-Length': stat.size });
  if (req.method === 'HEAD') res.end(); else createReadStream(file).pipe(res);
}

/** Vite's createServer, as the checks use it: listen(), resolvedUrls.local[0], close(). */
export async function createServer() {
  const cfg = JSON.parse(process.env.ON_BUNDLE_CONFIG || '{}');
  if (!cfg.bundle) throw new Error('on-bundle: no bundle (run the check through film/scripts/on-bundle.mjs)');
  const bundle = cfg.bundle, pub = path.join(ROOT, 'public');
  const handle = async (req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname).replace(/^\/+/, '');
    if (rel === '__live') { res.writeHead(204).end(); return; }
    if (!rel || /^[^/]+\.html$/.test(rel)) {
      const html = pageHtml(bundle, cfg.keep);
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' }).end(html);
      return;
    }
    if (rel === '@on-bundle/three.js') { res.writeHead(200, { 'Content-Type': MIME['.js'] }).end(await threeModule()); return; }
    if (rel.startsWith('@on-bundle/three/')) { const f = inside(THREE_BUILD, rel.slice('@on-bundle/three/'.length)); if (f) return send(req, res, f); }
    const own = inside(bundle, rel);
    if (own) return send(req, res, own);
    if (/^(src|film)\/.+\.m?js$/.test(rel) && inside(ROOT, rel)) return send(req, res, await bundled(rel), MIME['.js']);
    const asset = inside(pub, rel) ?? (/^(src|film)\//.test(rel) ? inside(ROOT, rel) : null);
    if (asset) return send(req, res, asset);
    if (!/favicon\.ico$/.test(rel)) console.log(`[on-bundle] 404 /${rel}`);
    res.writeHead(404).end('Not found');
  };
  const server = http.createServer((req, res) => handle(req, res).catch(e => {
    console.log(`[on-bundle] 500 ${req.url}: ${e.message}`);
    if (!res.headersSent) res.writeHead(500); res.end(String(e.message));
  }));
  const adapter = {
    httpServer: server,
    resolvedUrls: { local: [], network: [] },
    async listen() {
      await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
      adapter.resolvedUrls.local = [`http://127.0.0.1:${server.address().port}/`];
      return adapter;
    },
    async close() { server.closeAllConnections?.(); await new Promise(resolve => server.close(resolve)); },
    printUrls() {},
  };
  return adapter;
}

// ------------------------------------------------------------------------------------------------------- the run
async function main() {
  const [bundleArg, checkArg, page, ...flags] = process.argv.slice(2);
  if (!bundleArg || !checkArg || !page) {
    console.error('usage: node film/scripts/on-bundle.mjs <bundle-dir> <film/scripts/check-...mjs> <page.html> [the check\'s own flags]');
    process.exit(2);
  }
  const bundle = path.resolve(bundleArg), check = path.resolve(checkArg);
  if (!existsSync(path.join(bundle, 'index.html'))) { console.error(`on-bundle: ${bundle} has no index.html (a Theater bundle: build-theater.mjs)`); process.exit(2); }
  if (!existsSync(check)) { console.error(`on-bundle: no check ${check}`); process.exit(2); }
  await takeSlot('page', `on-bundle ${path.basename(check)} ${path.relative(ROOT, bundle) || bundle}`);
  const t0 = Date.now(), keep = process.env.ON_BUNDLE_KEEP_CONFIG === '1';

  // the bundle against its sources: newer sources mean the findings are about older code, and nothing is recorded
  const stampFile = path.join(bundle, 'build-stamp.txt');
  const built = existsSync(stampFile) ? (Date.parse(readFileSync(stampFile, 'utf8').trim()) || statSync(stampFile).mtimeMs) : 0;
  let newer = [];
  if (existsSync(page)) {
    try {
      const { filmSources } = await import(pathToFileURL(path.join(ROOT, 'film', 'scripts', 'checkStamps.mjs')).href);
      newer = (await filmSources(page)).filter(f => { try { return statSync(f).mtimeMs > built + 1000; } catch { return false; } });
    } catch (e) { console.log(`[on-bundle] (could not list the page's sources: ${e.message})`); }
  }
  const stale = !built || newer.length > 0;
  console.log(`[on-bundle] ${path.basename(check)} on ${path.relative(ROOT, bundle) || bundle} (built ${built ? new Date(built).toISOString() : 'at an unknown time: no build-stamp.txt'}) as ${page}${keep ? ', its Theater config kept' : ''}`);
  if (stale) console.log(`[on-bundle] STALE: ${newer.length ? `${newer.length} source file(s) newer than the bundle (${newer.slice(0, 3).map(f => path.relative(ROOT, path.resolve(f)).split(path.sep).join('/')).join(', ')}${newer.length > 3 ? ', ...' : ''})` : 'the bundle has no build time'}: the findings are about the bundle; the check's record is not written`);

  process.env.ON_BUNDLE_CONFIG = JSON.stringify({ bundle, keep });
  const selfUrl = pathToFileURL(SELF).href, checkUrl = pathToFileURL(check).href;
  const stampsUrl = pathToFileURL(path.join(ROOT, 'film', 'scripts', 'checkStamps.mjs')).href;
  const stampsShim = 'data:text/javascript,' + encodeURIComponent(`export * from ${JSON.stringify(stampsUrl)};
export async function recordCheck() { console.log('[on-bundle] not recorded in checks.json: the bundle is older than its sources'); }`);
  registerHooks({
    resolve(specifier, context, next) {
      const parent = context.parentURL ?? '';
      if (specifier === 'vite' && !parent.includes('/node_modules/')) return { url: `${selfUrl}?role=vite`, shortCircuit: true };
      if (stale && specifier === './checkStamps.mjs' && parent === checkUrl) return { url: stampsShim, shortCircuit: true };
      return next(specifier, context);
    },
  });
  // (not "(exit N)": that is a job log's failed step, film/scripts/wait-job.mjs)
  process.on('exit', code => console.log(`[on-bundle] ${path.basename(check)}: ${Math.round((Date.now() - t0) / 1000)} s on the bundle, exit code ${code}`));
  process.argv = [process.argv[0], check, page, ...flags];
  await import(checkUrl);
}

// Each job starts its own browser: Edge on Vulkan with its prepared graphics code kept on disk (film/scripts/fast-browser.mjs;
// FILM_FAST_BROWSER=0: the plain one). In the server's role: loaded at the job's turn, not while it waits.
if (ROLE === 'vite') { const [{ chromium }, { install }] = await Promise.all([import('@playwright/test'), import('./fast-browser.mjs')]); install(chromium); }
else await main();
