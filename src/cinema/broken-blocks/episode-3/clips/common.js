// The Age of Broken Blocks, episode 3: what its clips share. Everything general is episode 1's (the look, the water, the world's builder, the light, the
// figures' helpers): imported, never copied, and episode 1's files are not edited. Only what differs is here.
import { CAST, buildEntry } from '../castIndex.js';
export * from '../../episode-1/clips/common.js';
/** The voices' folder under public/ (its audio/ and sfx/), the episode's own. */
export const AUDIO_DIR = 'cinema-broken-e3';

/** A figure of episode 3's cast, built by the same calls as cast.html (castIndex.js buildEntry: made, armed with the game's items, dressed). name: what the director and faceScript find it by. */
export async function makeFigure(id, { name = null } = {}) {
  const entry = CAST.find(e => e.id === id); if (!entry) throw new Error(`makeFigure: no cast entry ${id}`);
  const { figure } = await buildEntry(entry);
  if (name) figure.name = name;
  return figure;
}
