// The camera sees the place the story is in, and nothing that does not belong there (film/guides/SCENE_CONSISTENCY.md,
// CAMERA_SHOTS.md). The user, episode 2: "why would you ever let the camera focusing on the wall like this", "never
// allow such big leaves blocks to show up to block the view", "it's a winter scene. Having such large blocks of green
// leaves doesn't make sense. Previously you showed a water pond in the scene which also makes no sense."
// For every shot, sampled at 15%, 50% and 85% of it, rays are cast through the scene's blocks from the lens (a 32 x 18
// grid over the picture, up to 160 m) and each finds the first block it meets:
//   inside    the lens inside a solid block (a tower, a wall): the depth checks see through a block from inside
//   wall      more than 45% of the picture is a wall or a block face closer than 3 m (the ground under the lens is not
//             counted)
//   floating  snow or a carpet with air beneath it, in more than 0.2% of the picture within 40 m: it was left on
//             something taken away (the user: "why is there this float snow")
//   foliage   leaves cover more than 15% of the picture closer than 10 m
//   season    blocks the scene's season forbids cover more than 0.6% of the picture (winter: grass, broadleaf leaves,
//             flowers, open water, sand); the rule and its blocks come from the page
//   elsewhere a block of another place in view: from the lens, out to the camera's far plane (a 64 x 36 grid of rays),
//             the first block a ray meets belongs to a place other than the one the shot is at (the user, 2026-12-03,
//             on clip 1 of The Age of Broken Blocks' episode 1: "It's not reasonable for one realm to see the Hallowed
//             Citadel in the background and to see the other realms for the overview of the Hallowed Citadel"; the
//             series' GUIDELINE.md section 0, "Places far apart"). Any one block counts. Needs the page's siteOf
// Usage: node film/scripts/check-film-scenery.mjs <page.html> [--from=s --to=s] [--scene=name] [--all] [--query=a=1&b=2]
// The page provides window.__scenery = { voxelAt(x, y, z, scene), nameOf(id), rules: { scene: { season, forbid } },
// siteOf(x, z), placeOfShot(shot) } for scenes that show a version of the world of their own; without it the stage's
// world is read (pilot.debug.stage) and only the camera checks run. siteOf names the place a world point belongs to (or
// null), placeOfShot the place a shot ({ at, end, name, scene }) is at (else the place of its lens, siteOf); with siteOf
// the `elsewhere` kind runs. --all lists every flagged sample, not only the worst per shot. --query adds to the page's
// address (e.g. --query=layout=packed: a film's other version of its world).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-scenery.mjs <page.html> [--from=s --to=s] [--scene=name] [--all]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, problems = [];
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}${args.query ? `${args.query}&` : ''}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 1500000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  problems = await page.evaluate(({ from, to, only, all }) => {
    const P = window.pilot, S = window.__scenery ?? null, st = P.debug?.stage, out = [];
    const nameOf = S?.nameOf ?? (id => String(id));
    const WINTER = /GRASS_BLOCK|^GRASS$|SHORT_GRASS|TALL_GRASS|FERN|(?<!SPRUCE_)LEAVES|^WATER$|LILY|FLOWER|POPPY|DANDELION|TULIP|ORCHID|ALLIUM|BLUET|CORNFLOWER|LILAC|PEONY|ROSE_BUSH|SUNFLOWER|^SAND$|SANDSTONE|VINE|SUGAR_CANE|SEAGRASS|KELP|MOSS_BLOCK/;
    const forbidOf = scene => { const r = S?.rules?.[scene]; if (!r) return null; if (r.forbid) return new RegExp(r.forbid); return r.season === 'winter' ? WINTER : null; };
    const GX = 32, GY = 18, MAX = 160;
    const shots = P.shotList ? P.shotList() : P.shots();
    for (const sh of shots) {
      if (only && sh.scene !== only) continue;
      const a = Math.max(from, sh.at), b = Math.min(to, sh.end);
      if (b <= a) continue;
      const voxel = S?.voxelAt ? (x, y, z) => S.voxelAt(x, y, z, sh.scene) : (x, y, z) => st.world.getVoxel(x, y, z);
      const forbid = forbidOf(sh.scene);
      const found = [];
      for (const f of [.15, .5, .85]) {
        const t = sh.at + (sh.end - sh.at) * f; if (t < a || t > b) continue;
        P.renderFrame(t);
        const cam = P.camera; cam.updateMatrixWorld(); const V = cam.position.constructor, o = cam.position.clone();
        const here = voxel(Math.floor(o.x), Math.floor(o.y), Math.floor(o.z));
        if (here && !/WATER|AIR|GLASS|PANE|LANTERN|TORCH|FENCE|CARPET|SNOW_LAYER|LADDER/.test(nameOf(here))) found.push({ t, kind: 'inside', msg: `the lens is inside ${nameOf(here)}` });
        let wall = 0, wallName = {}, leaf = 0, bad = {}, badAt = {}, n = 0, float = 0, floatAt = null;
        for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
          n++;
          const d = new V((i + .5) / GX * 2 - 1, (j + .5) / GY * 2 - 1, .5).unproject(cam).sub(o).normalize();
          // Amanatides-Woo through the voxels from the lens
          let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
          const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z);
          const tdx = Math.abs(1 / d.x), tdy = Math.abs(1 / d.y), tdz = Math.abs(1 / d.z);
          let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * tdx, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * tdy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * tdz;
          let dist = 0, axis = -1, id = 0;
          while (dist < MAX) {
            if (tx < ty && tx < tz) { x += sx; dist = tx; tx += tdx; axis = 0; } else if (ty < tz) { y += sy; dist = ty; ty += tdy; axis = 1; } else { z += sz; dist = tz; tz += tdz; axis = 2; }
            id = voxel(x, y, z);
            if (id) { const nm = nameOf(id); if (!/^AIR$|GLASS|PANE|LADDER|FENCE|TORCH|LANTERN/.test(nm)) break; }
            id = 0;
          }
          if (!id) continue;
          const nm = nameOf(id), ground = axis === 1 && d.y < 0;
          if (!ground && dist < 3) { wall++; wallName[nm] = (wallName[nm] ?? 0) + 1; }
          if (/LEAVES/.test(nm) && dist < 10) leaf++;
          // snow or a carpet with nothing under it: it was left on something taken away (the user: "why is there this float snow")
          if (/SNOW_LAYER|CARPET/.test(nm) && dist < 40 && voxel(x, y - 1, z) === 0) { float++; floatAt ??= [x, y, z, Math.round(dist), nm]; }
          if (forbid?.test(nm)) { bad[nm] = (bad[nm] ?? 0) + 1; badAt[nm] ??= [x, y, z, Math.round(dist)]; }
        }
        // elsewhere: the first block each ray meets, out to the far plane, and the place it belongs to
        const at = S?.siteOf ? (S.placeOfShot?.(sh) ?? S.siteOf(o.x, o.z)) : null;
        if (at) {
          const EX = 64, EY = 36, FAR = cam.far, TOP = 160, other = {}, otherAt = {};
          for (let j = 0; j < EY; j++) for (let i = 0; i < EX; i++) {
            const d = new V((i + .5) / EX * 2 - 1, (j + .5) / EY * 2 - 1, .5).unproject(cam).sub(o).normalize();
            let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
            const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z), tdx = Math.abs(1 / d.x), tdy = Math.abs(1 / d.y), tdz = Math.abs(1 / d.z);
            let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * tdx, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * tdy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * tdz, dist = 0, id = 0;
            while (dist < FAR) {
              if (tx < ty && tx < tz) { x += sx; dist = tx; tx += tdx; } else if (ty < tz) { y += sy; dist = ty; ty += tdy; } else { z += sz; dist = tz; tz += tdz; }
              if (y < 0 || (y > TOP && sy >= 0)) break; // under the world, or up past every block for good
              id = y > TOP ? 0 : voxel(x, y, z);
              if (id && !/^AIR$|GLASS|PANE|LADDER|FENCE|TORCH|LANTERN/.test(nameOf(id))) break;
              id = 0;
            }
            if (!id || dist >= FAR) continue;
            const p = S.siteOf(x + .5, z + .5);
            if (p && p !== at) { other[p] = (other[p] ?? 0) + 1; otherAt[p] ??= [x, y, z, Math.round(dist), nameOf(id)]; }
          }
          const list = Object.entries(other).sort((p, q) => q[1] - p[1]);
          if (list.length) found.push({ t, kind: 'elsewhere', msg: `at ${at}, blocks of ${list.map(([p, k]) => { const [x, y, z, dd, nm] = otherAt[p]; return `${p} (${(k / (EX * EY) * 100).toFixed(1)}% of the picture, e.g. ${nm} at ${x},${y},${z}, ${dd} m)`; }).join(', ')} in view` });
        }
        if (wall / n > .45) { const top = Object.entries(wallName).sort((p, q) => q[1] - p[1])[0][0]; found.push({ t, kind: 'wall', msg: `${Math.round(wall / n * 100)}% of the picture is ${top} closer than 3 m` }); }
        if (float / n > .002) { const [x, y, z, dd, nm] = floatAt; found.push({ t, kind: 'floating', msg: `${nm} with air beneath it (${(float / n * 100).toFixed(1)}% of the picture, e.g. at ${x},${y},${z}, ${dd} m away)` }); }
        if (leaf / n > .15) found.push({ t, kind: 'foliage', msg: `leaves cover ${Math.round(leaf / n * 100)}% of the picture closer than 10 m` });
        for (const [nm, k] of Object.entries(bad)) if (k / n > .006) { const [x, y, z, dd] = badAt[nm]; found.push({ t, kind: 'season', msg: `${nm} (${(k / n * 100).toFixed(1)}% of the picture, e.g. at ${x},${y},${z}, ${dd} m) does not belong in this ${S.rules[sh.scene].season ?? 'scene'}` }); }
      }
      if (!found.length) continue;
      const rank = { inside: 0, wall: 1, floating: 2, foliage: 3, season: 4, elsewhere: 5 };
      const list = all ? found : [...new Map(found.sort((p, q) => rank[p.kind] - rank[q.kind]).map(p => [p.kind, p])).values()];
      for (const p of list) out.push({ at: sh.at, name: sh.name, scene: sh.scene, ...p });
    }
    return out;
  }, { from, to, only: args.scene ?? null, all: !!args.all });
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
for (const p of problems) console.log(`  ${p.at.toFixed(1).padStart(6)} s  ${p.name.padEnd(40).slice(0, 40)} ${p.kind.padEnd(8)} ${p.msg} (at ${p.t.toFixed(2)} s)`);
console.log(problems.length ? `${new Set(problems.map(p => p.at + p.name)).size} shot(s) with scenery problems` : 'clean');
process.exitCode = problems.length ? 1 : 0;
