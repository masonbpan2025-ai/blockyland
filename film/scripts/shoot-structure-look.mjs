// Stills of a structure page made with --look: every look it offers, from the same lens, and each look's frame time; and a check
// that going to the new look and back leaves the first picture as it was.
//   node film/scripts/job-slots.mjs --run=page -- node film/scripts/shoot-structure-look.mjs <structure.html> <out folder> [id[~cut] ...]
// `goldport~8` shows goldport cut away 8 blocks above the ground.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [file, out, ...ids] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), problems = new Set();
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => problems.add(e.message.slice(0, 600))); p.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.add(`${m.type()}: ${m.text().slice(0, 900)}`); }); p.on('requestfailed', r => problems.add(`failed: ${r.url().slice(0, 120)}`));
  let t = Date.now(); await p.goto(pathToFileURL(path.resolve(file)).href); await p.waitForFunction(() => window.__inspectorReady || document.getElementById('error')?.textContent, null, { timeout: 180000 }); console.log(`opened in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  const looks = await p.evaluate(() => ['ours', 'pack', 'look'].filter(i => document.getElementById(i)));
  const wear = async w => { await p.evaluate(w => document.getElementById(w).click(), w); /* (not p.click: it waits for frames a busy machine is slow to draw) */ await p.waitForFunction(w => document.getElementById(w).classList.contains('on') || document.getElementById('error').textContent, w, { timeout: 180000 }); };
  const grab = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const c = document.querySelector('#view canvas'), k = document.createElement('canvas'); k.width = 320; k.height = 180; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 320, 180); r([...g.getImageData(0, 0, 320, 180).data]); })));
  await p.evaluate(id => window.inspector.show(id), (ids[0] ?? (await p.evaluate(() => window.inspector.ids))[0]).split('~')[0]); await wear('ours'); await p.waitForTimeout(800); const before = await grab();
  t = Date.now(); await wear('look'); console.log(`the new look ready in ${((Date.now() - t) / 1000).toFixed(1)} s`); await p.waitForTimeout(800);
  await wear('ours'); await p.waitForTimeout(800); const after = await grab(), off = before.reduce((n, v, i) => n + (Math.abs(v - after[i]) > 3), 0); console.log(`there and back: ${off ? `${off} of ${before.length} values CHANGED` : 'the same picture'}`);
  for (const id of ids.length ? ids : await p.evaluate(() => window.inspector.ids)) {
    const [name, cut] = id.split('~');
    await p.evaluate(([name, cut]) => { window.inspector.show(name); const c = document.getElementById('cut'); c.value = cut ?? 40; c.dispatchEvent(new Event('input')); }, [name, cut]);
    const ms = [];
    for (const w of looks) {
      await wear(w); await p.waitForTimeout(1500);
      ms.push(`${w} ${(await p.evaluate(() => new Promise(r => { let n = 0, t0; const f = t => { t0 ??= t; if (n++ >= 20) r((t - t0) / 20); else requestAnimationFrame(f); }; requestAnimationFrame(f); }))).toFixed(0)}`);
      await p.locator('#view').screenshot({ path: path.join(out, `${name}${cut ? `-cut${cut}` : ''}-${w}.jpg`), type: 'jpeg', quality: 88 });
    }
    if (!(await p.evaluate(() => window.inspector.realism().shader.enabled))) problems.add(`${id}: THE SHADER IS OFF`);
    console.log(`${id}: ms a frame: ${ms.join(', ')}`);
  }
  await wear('look'); await p.screenshot({ path: path.join(out, 'page.png') }); const err = await p.evaluate(() => document.getElementById('error').textContent); if (err) problems.add(err.slice(0, 600));
  console.log(await p.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; }));
} finally { await b.close(); }
console.log(problems.size ? [...problems].join('\n') : 'no errors on the page'); console.log('SHOTS FINISHED');
