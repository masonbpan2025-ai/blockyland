// A film's cast page and structure page, each packed into ONE html file beside its Theater clips (film/README.md,
// "Every film has a cast page and a structure page"): cast.html shows every figure of the film, one of each kind, as
// the film makes it (src/cinema/castPage.js); structure.html shows the film's structures, its world built as the film
// builds it (src/cinema/structurePage.js). Both open with a double-click (file://), with no server: the code is inline,
// and every texture the page asks for is inside it as a data: URI.
//
//   node film/scripts/heavy.mjs node film/scripts/build-inspectors.mjs broken-blocks-gemini4 ^
//     --out="outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips" [--only=cast|structure] [--check]
//
// The pages are a film's own, and exist only beside its clips (the user, 2026-11-27: "film/ is for general guideline for
// any movie ... the cast and structure are the common asset for epsiode 1 of broken blocks"): there is no template;
// each page's markup is in its module (src/cinema/castPage.js, structurePage.js), and the entry page Vite needs is
// written here, under outputs/cinema-lab/inspect-build, and removed after.
// How: Vite builds each page into one script; a local server answers
// the page's requests for assets/... from public/assets and writes each one down while a headless browser opens the page
// and builds every figure (or the whole world); the requests written down are what goes into the file. --check opens
// the finished file from disk, as the user will, and saves a screenshot of it (<out>/inspect-check/<page>.png).
// --pack=<folder> (the structure page): a resource pack made ready by film/scripts/prepare-texture-pack.py, tried on the
// page with a switch back to our textures (src/cinema/texturePackSwitch.js). --tiles=<file.json> writes down the block
// textures the world draws and how many faces of each, which is what prepare-texture-pack.py asks for.
// The structure page opens in the films' look, the Daylight Shader with the Fable 128x textures (src/cinema/realismLook.js),
// with a button back to the old one. --look=<folder>: another folder than film/look; --look=off: without it. The folder is what src/shaders/showcase/prepare_packs.py writes; the textures this
// world draws go inside the page (they are ours, CC0 sources).
//   python3.10 src/shaders/showcase/prepare_packs.py <tiles.json> <folder> --only=fable-128
// The cast page checks every entry as it builds it (src/cinema/castChecks.js; every complaint the user has made about
// the page is one of them) and this prints what it finds, one line an entry, then "cast checks: clean" or the count:
//   hair         a person with neither hair nor a covered head (a helmet, a hood, a cap: 70% of the top of the head
//                under something it wears), unless its cast entry says why the story leaves it without (bald: '...');
//   beast-model  a beast that is not the game's own mob (cineRide.js createRideHorse / createRideBeast);
//   beast-walk   a beast whose legs do not move on Walk (no leg joint turns 8 degrees in 1.5 s of its walk);
//   beast-head   a beast whose head does not turn on "Turn the head" (under 10 degrees through the sweep);
//   beast-ground a beast that reaches more than 5 mm under the ground standing, turning its head or over 3 s of its walk
//                (a frog: a whole hop), measured on every vertex (castChecks.js groundReach);
//   flat-ground  a part with no thickness (a frog's foot) within 5 mm of the plane of the ground the figure stands on and
//                not drawn a depth step over it: it flickers with the ground (src/outfitLayers.js flatFindings);
//   flat-dark    a box of no thickness built by three's BoxGeometry, whose upper face is lit as its underside.
// The checks do not fail the build: the page is written either way, and the card of each entry shows its findings.
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { install as fastBrowser } from './fast-browser.mjs';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
fastBrowser(chromium); // (on-bundle.mjs does this for its jobs; this script starts its own browser)

const root = process.cwd();
const film = process.argv[2];
const arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
if (!film || film.startsWith('--') || !arg('out')) throw new Error('usage: node film/scripts/build-inspectors.mjs <film key, e.g. broken-blocks-gemini4> --out=<theater_mode_clips dir> [--only=cast|structure] [--check]');
const out = path.resolve(arg('out')); mkdirSync(out, { recursive: true });
const packDir = arg('pack') && path.resolve(arg('pack')); if (packDir && !existsSync(path.join(packDir, 'pack.json'))) throw new Error(`--pack: no pack.json in ${packDir}`);
const lookDir = arg('look') !== 'off' && path.resolve(arg('look', 'film/look')); if (lookDir && !existsSync(path.join(lookDir, 'packs.json'))) throw new Error(`--look: no packs.json in ${lookDir}`);
const LOOK_TITLE = 'Opus shader + Fable 128x', LOOK_PACK = 'fable-128';
const pages = (arg('only')?.split(',') ?? ['cast', 'structure']);
await (await import('./job-slots.mjs')).takeSlot('page', `build-inspectors ${film} ${pages.join('+')}`); // it builds and starts a browser: one place in the machine's queue (none if the job that started it holds one)
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };

for (const page of pages) {
  const t0 = Date.now(), tmp = path.join(root, 'node_modules', '.inspect-build', `${page}-${process.pid}`); // its own folder: two films' pages may be built at once
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const entryDir = path.join(root, 'outputs', 'cinema-lab', 'inspect-build', `${page}-${process.pid}`), entry = path.join(entryDir, `${page}.html`);
  mkdirSync(entryDir, { recursive: true });
  writeFileSync(entry, `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>${page}</title></head><body><script type="module" src="/src/cinema/${page === 'cast' ? 'castPage' : 'structurePage'}.js"></script></body></html>`);
  const rel = path.relative(root, entry).split(path.sep).join('/');
  // 1. one script: every dynamic import inlined, imported files inlined, the built chunks apart from the game's assets/
  await build({
    configFile: false, root, base: './', publicDir: false, logLevel: 'warn', worker: { format: 'iife' },
    build: { outDir: tmp, emptyOutDir: true, target: 'esnext', assetsDir: '_inspect', assetsInlineLimit: 1e9, cssCodeSplit: false, modulePreload: false,
      rollupOptions: { input: entry, output: { inlineDynamicImports: true } } },
  });
  const builtHtml = path.join(tmp, rel);
  let html = readFileSync(builtHtml, 'utf8').replace('<head>', `<head><script>window.__INSPECT_FILM__ = ${JSON.stringify(film)};${packDir ? ' window.__INSPECT_PACK__ = true; window.__THEATER_CONFIG__ ??= {};' : ''}</script>`);
  writeFileSync(builtHtml, html);

  // 2. open it once through a server that answers assets/... from public/assets and writes down what was asked for
  let lookPack = null;
  const asked = new Map(); // 'assets/…' -> file
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const i = url.indexOf('/assets/');
    let file = packDir && i >= 0 && url.slice(i).startsWith('/assets/texture-pack/') ? path.join(packDir, path.basename(url)) : i >= 0 ? path.join(root, 'public', url.slice(i + 1)) : path.join(tmp, url.replace(/^\/+/, ''));
    if (i >= 0 && existsSync(file) && statSync(file).isFile()) asked.set(url.slice(i + 1), file);
    if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream' }); res.end(readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1400, height: 860 } });
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(`${base}${rel}`, { timeout: 120000 });
    await p.waitForFunction(() => window.__inspectorReady || document.getElementById('error')?.textContent, null, { timeout: 600000 });
    const n = await p.evaluate(() => window.inspector?.all());
    await p.waitForTimeout(1500);
    console.log(`${page}: ${n} ${page === 'cast' ? 'figures' : 'structures'} built in the page; ${asked.size} asset files asked for`);
    if (page === 'structure') {
      const two = await p.evaluate(() => window.inspector.coplanar());
      for (const q of two) console.log(`FLICKERS  ${q.kinds}: ${q.n} pairs of faces in one plane, ${q.area.toFixed(1)} m2, e.g. at ${JSON.stringify(q.at[0])}`);
      console.log(two.length ? `${two.length} kinds of blocks flicker: mend them in src/mesher.js (tests/coplanarFaces.test.js)` : 'no two block faces in one plane: nothing flickers');
      const air = await p.evaluate(() => window.inspector.floating());
      for (const g of air.slice(0, 20)) console.log(`FLOATS  ${g.n} blocks at ${g.at.join(' ')}${g.view ? ` on the page of ${g.view}` : ''}: ${JSON.stringify(g.kinds)}`);
      console.log(air.length ? `${air.length} things hang in the air: join them to something` : 'nothing hangs in the air');
      if (two.length || air.length) process.exitCode = 1;
    }
    if (page === 'structure' && lookDir) {
      const drawn = Object.keys(await p.evaluate(() => window.inspector.tiles())).map(n => n.replace(/\.png$/, '')), info = JSON.parse(readFileSync(path.join(lookDir, 'packs.json'), 'utf8'))[LOOK_PACK];
      const have = drawn.filter(n => info.textures.includes(n)), textures = {};
      for (const n of have) { const s = readFileSync(path.join(lookDir, LOOK_PACK, `${n}.js`), 'utf8'); textures[n] = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); }
      lookPack = JSON.stringify({ info: { ...info, textures: have, oneFile: false }, textures }).replace(/</g, '\\u003c');
      console.log(`the new look: ${have.length} of the ${drawn.length} textures drawn are the pack's, ${(lookPack.length / 1e6).toFixed(1)} MB; the game's own stay: ${drawn.filter(n => !have.includes(n)).join(' ') || 'none'}`);
    }
    if (page === 'structure' && arg('tiles')) writeFileSync(arg('tiles'), JSON.stringify(await p.evaluate(() => window.inspector.tiles()), null, 1));
    if (page === 'cast') { // (the cast page's own checks: castChecks.js)
      const ck = await p.evaluate(() => window.inspector?.checks?.());
      if (ck) {
        for (const h of ck.hair) console.log(`  hair   ${h.id.padEnd(14)} ${h.hair ? `hair (${h.hair})` : h.covered >= .7 ? `covered ${Math.round(h.covered * 100)}% (${h.by.join(', ')})` : h.bald ? `no hair: ${h.bald}` : 'NO HAIR, BARE HEAD'}`);
        for (const b of ck.beasts) console.log(`  beast  ${b.id.padEnd(14)} ${b.game ? `the game's ${b.game}` : "NOT THE GAME'S"}; legs turn ${b.legMove ?? '-'} deg on Walk; head ${b.headMove ?? '-'} deg on Turn; lowest ${b.ground ?? '-'} mm${b.groundPart ? ` (${b.groundPart.split(' < ')[0]}, ${b.groundAt})` : ''}`);
        for (const x of ck.findings) console.log(`  FINDING ${x.kind} ${x.id}: ${x.text}`);
        for (const x of ck.alike ?? []) console.log(`  ALIKE  ${x.a} and ${x.b}: they differ only in ${x.apart.join(' and ') || 'nothing'} (three of head, hair, facial hair, robe, build, skin, worn: film/guides/CAST_DIVERSITY.md)`);
        console.log(`looks: ${ck.alike?.length ? `${ck.alike.length} pair(s) alike` : 'nobody looks like anybody else'} (uniforms and the game's mobs left out)`);
        console.log(`cast checks: ${ck.findings.length ? `${ck.findings.length} finding(s)` : 'clean'} (${ck.hair.length} people, ${ck.beasts.length} beasts)`);
      }
    }
  } finally { await browser.close(); server.close(); }
  if (errors.length) console.log(`${page}: errors in the page:\n  ${[...new Set(errors)].slice(0, 12).join('\n  ')}`);

  // 3. one file: the scripts inline, the assets as data: URIs behind img.src, fetch and XMLHttpRequest
  const assets = {};
  for (const [k, file] of asked) assets[k] = `data:${MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream'};base64,${readFileSync(file).toString('base64')}`;
  const shim = `<script>(() => {
  // the assets this page uses, inside it (film/scripts/build-inspectors.mjs): a request for …/assets/x is answered from here
  const A = window.__ASSETS__ = ${JSON.stringify(assets)};
  const map = u => { const s = String(u), i = s.indexOf('assets/'); if (i < 0) return u; const k = s.slice(i).split('?')[0].split('#')[0]; return A[k] ?? u; };
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { get() { return d.get.call(this); }, set(v) { d.set.call(this, map(v)); }, configurable: true });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, n === 'src' && this instanceof HTMLImageElement ? map(v) : v); };
  const f = window.fetch.bind(window); window.fetch = (u, o) => f(typeof u === 'string' || u instanceof URL ? map(u) : u, o);
  const xo = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, ...r) { return xo.call(this, m, map(u), ...r); };
})();</script>`;
  html = readFileSync(builtHtml, 'utf8');
  html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => `<style>${readFileSync(path.resolve(path.dirname(builtHtml), href), 'utf8')}</style>`);
  html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
    const code = readFileSync(path.resolve(path.dirname(builtHtml), src), 'utf8').replace(/<\/script/gi, '<\\/script');
    return `<script type="module">${code}</script>`;
  });
  html = html.replace('<head>', () => `<head>${shim}${lookPack ? `<script>window.__INSPECT_LOOK__ = ${JSON.stringify(LOOK_TITLE)};</script><script type="application/json" id="look-pack">${lookPack}</script>` : ''}`);
  if (/src="[^"]*_inspect\//.test(html)) throw new Error(`${page}: a built script is still referenced by path`);
  const dest = path.join(out, `${page}.html`);
  writeFileSync(dest, html);
  console.log(`${page}: ${path.relative(root, dest)} (${(statSync(dest).size / 1e6).toFixed(1)} MB, ${Object.keys(assets).length} assets inside) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  rmSync(tmp, { recursive: true, force: true }); rmSync(entryDir, { recursive: true, force: true });

  // 4. --check: the file opened from disk, as a double-click opens it
  if (process.argv.includes('--check')) {
    const shots = path.join(out, 'inspect-check'); mkdirSync(shots, { recursive: true });
    const b2 = await chromium.launch({ channel: 'msedge', headless: true });
    const errs = [], failed = [];
    try {
      const p = await b2.newPage({ viewport: { width: 1400, height: 860 } });
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      p.on('requestfailed', r => failed.push(r.url().slice(0, 140)));
      await p.goto(pathToFileURL(dest).href, { timeout: 120000 });
      await p.waitForFunction(() => window.__inspectorReady || document.getElementById('error')?.textContent, null, { timeout: 600000 });
      await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(shots, `${page}.png`) });
      const shown = await p.evaluate(() => document.getElementById('card')?.innerText.slice(0, 200));
      console.log(`${page} from disk: ${errs.length ? 'ERRORS' : 'opened'}; ${failed.length} failed request(s); card: ${shown?.replace(/\s+/g, ' ')}`);
      for (const e of [...new Set(errs)].slice(0, 8)) console.log('  error:', e.slice(0, 200));
      for (const u of [...new Set(failed)].slice(0, 8)) console.log('  failed:', u);
    } finally { await b2.close(); }
  }
}
