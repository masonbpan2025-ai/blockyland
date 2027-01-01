// Builds the showcase: one index.html that opens with a double-click, and the packs' data files beside it.
//   node src/shaders/showcase/build.mjs [--shaders=fable,opus] [--out=outputs/shader-showcase] [--data=<folder>] [--no-minify]
// --shaders: only these go in (default: every folder under src/shaders/ that has an index.js; showcase is not one). A shader
//   left out is left out completely: none of its code is read.
// --data: the folder of pack data the page reads (default: outputs/shader-showcase/data, wherever the page is written).
import { build } from 'vite';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { sceneTextures } from './sceneTextures.mjs';

const root = process.cwd(), t0 = Date.now(), arg = (n, d) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const there = readdirSync('src/shaders').filter(d => d !== 'showcase' && existsSync(`src/shaders/${d}/index.js`));
const tags = arg('shaders') === undefined ? there : arg('shaders').split(',').filter(Boolean), out = path.resolve(arg('out', 'outputs/shader-showcase')), data = path.resolve(arg('data', 'outputs/shader-showcase/data'));
for (const t of tags) if (!there.includes(t)) throw new Error(`there is no src/shaders/${t}/index.js`);
if (!out.startsWith(path.resolve('outputs') + path.sep)) throw new Error('the page goes under outputs/');
mkdirSync(out, { recursive: true });

const id = '\0showcase-shaders', plugin = {
  name: 'showcase-shaders', enforce: 'pre', resolveId: s => s === 'virtual:showcase-shaders' ? id : null,
  load: s => s === id ? `${tags.map((t, i) => `import { createShader as s${i} } from ${JSON.stringify(path.resolve('src/shaders', t, 'index.js').split(path.sep).join('/'))};`).join('\n')}\nexport default { ${tags.map((t, i) => `${JSON.stringify(t)}: { create: s${i} }`).join(', ')} };` : null,
};
const result = await build({
  configFile: false, root, base: './', publicDir: false, logLevel: 'warn', plugins: [plugin], worker: { format: 'iife' },
  build: { write: false, target: 'esnext', assetsInlineLimit: 1e9, cssCodeSplit: false, modulePreload: false, minify: !process.argv.includes('--no-minify'), rollupOptions: { input: path.resolve('src/shaders/showcase/app.js'), output: { inlineDynamicImports: true, format: 'es' } } },
});
const code = [result].flat().flatMap(r => r.output).filter(o => o.type === 'chunk'); if (code.length !== 1) throw new Error(`expected one script, got ${code.length}`);

// the game's own textures, those the scenes draw, inside the page; every other picture the game asks for is answered with an empty one
const used = await sceneTextures(), names = [...new Set(Object.values(used).flatMap(s => Object.keys(s.tiles)))].sort(), assets = {};
for (const n of names) { const f = [`public/assets/packs/faithful_64x/${n}`, `public/assets/blocks/${n}`].find(existsSync); if (f) assets[n] = `data:image/png;base64,${readFileSync(f).toString('base64')}`; else console.log(`the game has no picture ${n}`); }
const stills = {}, stillDir = path.join(data, 'stills');
if (existsSync(stillDir)) for (const s of readdirSync(stillDir)) for (const p of readdirSync(path.join(stillDir, s))) stills[`${s}/${p}`] = readdirSync(path.join(stillDir, s, p)).length;
const shown = Object.fromEntries(Object.entries(stills).filter(([k]) => ['none', 'lightweight', ...tags].includes(k.split('/')[0])));
const shim = `(() => { const A = ${JSON.stringify(assets)}, empty = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const map = u => { const s = String(u); return s.includes('/assets/') ? A[s.slice(s.lastIndexOf('/') + 1).split('?')[0]] ?? empty : u; };
const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { get() { return d.get.call(this); }, set(v) { d.set.call(this, map(v)); }, configurable: true });
window.__SHOWCASE_DATA__ = ${JSON.stringify(`${path.relative(out, data).split(path.sep).join('/')}/`)}; window.__SHOWCASE_STILLS__ = ${JSON.stringify(shown)}; })();`;
const safe = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const html = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Shaders and textures, side by side</title><link rel="icon" href="data:,"><script>${safe(shim)}</script></head><body><noscript>This page needs JavaScript.</noscript><script type="module">${safe(code[0].code)}</script></body></html>`;
writeFileSync(path.join(out, 'index.html'), html);
rmSync(path.join(out, 'scene-tiles.json'), { force: true }); writeFileSync(path.join(out, 'scene-tiles.json'), JSON.stringify(used, null, 1));
console.log(`${path.relative(root, path.join(out, 'index.html'))}: ${(statSync(path.join(out, 'index.html')).size / 1e6).toFixed(1)} MB, shaders: ${tags.join(', ') || 'none of the new ones'}; ${names.length} of the game's textures inside; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log('ALL DONE'); process.exit(0);
