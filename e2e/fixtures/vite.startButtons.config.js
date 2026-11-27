import { defineConfig } from 'vite';
export default defineConfig({
  optimizeDeps: { entries: ['index.html'] },
  // Theater Mode bundles (film/guides/tests/*/*-theater, about 4,000 files each) are output, not source: watched, a dozen
  // of them kept the first page load past five minutes (2026-11-27: 319 s to window.game, 69 s without them).
  server: { host: '127.0.0.1', port: 3025, strictPort: true, hmr: false, watch: { ignored: ['**/outputs/**', '**/*-theater/**'] } },
});
