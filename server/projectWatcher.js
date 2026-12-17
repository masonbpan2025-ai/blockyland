// The dev server's file watcher: one recursive watch over the whole project, in place of Vite's own (chokidar), which
// sets up a watch for every file it finds.
//
// Why: on Windows each of chokidar's watches holds the server up while it is made -- 8 ms a file, measured on a busy
// machine (2026-12-17) -- and the project has 208,000 files outside node_modules: 155,000 in the films' Theater bundles,
// 32,000 in the audit tools' browser profiles. `npm run dev` then answered no request for minutes, and the start page's
// buttons did nothing because its scripts never arrived. Ignoring those folders still left 14,000 files and 105 s.
// Windows and macOS watch a whole tree with one handle, so this watcher is ready at once and costs nothing per file.
//
// How: vite.config.js sets `server.watch: null` (on Windows and macOS), so Vite's `server.watcher` is an event emitter
// that only listens. This plugin emits on it what chokidar would have -- `add` for a new file, `change` for a changed
// one, `unlink` for a deleted one -- and Vite does the rest: it drops changed modules, updates the page (HMR or a
// reload), restarts when vite.config.js or a file it imports changes, and serves a file added to public/.
// tests/devServer.test.js drives a real Vite server with it.
import fs from 'node:fs';
import path from 'node:path';

/** Folders left alone wherever they are: dependencies, and run output that is never served as source. */
const ANYWHERE = new Set(['node_modules', 'outputs', 'recordings', 'test-results']);
/** A folder left alone inside a folder of this name: agent and replication runs. */
const INSIDE = { agentArena: new Set(['runs', 'workspace']), replication: new Set(['runs']) };

/**
 * Whether the watcher leaves a path alone. `relative` is the path from the project's root.
 *
 * - a film's Theater bundle (a folder named `*-theater`, ~4,000 copied assets each): it is opened through its own
 *   serve.mjs (film/guides/THEATER_MODE.md), never through this server;
 * - anything inside a dot-folder at the top of the project (`.git`, `.chrome-profile-*`, `.cache`, `.npm-cache`): tools'
 *   data. A dot-*file* there (`.env`) is still watched: Vite restarts when one changes;
 * - `dist/` (the build), and node_modules, outputs, recordings, test-results, agentArena/runs and /workspace,
 *   replication/runs wherever they are.
 * @param {string} relative
 */
export function isUnwatched(relative) {
  const parts = String(relative).split(/[\\/]/).filter(Boolean);
  if (!parts.length || parts[0] === '..') return false;
  if (parts.length > 1 && parts[0].startsWith('.')) return true;
  if (parts[0] === 'dist') return true;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (ANYWHERE.has(part) || part.endsWith('-theater')) return true;
    if (INSIDE[part]?.has(parts[i + 1])) return true;
  }
  return false;
}

/** Every file under a folder that is watched, for a folder that has just appeared (moved or copied in). */
function* filesUnder(root, relative, ignore) {
  let entries = [];
  try { entries = fs.readdirSync(path.join(root, relative), { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const child = path.join(relative, entry.name);
    if (ignore(child)) continue;
    if (entry.isDirectory()) yield* filesUnder(root, child, ignore);
    else yield path.join(root, child);
  }
}

/**
 * The plugin. It does nothing unless Vite's own watcher is off (`server.watch: null`).
 * @param {{root?: string, ignore?: (relative: string) => boolean, settleMs?: number, watch?: typeof fs.watch}} [options]
 *   `settleMs`: how long a path must be quiet before it is reported, so that one save (often several events: a temporary
 *   file, a rename) is reported once.
 */
export function projectWatcherPlugin({ root = process.cwd(), ignore = isUnwatched, settleMs = 60, watch = fs.watch } = {}) {
  return {
    name: 'project-watcher',
    apply: 'serve',
    configureServer(server) {
      if (server.config.server.watch !== null) return;
      const emitter = server.watcher;
      const pending = new Map();
      let timer = null;

      const report = (relative, renamed) => {
        const file = path.join(root, relative);
        let stats = null;
        try { stats = fs.statSync(file); } catch { /* gone */ }
        if (!stats) return emitter.emit('unlink', file);
        if (stats.isDirectory()) {
          if (renamed) for (const inside of filesUnder(root, relative, ignore)) emitter.emit('add', inside);
          return;
        }
        // A new name for a file: a new file, or an editor's save by rename. Vite takes `add` to learn a new public file
        // and `change` to drop the module it served; for a file it does not know, a change does nothing.
        if (renamed) emitter.emit('add', file);
        emitter.emit('change', file);
      };
      const flush = () => {
        timer = null;
        const batch = [...pending];
        pending.clear();
        for (const [relative, renamed] of batch) {
          try { report(relative, renamed); } catch (error) { server.config.logger.error(`[project-watcher] ${relative}: ${error.message}`); }
        }
      };

      let handle;
      try {
        handle = watch(root, { recursive: true, persistent: true }, (type, filename) => {
          // No name: the system's list of changes ran over. Nothing to report but the next change.
          if (!filename) return;
          const relative = String(filename);
          if (ignore(relative)) return;
          pending.set(relative, pending.get(relative) || type === 'rename');
          if (timer) clearTimeout(timer);
          timer = setTimeout(flush, settleMs);
        });
      } catch (error) {
        server.config.logger.warn(`[project-watcher] cannot watch ${root} (${error.message}): edits will need a restart of the dev server`);
        return;
      }
      handle.on?.('error', (error) => server.config.logger.warn(`[project-watcher] ${error.message}`));

      // Vite closes its watcher when the server closes or restarts: this one goes with it.
      const close = emitter.close.bind(emitter);
      emitter.close = async () => {
        if (timer) clearTimeout(timer);
        pending.clear();
        handle.close();
        return close();
      };
    },
  };
}
