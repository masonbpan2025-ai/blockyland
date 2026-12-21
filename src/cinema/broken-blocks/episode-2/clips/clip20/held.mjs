// B-36: is every held thing in its holder's fist, on every frame asked? The banners (the envoys' at the gate, the guard's in the wheat), the swords and dagger, Bors's board, the deeds in the messenger's fist: for each held thing the gap (metres) between its
// pole or body and the holder's fist (0: the fist is on it). Prints the worst gap per thing and every frame whose gap is over --max (default .06). From the page's window.pilot.heldProbe (clip20.js).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip20/held.mjs broken-blocks-ep2-clip20.html <from> <to> [step] [--max=.06]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const args = process.argv.slice(2), flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const [page_, from = '0', to = '85', step = '.2'] = args.filter(a => !a.startsWith('--')), MAX = +(flags.max ?? .06);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 500)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  const rows = await page.evaluate(([a, b, s]) => window.pilot.heldProbe({ from: a, to: b, step: s }), [+from, +to, +step]);
  const worst = {}; for (const r of rows) { const k = `${r.who} ${r.side} ${r.thing}`; if (!worst[k] || r.gap > worst[k].gap) worst[k] = r; }
  for (const [k, r] of Object.entries(worst)) console.log(k.padEnd(40), 'frames', rows.filter(x => `${x.who} ${x.side} ${x.thing}` === k).length, 'worst gap', r.gap, 'at', r.t, 'worst lean', Math.max(...rows.filter(x => `${x.who} ${x.side} ${x.thing}` === k).map(x => x.lean ?? 0)));
  const bad = rows.filter(r => r.gap > MAX || (r.lean > 20 && /banner/i.test(r.thing)));
  for (const r of bad.slice(0, 60)) console.log('NOT IN THE FIST', r.t, r.who, r.side, r.thing, 'gap', r.gap, 'lean', r.lean);
  console.log(bad.length ? `${bad.length} frame(s) with a held thing off its fist (over ${MAX} m)` : `clean: ${rows.length} held-thing samples, every one in its fist (gap <= ${MAX} m)`);
} finally { await browser.close(); await server.close(); }
