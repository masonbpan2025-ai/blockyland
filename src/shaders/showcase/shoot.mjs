// Stills from a built showcase. Every still of a scene is the same view at the same moment, whatever the shader or the pack.
//   node src/shaders/showcase/shoot.mjs --page=<build folder> --out=<folder> [--scenes=village,lake] [--shaders=none,lightweight,fable]
//     [--qualities=medium] [--packs=game,fable-256] [--hour=17.5] [--weather=rain] [--t=0.2] [--view=x,y,z,lookx,looky,lookz]
//     [--off=effect,effect] [--size=1920x1080] [--png]
// Writes <out>/<scene>.<shader>[-<quality>].<pack>.jpg. --gallery writes the gallery's own pictures into the data folder.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { arg, openShowcase, gpuName } from './openPage.mjs';

const gallery = process.argv.includes('--gallery'), out = path.resolve(arg('out', 'outputs/shader-showcase/stills')), list = (n, d) => (arg(n) ?? d).split(',').filter(Boolean);
const { browser, page, problems } = await openShowcase({ page: arg('page', 'outputs/shader-showcase'), label: 'shader stills' });
try {
  console.log('drawn by', await gpuName(page));
  const all = await page.evaluate(() => ({ scenes: window.showcase.scenes, tags: window.showcase.tags, packs: window.showcase.packs() }));
  const scenes = list('scenes', all.scenes.join()), shaders = list('shaders', all.tags.join()), packs = list('packs', gallery ? ['game', ...all.packs].join() : 'game'), qualities = list('qualities', 'medium'), [width, height] = arg('size', gallery ? '960x540' : '1920x1080').split('x').map(Number);
  const off = Object.fromEntries(list('off', '').map(id => [id, false]));
  for (const pack of packs) for (const scene of scenes) for (const shader of shaders) for (const quality of ['none', 'lightweight'].includes(shader) ? [''] : qualities) {
    const o = { scene, shader, pack, width, height, type: process.argv.includes('--png') ? 'image/png' : 'image/jpeg' }; if (quality) { o.quality = quality; o.off = { [shader]: off }; }
    if (arg('hour')) o.hour = Number(arg('hour')); if (arg('weather')) o.weather = arg('weather'); if (arg('t')) o.t = Number(arg('t')); if (arg('view')) o.view = arg('view').split(',').map(Number);
    const t0 = Date.now(), url = await page.evaluate(x => window.showcase.still(x), o), dir = gallery ? path.resolve(arg('data', 'outputs/shader-showcase/data'), 'stills', shader, pack) : out;
    mkdirSync(dir, { recursive: true }); const file = path.join(dir, gallery ? `${scene}.jpg` : `${scene}.${shader}${quality ? `-${quality}` : ''}.${pack}.${process.argv.includes('--png') ? 'png' : 'jpg'}`);
    writeFileSync(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); console.log(`${path.relative(process.cwd(), file)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
} finally { await browser.close(); }
console.log(problems.length ? `PROBLEMS\n${[...new Set(problems)].join('\n')}` : 'no errors on the page'); console.log('ALL DONE'); process.exit(0);
