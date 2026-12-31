// What a built clip costs to play, shot by shot, and which things cost it: draws, triangles, milliseconds a frame, the memory of its pictures and shapes.
//   node film/scripts/job-slots.mjs --run=page -- node film/scripts/clip-cost.mjs <bundle folder> [--frames=8] [--quality=fast|cinema] [--eval="js run in the page first"]
import { chromium } from '@playwright/test';
import { execFileSync, spawn } from 'node:child_process';
import path from 'node:path';
const [dir0, ...rest] = process.argv.slice(2), opt = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
if (!dir0) { console.error('usage: clip-cost.mjs <bundle folder> [--frames=8] [--quality=fast]'); process.exit(2); }
const dir = path.resolve(dir0), srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir }), server = await chromium.launchServer({ channel: 'msedge', headless: true, args: ['--enable-precise-memory-info'] }), browser = await chromium.connect(server.wsEndpoint());
try {
  const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('the bundle\'s server did not start')), 30000); });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), t0 = Date.now(); await page.goto(url, { timeout: 300000 }); await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 300000 }); const load = (Date.now() - t0) / 1000;
  if (opt('eval')) await page.evaluate(opt('eval'));
  const r = await page.evaluate(({ N, q }) => {
    const P = window.pilot, th = P.theater, R = P.renderer, gl = R.getContext(), scene = (P.debug?.stage ?? {}).scene ?? P.scene, px = new Uint8Array(4); th.setQuality(q);
    const shots = (P.shotsList ?? P.shots).map(s => ({ name: s.name, at: s.at ?? s.from })), end = th.getMetrics().clipTo, out = [], done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const auto = R.info.autoReset; R.info.autoReset = false;
    shots.forEach((s, i) => { const to = shots[i + 1]?.at ?? end, mid = (s.at + to) / 2; for (let k = 0; k < 2; k++) { th.seek(mid - .1); th.renderFrame(mid - .1); done(); } R.info.reset(); const a = performance.now(); let cpu = 0; for (let k = 0; k < N; k++) { const b = performance.now(); th.seek(mid + k / 30); th.renderFrame(mid + k / 30); cpu += performance.now() - b; done(); }
      out.push({ shot: s.name, ms: +((performance.now() - a) / N).toFixed(1), cpuMs: +(cpu / N).toFixed(1), draws: Math.round(R.info.render.calls / N), kTris: Math.round(R.info.render.triangles / N / 1000) }); });
    R.info.autoReset = auto;
    const tex = new Map(), geo = new Map(), top = []; let meshes = 0, inst = 0;
    scene.traverse(o => { if (!o.isMesh) return; meshes++; if (o.isInstancedMesh) inst++; let g = 0; if (!geo.has(o.geometry)) { for (const a of Object.values(o.geometry.attributes)) g += a.array?.byteLength ?? 0; g += o.geometry.index?.array.byteLength ?? 0; geo.set(o.geometry, g); } const im = o.isInstancedMesh ? o.instanceMatrix.array.byteLength : 0; if (im) geo.set(o.instanceMatrix, im);
      for (const m of [o.material].flat()) for (const v of Object.values(m ?? {})) if (v?.isTexture && v.image && !tex.has(v.source ?? v)) tex.set(v.source ?? v, { b: (v.image.width || 0) * (v.image.height || 0) * (v.image.depth || 1) * 4 * (v.generateMipmaps ? 1.33 : 1), n: `${v.image.width}x${v.image.height}` });
      const n = o.isInstancedMesh ? o.count : 1, tr = (o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) / 3 * n; top.push([tr, `${o.name || o.parent?.name || o.type}${o.isInstancedMesh ? ' x' + o.count : ''}`]); });
    const mb = x => +(x / 1048576).toFixed(0), sum = m => [...m.values()].reduce((a, v) => a + (v.b ?? v), 0), big = {}; for (const v of tex.values()) { big[v.n] ??= [0, 0]; big[v.n][0]++; big[v.n][1] += v.b; }
    return { shots: out, meshes, instanced: inst, geometries: R.info.memory.geometries, textures: R.info.memory.textures, shapesMB: mb(sum(geo)), picturesMB: mb(sum(tex)), pictures: Object.entries(big).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8).map(([k, v]) => `${v[0]} of ${k}: ${mb(v[1])} MB`), heapMB: mb(performance.memory?.usedJSHeapSize ?? 0), canvas: `${R.domElement.width}x${R.domElement.height}`, crowdTris: Math.round(top.filter(x => / x\d/.test(x[1])).reduce((a, x) => a + x[0], 0) / 1000), top: top.sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => `${Math.round(x[0] / 1000)}k ${x[1]}`) };
  }, { N: +opt('frames', 8), q: opt('quality', 'fast') });
  // the memory of the browser's own processes (private bytes): the page's and the graphics card's
  const mem = process.platform !== 'win32' ? '' : execFileSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter 'ParentProcessId=${server.process().pid}' | ForEach-Object { if ($_.CommandLine -match 'type=(gpu-process|renderer)') { $Matches[1] + ' ' + [math]::Round($_.PrivatePageCount/1MB) + ' MB' } }`], { encoding: 'utf8' }).trim().split(/\r?\n/).join(', ');
  console.log(`memory: ${mem}`);
  console.log(`load ${load.toFixed(0)} s`); console.table(r.shots); delete r.shots; console.log(JSON.stringify(r, null, 1));
} finally { await server.close(); srv.kill(); }
