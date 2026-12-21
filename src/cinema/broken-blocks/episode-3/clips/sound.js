// Episode 3's mix: episode 1's mixClip (its recipes, its levels), reading the episode's own folder. Episode 1's recipes fetch from public/cinema-broken-g4/;
// for the length of one mix the page's fetch asks public/cinema-broken-e3/ for the same path, so no file of episode 1 changes (the opt-in is here, not there).
import { mixClip as mixEp1 } from '../../episode-1/clips/sound.js';
export { RECIPES, SR } from '../../episode-1/clips/sound.js';
export async function mixClip(opts) {
  const real = globalThis.fetch;
  globalThis.fetch = (u, ...a) => real(typeof u === 'string' ? u.replace('cinema-broken-g4/', 'cinema-broken-e3/') : u, ...a);
  try { return await mixEp1(opts); } finally { globalThis.fetch = real; }
}
