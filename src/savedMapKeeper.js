// A saved map keeps what you do in it. While one is played (loaded from the list, or saved under a name) this writes it
// back to that same map: all of it every CHECKPOINT_SECONDS, and, the moment you leave, what changed since.
//
// Leaving is the hard part. A page that is closing may finish no request, and a map is megabytes. So on leaving, only the
// differences are written, at once, to localStorage (`writeExit`): the player, their respawn point, the inventory, the
// mobs, and the chunks that changed since the last whole save. Loading the map lays them over it (`mergeExitRecord`).
export const CHECKPOINT_SECONDS = 30;
const EXIT_PREFIX = 'mc_map_exit_';
const SLICE_MS = 4;

const MAIN = (map) => map.session?.dimension || 'overworld';
const chunkKey = (dimension, c) => `${dimension}|${c.cx},${c.cz}`;

/** Every dimension's chunks, live. */
function* liveChunks(world) {
  const main = world.dimension || 'overworld';
  for (const chunk of world.chunks.values()) yield [main, chunk];
  for (const [dimension, chunks] of Object.entries(world.dimensionChunks ?? {})) {
    if (dimension !== main) for (const chunk of chunks.values()) yield [dimension, chunk];
  }
}

/** A saved map as chunk key -> that chunk's text, which is how two saves of a chunk are compared. */
export function savedChunkTexts(map) {
  const texts = new Map();
  for (const c of map.chunks ?? []) texts.set(chunkKey(MAIN(map), c), JSON.stringify(c));
  for (const [dimension, data] of Object.entries(map.dimensions ?? {})) for (const c of data.chunks ?? []) texts.set(chunkKey(dimension, c), JSON.stringify(c));
  return texts;
}

/** The JSON of a map whose chunks are already text. */
export function assembleMap(head, texts) {
  const by = new Map();
  for (const [key, text] of texts) {
    const dimension = key.slice(0, key.indexOf('|'));
    if (!by.has(dimension)) by.set(dimension, []);
    by.get(dimension).push(text);
  }
  const { chunks, dimensions = {}, ...rest } = head;
  const others = Object.entries(dimensions).map(([dimension, { chunks: none, ...data }]) =>
    `${JSON.stringify(dimension)}:${JSON.stringify(data).slice(0, -1)}${Object.keys(data).length ? ',' : ''}"chunks":[${(by.get(dimension) ?? []).join(',')}]}`);
  return `${JSON.stringify(rest).slice(0, -1)},"dimensions":{${others.join(',')}},"chunks":[${(by.get(MAIN(head)) ?? []).join(',')}]}`;
}

/**
 * Lay what was written on leaving over the map it belongs to. Ignored when the map was saved after it, or is older than
 * the save the differences were counted from (a copy put back by hand): then they do not fit.
 */
export function mergeExitRecord(map, record) {
  if (!record?.head || !(record.head.savedAt > (map.savedAt ?? '')) || (map.savedAt ?? '') < (record.base ?? '')) return map;
  const texts = new Map();
  const add = (dimension, c) => texts.set(chunkKey(dimension, c), [dimension, c]);
  for (const c of map.chunks ?? []) add(MAIN(map), c);
  for (const [dimension, data] of Object.entries(map.dimensions ?? {})) for (const c of data.chunks ?? []) add(dimension, c);
  for (const [dimension, c] of record.chunks ?? []) add(dimension, c);
  const merged = { ...map, ...record.head, chunks: [], dimensions: {} };
  for (const [dimension, c] of texts.values()) {
    if (dimension === MAIN(merged)) { merged.chunks.push(c); continue; }
    const data = merged.dimensions[dimension] ??= { structureOrientations: record.head.dimensions?.[dimension]?.structureOrientations ?? map.dimensions?.[dimension]?.structureOrientations ?? [], chunks: [] };
    data.chunks.push(c);
  }
  return merged;
}

export function readExitRecord(key, local = globalThis.localStorage) {
  try { return JSON.parse(local?.getItem(EXIT_PREFIX + key) ?? 'null'); } catch { return null; }
}
export function dropExitRecord(key, local = globalThis.localStorage) {
  try { local?.removeItem(EXIT_PREFIX + key); } catch { /* nothing there */ }
}

export class SavedMapKeeper {
  /**
   * @param {object} game
   * @param {{head: (game, name) => object, encodeChunk: (chunk) => object, write: (map, text, head) => Promise<void>,
   *   local?: Storage, pause?: () => Promise<void>}} tools `head` is a save without its chunks; `write` throws if it could not store
   */
  constructor(game, { head, encodeChunk, write, local, pause }) {
    Object.assign(this, { game, head, encodeChunk, write });
    this.local = local ?? (() => { try { return globalThis.localStorage; } catch { return null; } })();
    this.pause = pause ?? (() => new Promise((resolve) => setTimeout(resolve, 0)));
    /** The map being played: { name, key, where, base, stored } or null. */
    this.map = null;
    this.texts = new WeakMap(); // chunk -> { revision, text }
    this.timer = 0;
    this.busy = null;
  }

  /** From now on this is the map being played. `stored` is what its saved copy holds (savedChunkTexts). */
  begin({ name, key, where, base, stored, soon = false }) {
    this.map = { name, key, where, base: base ?? '', stored: stored ?? new Map() };
    this.timer = soon ? CHECKPOINT_SECONDS - 2 : 0;
    this.warned = false;
  }

  /** A whole, running world of the player's own: never one that is still loading or half taken apart. */
  canSave() {
    const g = this.game, phase = g.lifecycle?.phase;
    return Boolean(this.map && g.worldReady && (phase === undefined || phase === 'ready') && !g.modRuntime?.exclusiveSimulation);
  }

  chunkText(chunk) {
    const revision = chunk.weatherRevision ?? 0; // Chunk.setVoxel counts it up at every change
    let entry = this.texts.get(chunk);
    if (!entry || entry.revision !== revision) this.texts.set(chunk, entry = { revision, text: JSON.stringify(this.encodeChunk(chunk)) });
    return entry.text;
  }

  update(dt) {
    if (!this.map) return;
    this.timer += dt;
    if (this.timer >= CHECKPOINT_SECONDS && this.canSave()) void this.checkpoint();
  }

  /** Save the whole map. The chunks are encoded a few milliseconds at a time; the rest is taken in one go at the end. */
  checkpoint() {
    if (this.busy) return this.busy;
    if (!this.canSave()) return Promise.resolve(false);
    this.timer = 0;
    const map = this.map;
    this.busy = this.#checkpoint(map).catch((error) => {
      console.warn('[Saves] could not save the map being played:', error);
      if (!this.warned && this.map === map) this.game.ui?.addChatMessage?.(`Could not save "${map.name}": ${error.message}`, 'error');
      this.warned = true;
      return false;
    }).finally(() => { this.busy = null; });
    return this.busy;
  }

  async #checkpoint(map) {
    let started = performance.now();
    for (const [, chunk] of [...liveChunks(this.game.world)]) {
      this.chunkText(chunk);
      if (performance.now() - started > SLICE_MS) { await this.pause(); started = performance.now(); }
    }
    if (this.map !== map || !this.canSave()) return false;
    const texts = new Map();
    for (const [dimension, chunk] of liveChunks(this.game.world)) texts.set(chunkKey(dimension, chunk), this.chunkText(chunk));
    const head = this.head(this.game, map.name);
    await this.write(map, assembleMap(head, texts), head);
    map.base = head.savedAt;
    map.stored = texts;
    this.warned = false;
    const exit = readExitRecord(map.key, this.local);
    if (exit && !(exit.head?.savedAt > head.savedAt)) dropExitRecord(map.key, this.local);
    return true;
  }

  /** Write what changed since the last whole save, before this returns. */
  writeExit() {
    if (!this.canSave()) return false;
    const { map } = this;
    const changed = [];
    for (const [dimension, chunk] of liveChunks(this.game.world)) {
      if (!chunk.modified && this.game.world.generationMode !== 'authored') continue; // the seed makes it again
      const text = this.chunkText(chunk);
      if (map.stored.get(chunkKey(dimension, chunk)) !== text) changed.push(`[${JSON.stringify(dimension)},${text}]`);
    }
    const text = `{"base":${JSON.stringify(map.base)},"head":${JSON.stringify(this.head(this.game, map.name))},"chunks":[${changed.join(',')}]}`;
    const put = () => { this.local.setItem(EXIT_PREFIX + map.key, text); return true; };
    try { return put(); } catch { /* full: this map's spare copy goes, when the map itself is kept elsewhere */ }
    try {
      if (map.where) this.local.removeItem(`mc_map_save_${map.key}`);
      return put();
    } catch (error) {
      console.warn('[Saves] no room to keep the last changes:', error?.message ?? error);
      return false;
    }
  }

  /** The player leaves this world: keep the last of it, and stop. */
  leave() {
    try { this.writeExit(); } finally { this.map = null; }
  }

  /** Closing the page, switching tab, or putting the phone away. */
  listen(win = window, doc = document) {
    const out = () => { this.writeExit(); };
    win.addEventListener('pagehide', out);
    doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'hidden') { out(); void this.checkpoint(); } });
  }
}
