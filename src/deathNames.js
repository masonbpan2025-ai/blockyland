/** The death screen's buttons (deathScreen.js): in a Hardcore world there is no respawn, only watching or deleting it. */
export const deathButtons = (hardcore) => (hardcore ? { respawn: 'Spectate Game', title: 'Delete World' } : { respawn: 'Respawn', title: 'Title Screen' });
