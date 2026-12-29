// Where saved maps live in the browser. With the game's own server (npm run play, the dev server) a map is a file in
// saves/. The website has no server, and localStorage holds about 5 MB for everything: one explored world is 4 MB, so a
// save there often did not fit and was lost without a word. IndexedDB has room, so maps go there; localStorage maps from
// before are still read, and the newer of two copies wins.
const PREFIX = 'mc_map_save_';
const DB = 'blockyland-maps', STORE = 'maps';

export const mapNameOf = (filename) => String(filename ?? '').replace(/\.json$/, '');
export const safeMapName = (name) => (name || 'world').replace(/[^a-zA-Z0-9_\-\s]/g, '').trim() || 'world';

/** Run one request against the store; null when this browser (or Node) has no IndexedDB or refuses it. */
async function withStore(mode, use) {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open(DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: 'key' });
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
      open.onblocked = () => reject(new Error('blocked'));
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = use(tx.objectStore(STORE));
        tx.oncomplete = () => resolve({ value: request.result });
        tx.onerror = tx.onabort = () => reject(tx.error ?? request.error);
      });
    } finally { db.close(); }
  } catch (error) {
    console.warn('[Saves] browser storage refused:', error?.message ?? error);
    return null;
  }
}

function readLocal(key) {
  try { return localStorage.getItem(PREFIX + key); } catch { return null; }
}

/** Keep a map in the browser. True only when it is really stored. */
export async function putBrowserMap(key, text, meta = {}) {
  if (await withStore('readwrite', (store) => store.put({ ...meta, key, text, size: text.length }))) {
    try { localStorage.removeItem(PREFIX + key); } catch { /* an older copy is only a spare */ }
    return true;
  }
  try { localStorage.setItem(PREFIX + key, text); return true; } catch { return false; }
}

/** The map's text, the newer of the two places it may be in, or null. */
export async function getBrowserMap(filename) {
  const key = mapNameOf(filename);
  const stored = (await withStore('readonly', (store) => store.get(key)))?.value ?? null;
  const local = readLocal(key);
  if (!stored || !local) return stored?.text ?? local;
  try { return String(JSON.parse(local).savedAt ?? '') > String(stored.savedAt ?? '') ? local : stored.text; } catch { return stored.text; }
}

/** What the list of saved maps shows. */
export async function listBrowserMaps() {
  const byKey = new Map();
  for (const { text, ...meta } of (await withStore('readonly', (store) => store.getAll()))?.value ?? []) byKey.set(meta.key, meta);
  try {
    for (const k of Object.keys(localStorage).filter((name) => name.startsWith(PREFIX))) {
      try {
        const raw = localStorage.getItem(k), parsed = JSON.parse(raw), key = k.slice(PREFIX.length);
        if (String(parsed.savedAt ?? '') > String(byKey.get(key)?.savedAt ?? '') || !byKey.has(key)) byKey.set(key, { ...mapMeta(parsed), key, size: raw.length });
      } catch { /* one damaged map does not hide the others */ }
    }
  } catch { /* no localStorage here */ }
  return [...byKey.values()].map(({ key, ...meta }) => ({ ...meta, filename: `${key}.json`, isLocalStorage: true, savedAt: meta.savedAt || new Date().toISOString() }))
    .sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
}

export const mapMeta = (map) => ({ name: map.name, savedAt: map.savedAt, seed: map.seed, gamemode: map.player?.gamemode || 'creative', chunkCount: map.chunks?.length || 0 });

export async function deleteBrowserMap(filename) {
  const key = mapNameOf(filename);
  await withStore('readwrite', (store) => store.delete(key));
  try { localStorage.removeItem(PREFIX + key); } catch { /* nothing there */ }
}
