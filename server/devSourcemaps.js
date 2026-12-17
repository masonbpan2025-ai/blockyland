// The dev server sends JavaScript without source maps.
//
// Why: the game is plain JavaScript, served as written but for its import paths, so a map adds nothing a reader of the
// served file lacks -- the lines are the source's lines, one for one (tests/devServer.test.js) -- yet Vite writes one
// into every module, with the whole source inside it, base64: 4-5 times the module (main.js 280 kB -> 1.5 MB served).
// For the start page's 487 modules that was 70 MB a load, most of it maps, and the server's time to make them.
// Measured 2026-12-17 on the start page, every module in: 9.5 s -> 3.3 s on a server's first load, 5.0 s -> 1.0 s
// after; 70 MB -> 12.8 MB sent.
//
// `VITE_DEV_SOURCEMAPS=1 npm run dev` keeps them (to step through three.js's own source, say).
//
// How: a transform that returns `map: { mappings: '' }` tells Vite the module has no map, and Vite then writes none. A
// module that no plugin changes (one with no imports: the large data files) is served as loaded, and for that Vite
// makes a map of its own; so the code gets one newline at its end, which moves no line.

/** Whether a module id is JavaScript served as code (not `?raw`, `?url` or `?inline`, which are strings). */
export function isServedScript(id) {
  const [file, query = ''] = String(id).split('?');
  return /\.m?js$/.test(file) && !/(^|&)(raw|url|inline)(=|&|$)/.test(query);
}

export function devSourcemapsPlugin({ keep = process.env.VITE_DEV_SOURCEMAPS === '1' } = {}) {
  return {
    name: 'no-dev-sourcemaps',
    apply: 'serve',
    enforce: 'post',
    transform(code, id) {
      if (keep || !isServedScript(id)) return null;
      return { code: `${code}\n`, map: { mappings: '' } };
    },
  };
}
