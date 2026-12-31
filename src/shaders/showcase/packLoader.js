// The packs' data, loaded when a pack is chosen and not before. Each texture is a script file (a page opened from disk may
// not fetch), its pictures decoded and packed by workers. window.__SHOWCASE__ is what the data files call.
import * as THREE from 'three';
import DecodeWorker from './decode.worker.js?worker&inline';

const base = () => window.__SHOWCASE_DATA__ ?? 'data/';
const found = new Map(), asked = new Map(); // 'pack/texture' -> its entry; script file -> its promise
let index = {};
window.__SHOWCASE__ = { add(pack, name, entry) { found.set(`${pack}/${name}`, entry); }, packs(all) { index = all; } };

function script(file) {
  if (!asked.has(file)) asked.set(file, new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = base() + file; s.async = true;
    s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); asked.delete(file); no(new Error(`${file} is not there`)); }; document.head.append(s);
  }));
  return asked.get(file);
}
/** Which packs the data folder holds: { key: { tag, size, oneFile, textures } }. Empty when there is no data folder. */
/** A page with a pack inside it (src/cinema/realismLook.js) hands it over here, and no file is asked for. */
export function addPack(key, info, textures) { index[key] = info; for (const [n, e] of Object.entries(textures)) found.set(`${key}/${n}`, e); }
export async function packIndex() { try { await script('packs.js'); } catch { index = {}; } return index; }

let workers = null, next = 0; const waiting = new Map();
function decode(message) {
  if (!workers) workers = Array.from({ length: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 1)) }, () => {
    const w = new DecodeWorker(); w.onmessage = ({ data }) => { const p = waiting.get(data.id); waiting.delete(data.id); data.error ? p.no(new Error(data.error)) : p.ok(data.maps); }; w.onerror = e => { for (const p of waiting.values()) p.no(new Error(e.message || 'a worker failed')); waiting.clear(); }; return w;
  });
  const id = ++next; return new Promise((ok, no) => { waiting.set(id, { ok, no }); workers[id % workers.length].postMessage({ id, ...message }); });
}
/** Can this graphics card read the packed pictures? */
export function canCompress(renderer) { const has = n => renderer.extensions.has(n); return has('WEBGL_compressed_texture_s3tc') && has('WEBGL_compressed_texture_s3tc_srgb') && has('EXT_texture_compression_rgtc'); }

/** One texture's entry from its file. Whoever asks while it loads shares it; a big pack's text is let go after. */
async function entry(info, key, n) {
  const file = info.oneFile ? `${key}.js` : `${key}/${n}.js`, id = `${key}/${n}`;
  if (!found.has(id)) await script(file); const e = found.get(id); if (!e) throw new Error(`${n} is missing from ${key}`);
  if (!info.oneFile) setTimeout(() => { found.delete(id); asked.delete(file); }, 0);
  return e;
}
const kept = new Map(), flying = new Map(); // packs decoded, while anybody still holds them; packs being decoded: both sides of a comparison may ask for the same one

/**
 * The part of a pack that a scene draws, decoded: { key, size, wanted, layers, surfaces, formats, colour, relief, surface }, each of
 * the last three a list of mips with every layer in it. Without the packed formats a pack over 256 is drawn at 256 (size < wanted).
 */
export function loadPack(key, names, renderer, progress = () => {}) {
  const info = index[key]; if (!info) return Promise.reject(new Error('This pack is not ready.'));
  const want = names.map(n => n.replace(/\.png$/, '')).filter(n => info.textures.includes(n)).sort();
  const bc = info.size > 128 && canCompress(renderer), id = `${key}|${bc}|${want.join()}`, held = kept.get(id)?.deref();
  if (held) return Promise.resolve(held);
  if (!flying.has(id)) flying.set(id, decodePack(key, info, want, bc, progress).then(p => { kept.set(id, new WeakRef(p)); return p; }).finally(() => flying.delete(id)));
  return flying.get(id);
}
async function decodePack(key, info, want, bc, progress) {
  const size = bc ? info.size : Math.min(256, info.size); let done = 0; progress(0);
  const each = await Promise.all(want.map(async n => {
    const e = await entry(info, key, n), maps = await Promise.all(e.tiles.map(tile => decode({ tile, size, holes: e.holes, bc })));
    progress(++done / want.length); return { maps, w: e.w, h: e.h, flags: e.flags, tint: e.tint };
  }));
  const tiles = each.flatMap(e => e.maps), surfaces = Object.fromEntries(want.map((n, i) => { const { w, h, flags, tint } = each[i]; return [n, { w, h, flags, tint }]; }));
  const join = k => tiles[0][k].map((first, m) => { const data = new Uint8Array(first.length * tiles.length); tiles.forEach((t, i) => data.set(t[k][m], i * first.length)); const s = Math.max(1, size >> m); return { data, width: s, height: s }; });
  const [three, five] = bc ? [THREE.RGBA_S3TC_DXT5_Format, THREE.RED_GREEN_RGTC2_Format] : [THREE.RGBAFormat, THREE.RGBAFormat];
  return { key, size, wanted: info.size, layers: tiles.length, surfaces, formats: { colour: three, relief: five, surface: three }, colour: join(0), relief: join(1), surface: join(2) };
}
