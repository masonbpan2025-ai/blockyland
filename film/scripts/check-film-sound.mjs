// No video-game sounds in a film's soundtrack: a pure tone (sine, triangle) swept far in pitch in a moment, the "boo"
// of a synthesiser kick, the "pew" of a laser, the "bloop" of a pickup. Real drums, steel and voices never do that:
// a struck skin sags in pitch by a few percent, not by an octave. The film's sound (epicSound.js) records every such
// sweep as it is scheduled; this renders the whole soundtrack and lists them with their time and the instrument.
//
//   node film/scripts/check-film-sound.mjs <page> [--wav]
//
// It must say `clean` before a render. --wav also writes the soundtrack to outputs/<theme>/<film>/soundtrack.wav.
// Takes about as long as the film's soundtrack takes to mix (ten minutes for an eleven-minute film).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)
const page_ = process.argv[2]; if (!page_) { console.log('usage: node film/scripts/check-film-sound.mjs <page> [--wav]'); process.exit(2); }
const film = path.basename(page_, '.html');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3033, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let code = 0;
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  const t0 = Date.now();
  const wav = await page.evaluate(() => window.pilot.wavBase64());
  const report = await page.evaluate(() => window.pilot.audioReport);
  console.log(`soundtrack mixed in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${report?.voiced}/${report?.of} lines voiced`);
  if (process.argv.includes('--wav')) { const dir = outputDir(film); mkdirSync(dir, { recursive: true }); writeFileSync(path.join(dir, 'soundtrack.wav'), Buffer.from(wav, 'base64')); console.log('wrote', path.join(dir, 'soundtrack.wav')); }
  if (!Array.isArray(report?.sweeps)) { console.log('NOT CHECKED: this film does not report its sweeps (report.sweeps from epicSound\'s `sweeps`)'); code = 1; }
  else if (!report.sweeps.length) console.log('clean: no pure tone swept in pitch, no low boom, no low drum ringing as a note');
  else {
    const by = {}; for (const s of report.sweeps) (by[s.by] ??= []).push(s);
    console.log(`VIDEO-GAME SOUNDS: ${report.sweeps.length} (sweep: a pure tone sliding in pitch; boom: low noise sliding down; ring: a low drum ringing as a note)`);
    for (const [who, list] of Object.entries(by)) console.log(`  ${who}: ${list.length} ${[...new Set(list.map(s => s.kind ?? 'sweep'))].join('/')}, e.g. ${list.slice(0, 4).map(s => `${s.t}s ${s.f0}->${s.f1} Hz`).join(', ')}`);
    code = 1;
  }
} finally { await browser.close(); await server.close(); }
process.exit(code);
