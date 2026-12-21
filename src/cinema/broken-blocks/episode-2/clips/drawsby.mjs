// Where a frame's draws are (a built clip's page): the visible meshes counted by the scene child that holds them (a draw for each mesh, one for each material group of a multi-material box; an instanced mesh is one).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/drawsby.mjs <page.html> <t>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t = '7.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?theater&quality=cinema`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 600000 });
  const out = await page.evaluate(t => { const P = window.pilot, st = P.debug.stage; P.theater.renderFrame(t);
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const drawsOf = o => (Array.isArray(o.material) ? (o.geometry.groups?.length ? o.geometry.groups.filter(g => o.material[g.materialIndex]?.visible !== false).length : 1) : 1);
    const by = new Map(); let total = 0;
    st.scene.traverse(o => { if (!o.isMesh || !shown(o) || !o.layers.test(st.camera.layers)) return; let top = o; while (top.parent && top.parent !== st.scene) top = top.parent; const k = `${top.type}:${top.name || '-'}${o.isInstancedMesh ? ' (inst)' : ''}`; const d = o.isInstancedMesh ? 1 : drawsOf(o); by.set(k, (by.get(k) ?? 0) + d); total += d; });
    return { total, by: [...by].sort((a, b) => b[1] - a[1]).slice(0, 24) }; }, +t);
  console.log('total (meshes, no culling)', out.total); for (const [k, v] of out.by) console.log(String(v).padStart(5), k);
} finally { await browser.close(); await server.close(); }
