// lens9.mjs <page> <jsonFile> <outDir>: frames with the lenses of the file (place coordinates): [{ t, pos:[x,y,z], look:[x,y,z], fov, name? , eval? }]; also prints window.pilot.debug probes named in {probe:'expr'}
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
const [page_, jf, outDir] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const jobs = JSON.parse(readFileSync(jf, 'utf8'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  for (const j of jobs) {
    if (j.probe) { console.log('probe', JSON.stringify(await page.evaluate(new Function('return (' + j.probe + ')')))); continue; }
    if (j.pos) await page.evaluate(j => { const d = window.pilot.debug, T = d.THREE, id = window.pilot.shotsList.findLast(s => j.t >= s.at - 1e-6).id; const p = j.pos, l = j.look, f = j.fov ?? 40;
      d.LENS[id] = () => ({ pos: d.L(...p), look: d.L(...l), fov: f, roll: 0 }); }, j);
    const png = await page.evaluate(t => window.pilot.poster(t), j.t); writeFileSync(`${outDir}/t${j.t.toFixed(2)}${j.name ? '-' + j.name : ''}.png`, Buffer.from(png, 'base64'));
  }
  console.log('done', jobs.length);
} finally { await browser.close(); await server.close(); }
