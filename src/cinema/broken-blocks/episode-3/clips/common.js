// The Age of Broken Blocks, episode 3: what its clips share. Everything general is episode 1's (the look, the water, the world's builder, the light, the
// figures' helpers): imported, never copied, and episode 1's files are not edited. Only what differs is here.
import { CAST, buildEntry } from '../castIndex.js';
import { buildWorld as buildWorld1 } from '../../episode-1/clips/common.js';
import { dressPlaces } from '../biomes.js';
import { isPlant } from '../../../biomes.js';
import { PLACES3 } from '../sets.js';
export * from '../../episode-1/clips/common.js';
/** The clip's world; with `?biome` in the page's address its places stand in their biomes (biomes.js), laid over the land as the clip has shaped it, off the story's ground (storyGround.js). Off until the user asks for
 *  the biomes in this episode's clips. window.__biomeSolid: the solid blocks it added, which film/scripts/record-story-ground.mjs holds against everybody who moves in the clip. */
const BIOME = typeof location !== 'undefined' && new URLSearchParams(location.search).has('biome');
export const buildWorld = o => buildWorld1(!BIOME ? o : { ...o, edit: st => {
  o.edit?.(st); const put = st.put, added = new Map(); st.put = (x, y, z, id) => { const was = st.world.getVoxel(x, y, z); if (id && !isPlant(id) && (!was || isPlant(was))) added.set(`${x},${y},${z}`, id); put(x, y, z, id); };
  dressPlaces(st, PLACES3); st.put = put; window.__biomeSolid = added; } });
/** The voices' folder under public/ (its audio/ and sfx/), the episode's own. */
export const AUDIO_DIR = 'cinema-broken-e3';

/** A figure of episode 3's cast, built by the same calls as cast.html (castIndex.js buildEntry: made, armed with the game's items, dressed). name: what the director and faceScript find it by. */
export async function makeFigure(id, { name = null } = {}) {
  const entry = CAST.find(e => e.id === id); if (!entry) throw new Error(`makeFigure: no cast entry ${id}`);
  const { figure } = await buildEntry(entry);
  if (name) figure.name = name;
  return figure;
}
