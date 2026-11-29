// A figure keeps its look for as long as it is on screen: its clothes, armour, hair and what it holds (the user,
// 2026-11-28, magic-vfx at 0:45: "this person suddenly changed outfit": a crowd copy drawn by one template one frame and
// by another the next, because a man before it in the army's list came or went). Frame by frame inside each shot:
//   changes look        a crowd copy in view drawn by another template than the copy that stood within 0.35 m of it a
//                       frame before (cineArmy.js crowdFigures' `look`)
//   appears / vanishes  a crowd copy in view with nobody where it stands a frame before, or gone a frame later (critic 2's R6)
//   hand-over in view   a full figure in view goes and a copy stands in its place (or a copy goes and a figure comes),
//                       inside one shot: a hand-over belongs on a cut, and the copy wears what the figure wore
// The page provides window.pilot.checkLooks(o) (cineArmy.js auditLooks with its render, camera, shots and cast).
// Usage: node film/scripts/check-film-looks.mjs <page.html> [--from=s --to=s] [--step=s] [--fault=<the page's ?fault=>]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs';

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-looks.mjs <page.html> [--from=s --to=s] [--step=s] [--fault=kind]');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3031, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, found = [];
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity, step = +(args.step ?? 1 / 30);
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off${args.fault ? `&fault=${args.fault}` : ''}`, { waitUntil: 'commit', timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  if (!(await page.evaluate(() => !!window.pilot.checkLooks))) throw new Error(`${page_} has no window.pilot.checkLooks(): expose cineArmy.js auditLooks`);
  found = await page.evaluate(o => window.pilot.checkLooks(o), { from, to, step });
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  for (const f of found) console.log(`${clock(f.from).padStart(8)}-${clock(f.to).padEnd(8)} ${f.kind.padEnd(18)} at ${f.at.map(v => v.toFixed(1)).join(', ')}: ${f.why}`);
  console.log(found.length ? `${found.length} problem(s)` : 'clean: every figure keeps its look in view, and nobody comes or goes in the picture');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'looks', { from, to: Number.isFinite(to) ? to : 'end', problems: found.length });
  process.exitCode = found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
