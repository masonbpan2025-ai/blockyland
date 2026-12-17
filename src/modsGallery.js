// The Mods window as a wall of game tiles: each mod's picture, its name under it, a click to play.
//
// A mod's picture is the `logo` its mod.json names (the catalog carries its URL as `logoUrl`); a mod without one
// gets a picture drawn from its name, so a new mod still has a tile. Free of the DOM: ui.js builds the tiles from
// what these functions return, and tests/modsGallery.test.js reads them directly.
import { discoverMods, modForMap, modForMechanism } from './mods/loader.js';

/** One tile in about nine is drawn two cells wide and two high, the first of them in the top-left corner. */
const BIG_EVERY = 9;

/** The mod a designed world belongs to: by the mod id the server reports, else by its map file, else by mechanism. */
export function modForWorld(world, mods) {
  if (!world) return null;
  return (world.modId && mods.find(m => m.id === world.modId))
    || modForMap(mods, world.filename)
    || modForMechanism(mods, world.mechanism)
    || null;
}

/** A small, stable hash of a string, for the colours of a drawn picture. */
function hashOf(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

const escapeXml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

/** Up to two initials: "Bed Wars" -> "BW", "Parkour" -> "P". */
export function initialsOf(name) {
  const words = String(name ?? '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map(w => [...w][0].toUpperCase()).join('') || '?';
}

/** A picture for a mod that has no logo: its initials on a colour of its own, with a few blocks. A data: URL. */
export function fallbackLogo(name) {
  const h = hashOf(name), hue = h % 360, hue2 = (hue + 40) % 360;
  const blocks = [[22, 150, 26], [150, 26, 22], [158, 140, 18], [30, 34, 14]]
    .map(([x, y, s], k) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="#fff" opacity="${0.16 + (k % 2) * 0.08}" transform="rotate(${(h >> (k * 3)) % 30 - 15} ${x + s / 2} ${y + s / 2})"/>`)
    .join('');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">'
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 85% 62%)"/><stop offset="1" stop-color="hsl(${hue2} 80% 45%)"/></linearGradient></defs>`
    + `<rect width="200" height="200" fill="url(#g)"/>${blocks}`
    + `<text x="100" y="104" text-anchor="middle" dominant-baseline="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="78" fill="#000" opacity=".22" transform="translate(4 5)">${escapeXml(initialsOf(name))}</text>`
    + `<text x="100" y="104" text-anchor="middle" dominant-baseline="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="78" fill="#fff">${escapeXml(initialsOf(name))}</text>`
    + '</svg>';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * The tiles for a list of designed worlds, in the list's order.
 * @returns {{key: string, name: string, description: string, filename: string, logoUrl: string, hasLogo: boolean, big: boolean}[]}
 */
export function galleryTiles(worlds, mods = discoverMods().mods) {
  return (worlds ?? []).map((world, index) => {
    const mod = modForWorld(world, mods);
    const name = world.name || mod?.name || String(world.filename ?? '').replace(/\.(json|mcworld)$/i, '');
    return {
      key: String(world.filename ?? name),
      name,
      description: world.description || mod?.description || '',
      filename: world.filename,
      logoUrl: mod?.logoUrl || fallbackLogo(name),
      hasLogo: Boolean(mod?.logoUrl),
      big: index % BIG_EVERY === 0,
    };
  });
}

/** Whether a tile matches what was typed in the search box: every word, in its name or its description. */
export function tileMatches(tile, query) {
  const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = `${tile.name} ${tile.description}`.toLowerCase();
  return words.every(w => text.includes(w));
}
