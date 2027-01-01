const SIGNAL_PATH = '/ws/share';
const RENDEZVOUS_ID = 'all-shared-world-rooms';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === SIGNAL_PATH) {
    const id = env.SHARE_ROOMS.idFromName(RENDEZVOUS_ID);
    return env.SHARE_ROOMS.get(id).fetch(request);
  }

  // Canonicalize www.blockyland.online to the apex domain for GET/HEAD page requests.
  if (url.hostname === 'www.blockyland.online' && (request.method === 'GET' || request.method === 'HEAD')) {
    url.hostname = 'blockyland.online';
    return Response.redirect(url.toString(), 301);
  }

  // The browser uses this only to show helpful status and same-network links.
  // A Pages deployment has no private LAN interfaces to advertise.
  if (pathname === '/api/share/health') {
    return Response.json({ ok: true, path: SIGNAL_PATH });
  }
  if (pathname === '/api/share/info') {
    return Response.json({ path: SIGNAL_PATH, lan: [] });
  }

  return next();
}
