// What a key does in Voxel Dash, by where the player is; and how an attempt is named on screen.

/** "Attempt 1", "Attempt 2", ... "Attempt 66". */
export const attemptLabel = (attempt) => `Attempt ${attempt}`;

/**
 * The action of a key that is not a jump, or null. Escape always leaves: from a run (also paused, lost or finished) to
 * the main screen with the levels, and from there out of the mod ('exit').
 */
export function keyAction(code, phase) {
  if (code === 'Escape') return phase === 'menu' ? 'exit' : 'menu';
  if (code === 'KeyP') return 'pause';
  if (code === 'KeyR') return phase === 'menu' ? null : 'retry';
  if (code === 'KeyC') return 'checkpoint';
  if (code === 'Enter') return phase === 'menu' ? 'start' : phase === 'paused' ? 'pause' : 'retry';
  return null;
}
