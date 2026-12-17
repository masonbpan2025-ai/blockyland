// The two light pages typed by hand: /inspector (inspector.html: the Inspector picker as links) and /mod (mod.html: the
// Mods window as a page). Vite serves /inspector from inspector.html by itself, as Cloudflare Pages does; this sends
// the near misses there too -- a trailing slash, the plural -- which would otherwise fall back to the whole game.

/** Each page, and the paths that lead to it. */
export const LIGHT_PAGES = {
  '/inspector': ['/inspector/', '/inspectors', '/inspectors/'],
  '/mod': ['/mod/', '/mods', '/mods/'],
};

/** Where a request path should go instead, or null. */
export function lightPageRedirect(url) {
  const [pathname, query] = String(url || '').split('?');
  for (const [page, aliases] of Object.entries(LIGHT_PAGES)) {
    if (aliases.includes(pathname.toLowerCase())) return query ? `${page}?${query}` : page;
  }
  return null;
}

export function lightPagesPlugin() {
  const attach = (server) => {
    server.middlewares.use((req, res, next) => {
      const to = (req.method === 'GET' || req.method === 'HEAD') ? lightPageRedirect(req.url) : null;
      if (!to) return next();
      res.statusCode = 302;
      res.setHeader('Location', to);
      res.end();
    });
  };
  return { name: 'light-pages', configureServer: attach, configurePreviewServer: attach };
}
