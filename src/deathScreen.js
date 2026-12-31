// The death screen's two buttons. In Survival they are Respawn and Title Screen; in a Hardcore world there is no
// respawn, so they are Spectate Game (stay, only watching) and Delete World.
import { deleteSavedMap } from './mapManager.js';
import { deathButtons } from './deathNames.js';

/** Name the buttons for this world. Called as the screen opens. */
export function dressDeathScreen(hardcore, doc = document) {
  const names = deathButtons(hardcore), respawn = doc.getElementById('btn-death-respawn'), title = doc.getElementById('btn-death-title');
  if (respawn) respawn.textContent = names.respawn;
  if (title) { title.textContent = names.title; title.classList.toggle('mc-btn-red', Boolean(hardcore)); }
}

/**
 * Delete the world being played, for good, and leave it. A world never saved has no copy to delete: leaving ends it.
 * @param {{leave: () => void, confirm?: (question: string) => boolean, remove?: Function}} how
 * @returns {Promise<boolean>} false when the player thought better of it
 */
export async function deleteWorldPlayed(game, { leave, confirm = (question) => window.confirm(question), remove = deleteSavedMap }) {
  const keeper = game.savedMaps, map = keeper?.map ?? null;
  if (!confirm(map ? `Delete "${map.name}" for good? This cannot be undone.` : 'Delete this world for good? This cannot be undone.')) return false;
  if (keeper) keeper.map = null; // so that leaving does not write it back
  leave();
  if (map) {
    await keeper.busy; // a save already on its way would bring it back
    await remove(`${map.key}.json`, game);
  }
  return true;
}
