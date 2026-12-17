// The list of mods to play: the designed worlds the dev server reports (/api/designed-worlds), or, with no server (the
// static site), the maps the built-in mods declare. Kept apart from mapManager.js -- which loads and saves whole
// worlds and imports most of the game -- so the Mods page (mod.html) can show its tiles without loading the game.
import { discoverMods } from './loader.js';

export const CURATED_DESIGNED_WORLDS = discoverMods().mods.flatMap(mod => mod.maps.map(filename => ({
  name: mod.name, filename, description: mod.description, worldType: 'designed',
  mechanism: mod.mechanism, mechanismName: mod.name, gamemode: 'survival',
  path: mod.mapUrls?.[filename],
})));

/**
 * List all designed maps from the designed_worlds folder.
 */
export async function fetchDesignedWorlds() {
  try {
    const res = await fetch('/api/designed-worlds');
    if (res.ok) {
      const data = await res.json();
      if (data.worlds && data.worlds.length > 0) {
        return { worlds: data.worlds, defaultPath: data.defaultPath || 'designed_worlds/' };
      }
    }
  } catch (e) {
    console.warn('Backend /api/designed-worlds unreachable, using curated designed worlds fallback');
  }

  // Fallback to curated designed worlds so designed maps are always available!
  return { worlds: CURATED_DESIGNED_WORLDS, defaultPath: 'designed_worlds/' };
}
