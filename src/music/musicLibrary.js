// The player's own music files: the real soundtrack, for a player who owns it.
//
// The game cannot ship Minecraft's music, but a player who has it (from their own copy of the game, or the soundtrack
// they bought) can pick the files here. They are kept in this browser only (IndexedDB), never uploaded and never part
// of the game, and the game plays them in place of its own pieces.

export const MUSIC_EXTENSIONS = Object.freeze(['.ogg', '.oga', '.mp3', '.wav', '.m4a', '.aac', '.flac', '.opus', '.webm']);

/** Whether a picked file is music: by its type, or by its name when the browser gives no type. */
export function isMusicFile(file) {
  if (!file) return false;
  const type = String(file.type ?? '');
  if (type.startsWith('audio/')) return true;
  if (type && type !== 'application/octet-stream' && !type.startsWith('video/webm')) return false;
  const name = String(file.name ?? '').toLowerCase();
  return MUSIC_EXTENSIONS.some(ext => name.endsWith(ext));
}

/** A track's title from its file name: "music/game/sweden.ogg" -> "Sweden", "03 - wet_hands.mp3" -> "Wet Hands". */
export function trackTitle(name) {
  const base = String(name ?? '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
  const words = base.replace(/^\d+\s*[-.)_]?\s*/, '').replace(/[_-]+/g, ' ').trim();
  return (words || base).replace(/\b\p{L}/gu, c => c.toUpperCase());
}

/** Where tracks are kept: an object with `all()`, `replace(records)` and `clear()`. In memory, for tests and fallback. */
export function memoryStore() {
  let records = [];
  return {
    async all() { return records.slice(); },
    async replace(next) { records = next.slice(); },
    async clear() { records = []; },
  };
}

/** The browser's IndexedDB, one object store of { name, blob } records. */
export function indexedDbStore(indexedDB = globalThis.indexedDB, dbName = 'blockyland-music') {
  if (!indexedDB) return memoryStore();
  const open = () => new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('tracks', { autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const run = async (mode, work) => {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('tracks', mode);
        const store = tx.objectStore('tracks');
        const result = work(store);
        tx.oncomplete = () => resolve(result?.result ?? result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  };
  return {
    all: () => run('readonly', store => store.getAll()),
    replace: records => run('readwrite', store => { store.clear(); for (const r of records) store.add(r); }),
    clear: () => run('readwrite', store => { store.clear(); }),
  };
}

export class MusicLibrary {
  constructor(store = indexedDbStore()) {
    this.store = store;
    this.tracks = []; // { name, title, blob }
    this.ready = null;
  }

  get count() { return this.tracks.length; }

  /** Read the tracks kept from an earlier visit. */
  load() {
    this.ready ??= this.store.all()
      .then(records => { this.tracks = (records ?? []).filter(r => r?.blob).map(r => ({ name: r.name, title: trackTitle(r.name), blob: r.blob })); })
      .catch(() => { this.tracks = []; });
    return this.ready;
  }

  /** The picked files become the library (what is not music is left out). Returns how many were kept. */
  async replace(files) {
    const music = [...(files ?? [])].filter(isMusicFile);
    if (!music.length) return 0;
    const records = music.map(f => ({ name: f.name, blob: f }));
    this.tracks = records.map(r => ({ name: r.name, title: trackTitle(r.name), blob: r.blob }));
    try { await this.store.replace(records); } catch { /* kept for this visit only */ }
    return music.length;
  }

  async clear() {
    this.tracks = [];
    try { await this.store.clear(); } catch { /* nothing kept */ }
  }

  /** One track's sound, decoded by the given audio context. */
  async decode(index, ctx) {
    const track = this.tracks[index];
    if (!track || !ctx) return null;
    const bytes = await track.blob.arrayBuffer();
    return ctx.decodeAudioData(bytes);
  }
}
