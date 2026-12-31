// Stills of a structure page made with --pack: our textures and the pack's, from the same lens, side by side in name.
//   node film/scripts/shoot-structure-pack.mjs <structure.html> <out folder> [id ...]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [file, out, ...ids] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = new Set();
  p.on('pageerror', e => errs.add(e.message)); p.on('console', m => { if (m.type() === 'error') errs.add(m.text().slice(0, 1500)); });
  await p.goto(pathToFileURL(path.resolve(file)).href); await p.waitForFunction(() => window.__inspectorReady || document.getElementById('error')?.textContent, null, { timeout: 90000 });
  for (const id of ids.length ? ids : await p.evaluate(() => window.inspector.ids)) {
    const [name, near] = id.split('~');
    await p.evaluate(([name, near]) => { window.inspector.show(name); const s = window.inspector.structures.find(x => x.id === name); if (near && s.view) { const e = s.view.eye, t = s.view.target, k = +near; window.inspector.look(e.map((v, i) => v + (t[i] - v) * k), t); } }, [name, near]);
    for (const w of ['ours', 'pack']) { await p.click('#' + w); await p.waitForTimeout(700); await p.locator('#view').screenshot({ path: path.join(out, `${id.replace('~', '-near')}-${w}.png`) }); }
  }
  const ms = await p.evaluate(() => new Promise(r => { let n = 0, t0; const f = t => { t0 ??= t; if (++n > 40) r((t - t0) / 40); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log('frame', ms.toFixed(1), 'ms;', await p.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })); console.log(errs.size ? [...errs].join('\n') : 'no errors');
} finally { await b.close(); }
