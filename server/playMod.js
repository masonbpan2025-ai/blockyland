// `npm run play <mod>`: one mod, open in seconds (scripts/play-mod.mjs is the command).
//
// Why: `npm run dev` prepares the game's 500-odd modules one by one, and the browser then asks for each; on a busy
// machine that takes minutes (87 s to the first script with the processors full, 2026-12-22). This serves the game as
// one ready-made bundle instead, kept in node_modules/.cache/play-mod and made again (18 s on that same machine) only
// when a file that went into it has changed.
//
// How: the build notes the content of every file it reads. The next start compares them: all the same, and the bundle
// is served at once. Everything else comes from where the dev server takes it: public/ straight from the folder, and
// the saves, the mods' maps, sharing, mod games and bots from vite.config.js's own plugins.
// It does not follow edits while it runs: run it again to play a change, or use `npm run dev`.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { resolveStaticPath } from './shareServer.js';

/**
 * The pages built: the game, the Mods page, the Inspector's, and Movies with its 3D previews. A page left out is not a 404: the server answers with
 * the game's own page, so its button seems only to reload the title screen.
 */
export const PAGES = ['index.html', 'mod.html', 'inspector.html', 'structure-inspector.html', 'item-debug.html', 'block-debug.html',
  'mob-debug.html', 'biome-inspector.html', 'weather-inspector.html', 'player-inspector.html', 'voxel-dash-inspector.html',
  'movies.html', 'stump-claude.html', 'well-see-claude.html', 'volume-layers.html'];

const words = (text) => String(text).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/**
 * The mods a typed name means: `tournament`, `world tournament`, `skywars`, `sky wars`. An exact id, name or folder
 * wins; otherwise every mod that has all the typed words in its id, name or folder.
 */
export function findMods(mods, query) {
  const wanted = words(query);
  if (!wanted.length) return [];
  const names = (mod) => [mod.id, mod.name, path.basename(mod.directory ?? '')];
  const joined = wanted.join('');
  const exact = mods.filter((mod) => names(mod).some((name) => words(name).join('') === joined));
  if (exact.length) return exact;
  return mods.filter((mod) => {
    const text = names(mod).flatMap(words).join(' ');
    return wanted.every((word) => text.includes(word)) || text.replaceAll(' ', '').includes(joined);
  });
}

/** The game's address for a mod: the link the Mods page uses (UIManager.playModFromLink). */
export const modPath = (mod) => `/?mod=${encodeURIComponent(mod.maps[0])}`;

/** What a file holds now, or null when it is gone. The time and size only save reading an untouched file again. */
export function signFile(file) {
  try {
    const { size, mtimeMs } = fs.statSync(file);
    return { size, mtimeMs, hash: createHash('sha1').update(fs.readFileSync(file)).digest('hex') };
  } catch { return null; }
}

/** The first file whose content is not what the build read, or null when the build is up to date. */
export function firstChange(root, files) {
  for (const [relative, was] of Object.entries(files)) {
    const file = path.join(root, relative);
    let stat;
    try { stat = fs.statSync(file); } catch { return relative; }
    if (stat.size === was.size && stat.mtimeMs === was.mtimeMs) continue;
    if (stat.size !== was.size || signFile(file)?.hash !== was.hash) return relative;
  }
  return null;
}

/** Every file of the mods: a new mod or map changes the game though no script it already had was edited. */
export function modFiles(root) {
  const dir = path.join(root, 'src', 'mods');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
}

/** The last finished build, or null. */
export function readBuild(cache) {
  try {
    const build = JSON.parse(fs.readFileSync(path.join(cache, 'current.json'), 'utf8'));
    const dir = path.join(cache, build.dir);
    return PAGES.every((page) => fs.existsSync(path.join(dir, page))) ? { ...build, dir } : null;
  } catch { return null; }
}

/** Why the game must be built again, or null when the last build will do. */
export function staleReason(root, build) {
  if (!build) return 'first run';
  const changed = firstChange(root, build.files);
  if (changed) return `${changed} changed`;
  const added = modFiles(root).find((file) => !build.files[file]);
  return added ? `${added} is new` : null;
}

/** Bundle the game's pages. A build that fails leaves the last one as it was. */
export async function buildGame({ root, cache, build }) {
  const files = {};
  const note = (file) => {
    const relative = path.relative(root, file).replaceAll('\\', '/');
    if (relative.startsWith('..') || path.isAbsolute(relative) || relative.startsWith('node_modules/')) return;
    const signed = files[relative] ? null : signFile(file);
    if (signed) files[relative] = signed;
  };
  for (const file of [...modFiles(root), 'package-lock.json', 'server/playMod.js']) note(path.join(root, file));
  // Noted as each file is about to be read, so an edit made during the build counts as a change next time.
  const notePlugin = () => ({
    name: 'note-files', enforce: 'pre',
    load(id) {
      const file = id.split('?')[0];
      if (!file.startsWith('\0') && path.isAbsolute(file)) note(file);
      return null;
    },
  });
  const name = `build-${Date.now()}`;
  const outDir = path.join(cache, name);
  try {
    await build({
      root, configFile: false, logLevel: 'error', publicDir: false,
      plugins: [notePlugin()],
      worker: { format: 'es', plugins: () => [notePlugin()] },
      build: {
        outDir, emptyOutDir: true, minify: false, reportCompressedSize: false, target: 'esnext',
        // Not `assets`: that folder is public/assets.
        assetsDir: '_play',
        rollupOptions: { input: PAGES.map((page) => path.join(root, page)) },
      },
    });
  } catch (error) {
    fs.rmSync(outDir, { recursive: true, force: true });
    throw error;
  }
  fs.writeFileSync(path.join(cache, 'current.json'), JSON.stringify({ dir: name, files }));
  // The build before this one stays: another `npm run play` may still be serving it.
  const old = fs.readdirSync(cache).filter((entry) => /^build-\d+$/.test(entry)).sort().slice(0, -2);
  for (const entry of old) { try { fs.rmSync(path.join(cache, entry), { recursive: true, force: true }); } catch { /* in use */ } }
  return { dir: outDir, files };
}

const TYPES = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.ttf': 'font/ttf',
  '.woff2': 'font/woff2', '.js': 'text/javascript', '.css': 'text/css', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.mp4': 'video/mp4', '.html': 'text/html', '.txt': 'text/plain',
};

/** public/, straight from the folder: nothing is copied and nothing is listed at the start. */
export function publicFiles(dir) {
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const file = resolveStaticPath(dir, req.url);
    fs.stat(file ?? '', (error, stat) => {
      if (error || !stat.isFile()) return next();
      const tag = `"${stat.size}-${Math.round(stat.mtimeMs)}"`;
      res.setHeader('ETag', tag);
      res.setHeader('Cache-Control', 'no-cache');
      if (req.headers['if-none-match'] === tag) { res.statusCode = 304; return res.end(); }
      res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
      res.setHeader('Content-Length', stat.size);
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    });
  };
}

/** The dev server's own plugins, for the preview server: only what answers requests, not what follows edits. */
export function servingPlugins(plugins) {
  const editing = new Set(['project-watcher', 'no-dev-sourcemaps']);
  return plugins.flat().filter((p) => p && !editing.has(p.name) && (p.configurePreviewServer || p.configureServer))
    .map((p) => ({ name: p.name, configurePreviewServer: (server) => { (p.configurePreviewServer ?? p.configureServer).call(p, server); } }));
}

/** Serve a build. Port 3000 as the dev server has, so the browser finds the same saved settings; the next if taken. */
export function serveGame({ root, dir, preview, plugins, port = 3000, open = false, host = '0.0.0.0' }) {
  return preview({
    root, configFile: false, logLevel: 'warn', build: { outDir: dir },
    plugins: [
      ...servingPlugins(plugins),
      { name: 'public-files', configurePreviewServer: (server) => { server.middlewares.use(publicFiles(path.join(root, 'public'))); } },
    ],
    preview: { port, host, open },
  });
}
