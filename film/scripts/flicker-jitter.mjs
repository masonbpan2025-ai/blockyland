// Flicker in a built structure page, seen: each view drawn at lens positions a fraction of a millimetre apart; a surface cannot change with that, two surfaces in one plane do.
//   node film/scripts/job-slots.mjs --run=page -- node film/scripts/flicker-jitter.mjs <structure.html> <views.json> [out-dir]      views: [{ name, id, eye, target }] in world coordinates
import { chromium } from '@playwright/test'; import { readFileSync, mkdirSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import sharp from 'sharp';
const [page_, views, out] = process.argv.slice(2); if (out) mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try { const p = await browser.newPage({ viewport: { width: 1610, height: 720 } }); await p.addInitScript(() => { const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), date = Date.now; let held = null; window.__hold = on => { held = on ? now() : null; }; performance.now = () => held ?? now(); window.requestAnimationFrame = f => raf(t => f(held ?? t)); });
  p.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 200)));
  await p.goto(pathToFileURL(path.resolve(page_)).href, { timeout: 180000 }); await p.waitForFunction(() => window.__inspectorReady && window.inspector.realism(), null, { timeout: 300000 });
  await p.addStyleTag({ content: '#card,#help{display:none}' });
  // the clocks held: nothing in the picture may move but the lens
  for (const v of JSON.parse(readFileSync(views))) { await p.evaluate(v => { window.inspector.show(v.id); window.inspector.look(v.eye, v.target); window.__hold(false); }, v); await p.waitForTimeout(1300); await p.evaluate(() => window.__hold(true)); await p.waitForTimeout(150);
    const shot = async d => { await p.evaluate(([v, d]) => window.inspector.look(v.eye.map((x, i) => x + d * [1, .7, -.8][i]), v.target.map((x, i) => x + d * [1, .7, -.8][i])), [v, d]); await p.waitForTimeout(180); return p.locator('#view').screenshot({ type: 'png' }); };
    const pics = []; for (const d of [0, 0, .0004, -.0005, .0009]) pics.push(await sharp(await shot(d)).removeAlpha().raw().toBuffer({ resolveWithObject: true }));
    const still = pics.shift(); let live = 0; for (let i = 0; i < still.data.length; i += 3) if (Math.abs(still.data[i] - pics[0].data[i]) > 30) live++;
    const { width: w, height: h } = pics[0].info, hot = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { let lo = 999, hi = 0; for (const q of pics) { const l = q.data[i * 3] + q.data[i * 3 + 1] + q.data[i * 3 + 2]; lo = Math.min(lo, l); hi = Math.max(hi, l); } if (hi - lo > 90) hot[i] = 1; }
    let n = 0; const mark = Buffer.from(pics[0].data); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!hot[i]) continue; let k = 0; for (const j of [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1]) k += hot[j]; if (k >= 4) { n++; mark.set([255, 0, 255], i * 3); } }
    console.log(`${v.name}: ${n} px flicker of ${w * h} (${live} px move with the lens still)`); if (out) await sharp(mark, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 88 }).toFile(path.join(out, v.name + '.jpg')); }
} finally { await browser.close(); }
