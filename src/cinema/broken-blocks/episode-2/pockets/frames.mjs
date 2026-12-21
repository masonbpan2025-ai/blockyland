// Frames of a page at given times (the film's own poster(t): the shot's lens, the lit picture), each saved, and a contact sheet of them all with
// each frame's time and shot, for the pocket kit's demonstration (clip01/frames.mjs, with the page's own log and a sheet). A detached job:
//   node src/cinema/broken-blocks/episode-2/pockets/frames.mjs <page.html> <t1,t2,...|f:from-to> <outDir> [--cols=6] [--log=pocket]
// It prints the page's console lines that match --log (and every page error), then one line a frame, then "JOB DONE".
// --eval-file=<js>: once the page is ready, run the file's code in it (an async function body; window.pilot is there) and print what it returns.
// --sheet-only: no page; the sheet from the frames already in <outDir> (t<time>.png), labelled by --shots=<log> (a frames log's lines).
// The sheet is drawn a frame at a time (66 frames handed to the page at once, about 200 MB, closed it: 2026-12-15).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
const args = process.argv.slice(2), flag = (k, d) => (args.find(a => a.startsWith(`--${k}=`)) ?? `=${d}`).split('=').slice(1).join('=');
const [page_, spec = '1', outDir = 'frames'] = args.filter(a => !a.startsWith('--'));
const cols = Number(flag('cols', 6)), show = new RegExp(flag('log', 'pocket'));
// times: "25.3,25.4" or "f:759-785" (frames at 30 fps, each read a thousandth of a second into its frame)
const times = spec.startsWith('f:') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => +((a + i) / 30 + .001).toFixed(4)))(spec.slice(2).split('-').map(Number)) : spec.split(',').map(Number);
mkdirSync(outDir, { recursive: true });
const say = s => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);
// the sheet: every frame at 320 x 180 with its time, frame number and shot, drawn on a blank page one frame at a time
async function drawSheet(page, frames, labels) {
  await page.evaluate(({ n, cols }) => { const W = 320, H = 180, c = document.createElement('canvas'); c.width = W * cols; c.height = (H + 18) * Math.ceil(n / cols);
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.font = '13px sans-serif'; window.__sheet = { c, g, W, H, cols }; }, { n: frames.length, cols });
  for (const [i, [t, png]] of frames.entries()) await page.evaluate(async ({ i, t, png, label }) => { const { g, W, H, cols } = window.__sheet;
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), x = (i % cols) * W, y = Math.floor(i / cols) * (H + 18);
    g.drawImage(img, x, y + 18, W, H); g.fillStyle = '#eee'; g.fillText(`${t.toFixed(3)} s  f${Math.floor(t * 30)}  ${label}`, x + 4, y + 13); }, { i, t, png: png(), label: labels[i] });
  const jpg = await page.evaluate(() => window.__sheet.c.toDataURL('image/jpeg', .9).split(',')[1]);
  writeFileSync(`${outDir}/sheet.jpg`, Buffer.from(jpg, 'base64'));
  say(`sheet ${outDir}/sheet.jpg`);
}
if (args.includes('--sheet-only')) {
  const log = flag('shots', ''), named = new Map(log ? [...readFileSync(log, 'utf8').matchAll(/frame (\d+\.\d+) \((\w*), frame/g)].map(m => [m[1], m[2]]) : []);
  const browser = await chromium.launch({ channel: 'msedge', headless: true }), page = await browser.newPage();
  const ok = times.filter(t => existsSync(`${outDir}/t${t.toFixed(3)}.png`));
  await drawSheet(page, ok.map(t => [t, () => readFileSync(`${outDir}/t${t.toFixed(3)}.png`).toString('base64')]), ok.map(t => named.get(t.toFixed(3)) ?? ''));
  await browser.close(); say('JOB DONE'); process.exit(0);
}
// (the film scripts' server: its own cache, only this page's modules optimised, no watcher on outputs/; vite's default scan of every page in the repo ran out of memory, 2026-12-15)
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-pocket-frames', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: { ignored: ['**/outputs/**', '**/node_modules/**', '**/.git/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('console', m => { const t = m.text(); if (show.test(t) || m.type() === 'error') say(`page ${m.type()}: ${t.slice(0, 1500)}`); });
  page.on('pageerror', e => say(`page error: ${e.message}`));
  say(`loading ${page_}`);
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 2400000, polling: 2000 });   // (40 min: a busy machine loads a clip three or four times slower)
  say('ready');
  if (flag('eval-file', '')) say(`eval ${JSON.stringify(await page.evaluate(src => new (Object.getPrototypeOf(async () => {}).constructor)(src)(), readFileSync(flag('eval-file', ''), 'utf8')))}`);
  const shots = await page.evaluate(() => (window.pilot.shotsList ?? []).map(s => [s.name, s.at]));
  const shotOf = t => shots.filter(([, at]) => t >= at - 1e-6).at(-1)?.[0] ?? '';
  for (const t of times) {
    const png = await page.evaluate(t => window.pilot.poster(t), t);
    writeFileSync(`${outDir}/t${t.toFixed(3)}.png`, Buffer.from(png, 'base64'));
    say(`frame ${t.toFixed(3)} (${shotOf(t)}, frame ${Math.floor(t * 30)})`);
  }
  const blank = await browser.newPage(); await page.close();   // (the film's page is done with: the sheet is drawn on a blank one)
  await drawSheet(blank, times.map(t => [t, () => readFileSync(`${outDir}/t${t.toFixed(3)}.png`).toString('base64')]), times.map(shotOf));
  say('JOB DONE');
} catch (e) { say(`FAILED ${e.stack ?? e}`); process.exitCode = 1; } finally { await browser.close().catch(() => {}); await server.close().catch(() => {}); }
process.exit(process.exitCode ?? 0);   // (the dev server's close can hang: the job ends here)
