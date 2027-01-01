// Opens a built showcase from disk (file://, as a double-click does) in a headless browser on the real graphics card.
import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { takeSlot } from '../../../film/scripts/job-slots.mjs';

export const arg = (n, d) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
export async function openShowcase({ page = 'outputs/shader-showcase', width = 1280, height = 800, hash = '', label = 'shader-showcase' } = {}) {
  const file = path.resolve(page, page.endsWith('.html') ? '' : 'index.html'); if (!existsSync(file)) throw new Error(`no ${file}: build it first`);
  await takeSlot('page', label);
  const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const p = await browser.newPage({ viewport: { width, height } }), problems = [];
  p.on('pageerror', e => problems.push(`error: ${e.message}`)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) if (!/Program Info Log/.test(m.text()) || m.type() === 'error') problems.push(`${m.type()}: ${m.text().slice(0, 1500)}`); }); // (the compiler's remarks are left out)
  p.on('requestfailed', r => problems.push(`not loaded: ${r.url().slice(0, 160)}`));
  await p.goto(pathToFileURL(file).href + hash); 
  try { await p.waitForFunction(() => window.showcase?.ready, null, { timeout: 60000 }); } catch (e) { console.log(problems.join('\n')); await browser.close(); throw e; }
  return { browser, page: p, problems };
}
/** Stops the run on a software renderer: its pictures are right and its speed means nothing. */
export async function gpuName(p) { return p.evaluate(async () => { const g = document.createElement('canvas').getContext('webgl2'), i = g?.getExtension('WEBGL_debug_renderer_info'); return i ? g.getParameter(i.UNMASKED_RENDERER_WEBGL) : 'unknown'; }); }
