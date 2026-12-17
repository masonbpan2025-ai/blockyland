import { defineConfig } from 'vite';
export default defineConfig({
  optimizeDeps: { entries: ['index.html'] },
  // No file watching (`watch: null`): the suite reloads nothing (hmr is off), and on Windows Vite's watcher holds the
  // server up while it watches each file. Theater bundles watched kept the first load past five minutes (2026-11-27:
  // 319 s to window.game, 69 s without them); with them left out, the tools' browser profiles at the top of the project
  // (about 32,000 files) still did: on 2026-12-17 the first two tests waited 180 s for window.game and failed.
  server: { host: '127.0.0.1', port: 3025, strictPort: true, hmr: false, watch: null },
});
