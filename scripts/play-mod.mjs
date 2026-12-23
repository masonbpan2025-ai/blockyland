// Open the game, or one mod, quickly, without the dev server (server/playMod.js says how).
//
//   npm run play tournament          the Dragon Ball World Tournament, in the browser
//   npm run play                     the main game, at its title screen (also: npm run play game)
//   npm run play mods                the Mods page, to pick one
//   node scripts/play-mod.mjs skywars --no-open --port=3005
//
//   --no-open    print the address, open no browser
//   --no-build   serve the last build though the code has changed (someone's half-made edit does not build, say)
//   --port=N     default 3000, or the next free one
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildGame, findMods, modPath, readBuild, serveGame, staleReason } from '../server/playMod.js';
import { loadModTable } from '../src/mods/manifestFile.js';

const started = performance.now();
const seconds = (since) => `${((performance.now() - since) / 1000).toFixed(1)} s`;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith('--')), query = args.filter((a) => !a.startsWith('--')).join(' ');

const mods = loadModTable().mods.filter((mod) => mod.maps.length);
let page = '/', title = 'The main game';
if (/^mods?$/i.test(query)) {
  page = '/mod';
  title = 'Mods';
} else if (query && !/^(main ?)?game$|^main$/i.test(query)) {
  const found = findMods(mods, query);
  if (found.length !== 1) {
    console.error(found.length ? `"${query}" could be any of these:` : `No mod is called "${query}". The mods:`);
    for (const mod of found.length ? found : mods) console.error(`  ${path.basename(mod.directory).padEnd(24)} ${mod.name}`);
    process.exit(1);
  }
  page = modPath(found[0]);
  title = found[0].name;
}

const cache = path.join(root, 'node_modules', '.cache', 'play-mod');
let game = readBuild(cache);
const reason = staleReason(root, game);
const vite = await import('vite');
if (reason && !(game && flags.includes('--no-build'))) {
  console.log(`Building the game (${reason})...`);
  const from = performance.now();
  try {
    execFileSync(process.execPath, ['scripts/generate-mod-catalog.mjs'], { stdio: ['ignore', 'ignore', 'inherit'] });
    game = await buildGame({ root, cache, build: vite.build });
  } catch (error) {
    console.error(`The game does not build: ${error.message}`);
    if (game) console.error('To play the last build that worked, add --no-build (node scripts/play-mod.mjs <mod> --no-build).');
    process.exit(1);
  }
  console.log(`Built in ${seconds(from)}.`);
}

const { default: config } = await import('../vite.config.js');
const port = Number(flags.find((f) => f.startsWith('--port='))?.slice(7)) || 3000;
const server = await serveGame({ root, dir: game.dir, preview: vite.preview, plugins: config.plugins, port, open: flags.includes('--no-open') ? false : page });
console.log(`${title}: http://localhost:${server.httpServer.address().port}${page}   (ready in ${seconds(started)}; Ctrl+C stops it)`);
