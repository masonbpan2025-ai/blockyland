// The Age of Broken Blocks, episode 2: what its clips share. Everything general is episode 1's (the look, the water, the world's builder, the light, the
// figures' helpers): imported, never copied, and episode 1's files are not edited. Only what differs is here.
import { CAST, buildEntry } from '../castIndex.js';
import { buildWorld as buildWorld1 } from '../../episode-1/clips/common.js';
import { designOldPlaces } from '../sets.js';
import { isPlant, plantFields } from '../fields.js';
export { isPlant };
export * from '../../episode-1/clips/common.js';
/** Episode 1's world builder with this episode's designs of its structures (2026-12-27, after Gemini's; design.js): the places a clip
 *  raises in its edit (sets.js buildGoldport ...) read stage.design, and episode 1's two (East-Hollow, the quay) are dressed first. */
export const buildWorld = o => buildWorld1({ ...o, edit: st => { st.design = true; designOldPlaces(st, st.places); o.edit?.(st); plantFields(st); } });
/** The voices' folder under public/ (its audio/ and sfx/), the episode's own. */
export const AUDIO_DIR = 'cinema-broken-e2';

/** A figure of episode 2's cast, built by the same calls as cast.html (castIndex.js buildEntry: made, armed with the game's items, dressed). name: what the director and faceScript find it by. */
export async function makeFigure(id, { name = null } = {}) {
  const entry = CAST.find(e => e.id === id); if (!entry) throw new Error(`makeFigure: no cast entry ${id}`);
  const { figure } = await buildEntry(entry);
  if (name) figure.name = name;
  return figure;
}
