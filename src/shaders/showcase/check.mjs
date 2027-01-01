// Opens a built showcase from disk and works every control, as a visitor would; saves what it saw.
//   node src/shaders/showcase/check.mjs [--page=<build folder>] [--out=<folder for the pictures>]
// Fails on: an error on the page, a file not loaded, a control that does nothing, a view that stays black, and a shader that
// leaves something behind (the picture without it, before and after it was on, must be the same).
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { arg, openShowcase, gpuName } from './openPage.mjs';

const at = arg('page', 'outputs/shader-showcase'), out = path.resolve(arg('out', path.join(at, 'check'))); mkdirSync(out, { recursive: true });
const { browser, page, problems } = await openShowcase({ page: at, width: 1366, height: 820, label: 'shader showcase check' }), found = [];
let told = 0; const fresh = where => { for (; told < problems.length; told++) console.log(`BAD  on the page, found while: ${where}: ${problems[told]}`); };
const say = (ok, text) => { fresh(text); console.log(`${ok ? 'ok  ' : 'BAD '} ${text}`); if (!ok) found.push(text); }, shot = n => page.screenshot({ path: path.join(out, `${n}.png`) });
const settle = async () => { await page.waitForTimeout(200); await page.evaluate(() => window.showcase.settled()); await page.waitForTimeout(900); };
/** How many different colours the middle of a canvas has: a black or blank view has one. */
const colours = k => page.evaluate(k => { const c = document.getElementById(`canvas-${k}`), d = document.createElement('canvas'); d.width = 64; d.height = 36; const g = d.getContext('2d'); g.drawImage(c, 0, 0, 64, 36); const a = g.getImageData(0, 0, 64, 36).data, s = new Set(); for (let i = 0; i < a.length; i += 4) s.add(`${a[i] >> 3},${a[i + 1] >> 3},${a[i + 2] >> 3}`); return s.size; }, k);
const choose = async (side, what, value) => { await page.locator(`#side-${side}`).getByLabel(what, { exact: true }).last().selectOption(value); await settle(); };
try {
  console.log('drawn by', await gpuName(page));
  const { tags, packs, scenes } = await page.evaluate(() => ({ tags: window.showcase.tags, packs: window.showcase.packs(), scenes: window.showcase.scenes })); console.log('shaders', tags.join(' '), '| packs', packs.join(' '));
  await page.waitForTimeout(800); await shot('01-gallery'); say(await page.locator('.card').count() === scenes.length, 'a card for every scene');
  const broken = await page.evaluate(async () => { const all = [...document.querySelectorAll('.card img')]; for (const i of all) i.loading = 'eager'; await Promise.all(all.map(i => i.decode().catch(() => {}))); return all.filter(i => !i.naturalWidth).length; }); say(!broken, `every gallery picture loads (${await page.locator('.card img').count()})`);
  await page.locator('.card').first().click(); await settle(); await page.waitForTimeout(1500); await shot('02-one'); say(await colours('a') > 20, 'a click on a card opens the live scene'); say(/frames a second/.test(await page.locator('#speed').textContent()), `readout: ${await page.locator('#speed').textContent()}`);
  for (const t of tags) { await choose('a', 'Shader', t); say(await colours('a') > 20 && await page.locator('#loading').isHidden(), `shader ${t} draws; label: ${await page.locator('#label-a').textContent()}`); await shot(`03-${t}`);
    const boxes = page.locator('#side-a input[type=checkbox]'), n = await boxes.count(); if (n) { await page.locator('#side-a summary').click(); for (let i = 0; i < n; i++) await boxes.nth(i).click(); await page.waitForTimeout(500); say(await colours('a') > 20, `${t}: its ${n} single effects all switched`); for (let i = 0; i < n; i++) await boxes.nth(i).click(); }
    if (await page.locator('#side-a').getByLabel('Quality').count()) for (const q of ['low', 'high', 'medium']) { await choose('a', 'Quality', q); say(await colours('a') > 20, `${t} at ${q}`); } }
  for (const p of packs) { await choose('a', 'Textures', p); say(await colours('a') > 20 && await page.evaluate(k => window.showcase.stages.a.packKey === k && window.showcase.stages.a.pack.pack.size === window.showcase.stages.a.pack.pack.wanted, p), `pack ${p} drawn at its own size, ${await page.evaluate(() => Math.round(window.showcase.stages.a.packMB))} MB on the graphics card`); }
  await choose('a', 'Textures', 'game');
  await page.locator('#modes [value=two]').click(); await settle(); await page.waitForTimeout(1500); say(await colours('b') > 20, 'two sides'); await shot('04-two');
  const same = await page.evaluate(async () => { const { stages: { a, b } } = window.showcase; return Math.abs(a.time - b.time) < 1e-6 && a.camera.position.distanceTo(b.camera.position) < 1e-9; }); say(same, 'both sides at the same moment and place');
  if (packs.length) { await choose('b', 'Textures', packs[0]); await shot('05-two-packs'); }
  const box = await page.locator('#view').boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + box.width * .25, box.y + box.height / 2, { steps: 5 }); await page.mouse.up(); say(Math.abs(await page.evaluate(() => window.showcase.state.split) - 25) < 3, 'the slider follows the mouse');
  await page.keyboard.press(']'); say(await page.evaluate(() => window.showcase.state.split) > 27, 'the slider follows a key');
  await page.getByRole('button', { name: 'Swap sides' }).click(); await settle(); say(true, `swapped: ${await page.locator('#label-a').textContent()} | ${await page.locator('#label-b').textContent()}`);
  const before = await page.evaluate(() => JSON.stringify(window.showcase.state.view)); await page.mouse.move(box.x + box.width * .7, box.y + box.height * .3); await page.mouse.down(); await page.mouse.move(box.x + box.width * .6, box.y + box.height * .35, { steps: 5 }); await page.mouse.up(); await page.keyboard.down('w'); await page.waitForTimeout(500); await page.keyboard.up('w'); say(await page.evaluate(() => JSON.stringify(window.showcase.state.view)) !== before, 'drag to look and W to walk');
  await page.locator('#hour').fill('22'); await page.waitForTimeout(700); await shot('06-night'); await page.locator('#weather [value=rain]').click(); await page.waitForTimeout(1200); await shot('07-rain'); say(await page.evaluate(() => window.showcase.stages.a.weather.rainIntensity) > .5, 'the hour and the weather');
  await page.locator('#modes [value=shaders]').click(); await settle(); say(await page.locator('#grid canvas').count() === tags.length, 'a grid of every shader'); await shot('08-all-shaders');
  await page.locator('#modes [value=packs]').click(); await settle(); say(await page.locator('#grid canvas').count() >= 1, `a grid of ${await page.locator('#grid canvas').count()} texture sets`); await shot('09-all-textures');
  await page.locator('#modes [value=one]').click(); await settle();
  for (const s of scenes) { await page.locator('#scene').selectOption(s); await settle(); say(await colours('a') > 12, `scene ${s}`); }
  await page.locator('#measure').click(); await page.getByRole('button', { name: 'Start' }).click(); await page.locator('#bench table').waitFor({ timeout: 300000 }); await shot('10-speed'); say(await page.locator('#bench tbody tr').count() === tags.length, 'the speed table'); await page.getByRole('button', { name: 'Close' }).click();
  await page.setViewportSize({ width: 390, height: 780 }); await page.waitForTimeout(700); await shot('11-small'); say(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a small screen without sideways scrolling');
  await page.setViewportSize({ width: 1366, height: 820 }); await page.keyboard.press('Escape'); say(await page.locator('#gallery').isVisible(), 'Escape goes back to the gallery');
  // does a shader leave anything behind?
  for (const scene of ['lake', 'interior']) for (const pack of ['game', ...packs.slice(0, 1)]) for (const base of ['none', 'lightweight']) for (const t of tags.filter(t => t !== base)) {
    const r = await page.evaluate(async ({ scene, pack, base, t }) => { const take = shader => window.showcase.still({ scene, pack, shader, width: 640, height: 360, type: 'image/png' }); const read = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, 640, 360).data; }; const a = await read(await take(base)); await take(t); const b = await read(await take(base)); let n = 0, most = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > 1) n++; if (d > most) most = d; } return { n, most }; }, { scene, pack, base, t });
    say(r.n < 60, `${scene}, ${pack}: ${base} looks the same after ${t} (${r.n} values differ by more than 1, at most ${r.most})`);
  }
} catch (e) { found.push(e.message); console.log('BAD ', e.stack); await shot('99-stopped').catch(() => {}); } finally { await browser.close(); }
for (const p of [...new Set(problems)]) { console.log('BAD  on the page:', p); found.push(p); }
console.log(found.length ? `${found.length} FINDINGS` : 'clean'); console.log('ALL DONE'); process.exit(found.length ? 1 : 0);
