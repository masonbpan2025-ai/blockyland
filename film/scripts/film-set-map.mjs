// A top-down map of a film set: for each metre of ground, how many blocks stand above it ('.' for none, 1-9, then
// A=10...). Use it to stage a fight or a chase round the walls, pillars and rubble before blocking it
// (film/guides/FIGHT_SCENES.md, "Solid things"). The film page must expose window.pilot.debug.stage (ironFilm.js does).
//   node film/scripts/film-set-map.mjs iron-door.html --x=28..52 --z=44..68
//   --clearance prints instead how much room there is above the floor before the first block (a tunnel, a room):
//   '#' a block at floor height, 1-9 metres of room, '.' ten or more
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';

const page_ = process.argv[2];
const range = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); if (!a) throw new Error(`usage: node film/scripts/film-set-map.mjs <page.html> --x=a..b --z=a..b`); return a.split('=')[1].split('..').map(Number); };
const [x0, x1] = range('x'), [z0, z1] = range('z'), clearance = process.argv.includes('--clearance');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3016, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot.debug?.stage, null, { timeout: 600000 });
  console.log(await page.evaluate(([x0, x1, z0, z1, clearance]) => {
    const { stage } = window.pilot.debug, w = stage.world, g = stage.groundAt, rows = [];
    for (let z = z0; z <= z1; z++) {
      let r = String(z).padStart(4) + ' ';
      for (let x = x0; x <= x1; x++) { const G = Math.floor(g(x + .5, z + .5)); let top = 0; if (clearance) { let room = 0; while (room < 10 && !w.getVoxel(x, G + 1 + room, z)) room++; r += room === 0 ? '#' : room >= 10 ? '.' : String(room); continue; }
        for (let y = G + 1; y < G + 40; y++) if (w.getVoxel(x, y, z)) top = y - G; r += top === 0 ? '.' : top < 10 ? String(top) : top < 36 ? String.fromCharCode(55 + top) : '#'; }
      rows.push(r);
    }
    return `x ${x0}..${x1} left to right, one character a metre; z down the side\n     ` + Array.from({ length: x1 - x0 + 1 }, (_, i) => String((x0 + i) % 10)).join('') + '\n' + rows.join('\n');
  }, [x0, x1, z0, z1, clearance]));
} finally { await browser?.close(); await server.close(); }
