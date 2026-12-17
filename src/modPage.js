// The Mods page (mod.html, at /mod): the game's Mods window on a page of its own -- a tile for each mod, its picture
// and its name under it, and a search box -- that loads the list of mods and their pictures and nothing of the game
// (tests/lightPages.test.js holds its imports to a handful of small modules). A tile is a link: it opens the game
// with that mod (/?mod=<its map file>), and the game loads it as soon as it is ready (UIManager.playModFromLink).
import { fetchDesignedWorlds } from './mods/designedWorldList.js';
import { galleryTiles, tileMatches } from './modsGallery.js';

/** The game, opened on one mod. */
export function playUrl(tile) {
  return `/?mod=${encodeURIComponent(tile.filename)}`;
}

/** One tile: the Mods window's markup, with a link where the window has a button. */
export function tileElement(doc, tile) {
  const item = doc.createElement('div');
  item.className = `mod-tile${tile.big ? ' mod-tile-big' : ''}`;
  item.dataset.filename = tile.filename;
  const link = doc.createElement('a');
  link.className = 'mod-tile-btn';
  link.href = playUrl(tile);
  if (tile.description) link.title = tile.description;
  const art = doc.createElement('span');
  art.className = 'mod-tile-art';
  const img = doc.createElement('img');
  img.src = tile.logoUrl;
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  art.appendChild(img);
  const label = doc.createElement('span');
  label.className = 'mod-tile-name';
  const text = doc.createElement('span');
  text.textContent = tile.name;
  label.appendChild(text);
  link.append(art, label);
  item.appendChild(link);
  return item;
}

/**
 * Fill the page: a tile per mod, the count, and the search box.
 * @param {Document} doc
 * @returns {Promise<{tiles: object[]}>}
 */
export async function showMods(doc = document) {
  const list = doc.getElementById('mod-list');
  const count = doc.getElementById('mod-count');
  const search = doc.getElementById('mod-search');
  let worlds = [];
  try {
    ({ worlds } = await fetchDesignedWorlds());
  } catch (err) {
    list.replaceChildren(message(doc, `Failed to load mods: ${err.message}`));
    return { tiles: [] };
  }
  const tiles = galleryTiles(worlds);
  count.textContent = `${tiles.length} mod${tiles.length === 1 ? '' : 's'}`;
  if (!tiles.length) {
    list.replaceChildren(message(doc, 'No mods available. Check the mods folder.'));
    return { tiles };
  }
  const shown = tiles.map((tile) => ({ tile, item: tileElement(doc, tile) }));
  list.replaceChildren(...shown.map((s) => s.item));
  const none = message(doc, '');
  const filter = () => {
    let matches = 0;
    for (const { tile, item } of shown) {
      item.hidden = !tileMatches(tile, search.value);
      if (!item.hidden) matches++;
    }
    if (!matches && search.value.trim()) {
      none.textContent = `No mod matches "${search.value.trim()}"`;
      list.appendChild(none);
    } else none.remove();
  };
  search.addEventListener('input', filter);
  filter();
  return { tiles };
}

function message(doc, text) {
  const el = doc.createElement('div');
  el.className = 'mods-arcade-empty';
  el.textContent = text;
  return el;
}

if (typeof document !== 'undefined' && document.getElementById('mod-list')) showMods(document);
