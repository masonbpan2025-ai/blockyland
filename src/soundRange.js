// How far a sound carries: 32 blocks in a straight line, in every direction -- up, down and any diagonal alike. A sound
// made farther from the player than that is not heard at all.
//
// The sound engine (audio.js) knows the listener (`sounds.listener`, the player, set in main.js). A sound with a place
// is played through `soundsAt(sounds, where)`; the mob manager instead names a source for everything a mob does
// (`withSoundSource`, and `sounds.source` in its update loop), so no mob sound has to ask for itself. Sounds without a
// place -- the player's own, menus, music, rain all around -- are always heard.
export const SOUND_RANGE = 32;

const nothing = () => {};
/** Stands in for the engine when a sound is out of range: every sound it is asked for is silence. */
const SILENT = new Proxy({}, { get: () => nothing });

const xyz = (at) => (Array.isArray(at) ? at : [at?.x, at?.y, at?.z]);

/** Whether the listener hears a sound made at `at` (a vector or [x, y, z]). An unknown listener or place: yes. */
export function inEarshot(sounds, at) {
  const [x, y, z] = xyz(at), [lx, ly, lz] = xyz(sounds?.listener?.position);
  const d = Math.hypot(x - lx, y - ly, z - lz);
  return !Number.isFinite(d) || d <= SOUND_RANGE;
}

/** The engine for a sound made at `at`: itself when the player is in range, silence when not. */
export function soundsAt(sounds, at) {
  return sounds && !inEarshot(sounds, at) ? SILENT : sounds;
}

/** Run `fn` with every sound it makes coming from `at`. */
export function withSoundSource(sounds, at, fn) {
  if (!sounds) return fn();
  const before = sounds.source;
  sounds.source = at;
  try { return fn(); } finally { sounds.source = before; }
}
