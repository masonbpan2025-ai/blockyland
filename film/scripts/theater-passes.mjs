// What each pass of Theater Mode's Cinema preset costs INSIDE a playing frame (film/guides/THEATER_MODE.md, "Keeping
// the frame rate"): the same frames drawn with one pass left out, turn about, the GPU waited for once at the end of
// each frame (a pass read back on its own is slower than the same pass inside a frame).
//   node film/scripts/heavy.mjs node film/scripts/theater-passes.mjs <page.html | bundle folder> <out.txt> --shots=a|b [--rounds=4] [--frames=8]
// Left out, one at a time: the sun's shadow map (the picture then reads the last one), the lit air, the lens's prepare
// and two blurs (its mix into the frame still runs), bloom (all four steps), all four together, and the figures (posed,
// not drawn). The difference to the whole frame is what that pass costs a viewer. The pictures drawn this way are wrong
// on purpose and are not kept. The page must hand over window.pilot.theater and pilot.debug.{stage, cast}.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), flag = (k, d = null) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [target, out] = args.filter(a => !a.startsWith('--'));
if (!target || !out) { console.error('usage: node film/scripts/theater-passes.mjs <page.html | bundle folder> <out.txt> --shots=a|b'); process.exit(2); }
const SHOTS = (flag('shots', '') || '').split('|').filter(Boolean), ROUNDS = +flag('rounds', 4), FRAMES = +flag('frames', 8);
const lines = [], say = s => { lines.push(s); console.log(s); }, save = () => writeFileSync(out, lines.join('\n') + '\n'), free = () => (os.freemem() / 2 ** 30).toFixed(2);
const isBundle = existsSync(target) && statSync(target).isDirectory();
let close = () => {}, url, browser;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const base = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 20000); });
    close = () => srv.kill(); url = `${base}?quality=cinema`;
  } else {
    const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen(); close = () => server.close(); url = `${server.resolvedUrls.local[0]}${target}?theater&quality=cinema`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => say('PAGEERROR ' + e.message));
  await page.goto(url, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.debug?.stage, null, { timeout: 900000 });
  const shots = await page.evaluate(() => {
    const P = window.pilot, { stage, cast } = P.debug, R = stage.renderer, gl = R.getContext(), th = P.theater; th.setQuality('cinema');
    const fb = gl.createFramebuffer(), tx = gl.createTexture(), px = new Uint8Array(4), keepT = gl.getParameter(gl.TEXTURE_BINDING_2D), keepF = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, keepF); gl.bindTexture(gl.TEXTURE_2D, keepT);
    const sync = () => { const keep = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, keep); };
    const kind = o => { if (o === stage.scene) return 'scene'; const m = o.material ?? o.children?.[0]?.material, u = m?.uniforms ? Object.keys(m.uniforms) : [], has = k => u.includes(k);
      if (has('tDof')) return 'mix'; if (has('tHalf') || (has('tShaft') && has('tColor'))) return 'lens'; if (has('tShadow')) return 'air'; if (has('tAcc')) return 'finish';
      if (has('luminosityThreshold') || (has('direction') && has('colorTexture')) || has('bloomStrength') || has('tDiffuse')) return 'bloom'; return 'other'; };
    const skip = new Set(), render0 = R.render.bind(R), shadow0 = R.shadowMap.render.bind(R.shadowMap);
    R.render = (scene, camera) => { if (skip.size && skip.has(kind(scene))) return; return render0(scene, camera); };
    R.shadowMap.render = (l, s, c) => { if (skip.has('shadow')) return; return shadow0(l, s, c); };
    let hidden = null; const figs = on => { if (!on && !hidden) { hidden = []; for (const a of cast) a.traverse(o => { if (o.isMesh) { hidden.push([o, o.layers.mask]); o.layers.mask = 0; } }); } else if (on && hidden) { for (const [o, m] of hidden) o.layers.mask = m; hidden = null; } };
    const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const VAR = { 'the whole frame': [], 'without the shadow map': ['shadow'], 'without the lit air': ['air'], 'without the lens\'s blurs': ['lens'], 'without bloom': ['bloom'], 'without those four': ['shadow', 'air', 'lens', 'bloom'], 'without the figures': ['figures'] };
    window.__floor = (a, b, rounds, n) => {
      const res = Object.fromEntries(Object.keys(VAR).map(k => [k, []]));
      const run = k => { skip.clear(); for (const s of VAR[k]) if (s !== 'figures') skip.add(s); figs(!VAR[k].includes('figures')); const ms = []; for (let i = 0; i < n; i++) { const t = a + (b - a) * i / Math.max(1, n - 1), s = performance.now(); th.renderFrame(t); sync(); ms.push(performance.now() - s); } return ms; };
      for (const k of Object.keys(VAR)) run(k).length;                                    // warm each way
      for (let r = 0; r < rounds; r++) for (const k of Object.keys(VAR)) res[k].push(...run(k));
      skip.clear(); figs(true); th.renderFrame(a);
      return Object.fromEntries(Object.entries(res).map(([k, v]) => [k, +med(v).toFixed(1)]));
    };
    return { shots: P.shots(), dur: P.story.duration, figures: null };
  });
  say(`${isBundle ? 'bundle' : 'page'} ${target}; ${new Date().toISOString()}; free memory ${free()} GB; Cinema preset; ${ROUNDS} turns of ${FRAMES} frames each way, a pixel read back at the end of every frame`);
  for (const want of SHOTS) {
    const s = shots.shots.find(x => String(x.name).includes(want)); if (!s) { say(`(no shot named like "${want}")`); continue; }
    const a = s.at + .05, b = Math.max(a, (s.end ?? shots.dur) - .05);
    const r = await page.evaluate(([a, b, rounds, n]) => window.__floor(a, b, rounds, n), [a, b, ROUNDS, FRAMES]), all = r['the whole frame'];
    say(`\n${s.name} (${s.at.toFixed(2)} s): ms a frame; free memory ${free()} GB`);
    for (const [k, v] of Object.entries(r)) say(`  ${k.padEnd(26)} ${String(v).padStart(6)}${k === 'the whole frame' ? '' : `   (${(all - v).toFixed(1)} less)`}`);
    save();
  }
  say(`\ndone ${new Date().toISOString()}; free memory ${free()} GB`);
} catch (e) { say('FAILED ' + (e.stack ?? e.message)); process.exitCode = 1; } finally { await browser?.close(); await close(); save(); }
