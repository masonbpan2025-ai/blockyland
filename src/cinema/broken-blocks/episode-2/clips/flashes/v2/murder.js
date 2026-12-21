import { murderCast, murderFlash, MURDER, murderSounds } from '../murder.js';
import { clipFlashes } from './kit.js';
export { murderCast, MURDER, murderSounds };

// clips/flashes/murder.js on the pocket kit (an example; clips 3 and 10 keep murder.js until their builders switch). Already in a real place (the Gilded Throne
// Hall's banquet table, Goldport: places.js `goldportHall`), so only the switching changes: the flash's key (MURDER.key) through the clip's light on its frames,
// its two window lights and its people shown only in its window (pk.sync), the clip's own light at the cut back. Not a 9-frame flash (1.6 s, SWORD S10's finisher).
/** ctx, at: murderFlash's; shots: the clip's cut list; name: the flash's shot; lightFn: the clip's light(site, t, key). -> clipFlashes' and MU (murderFlash's) */
export function murderPocket(ctx, at, { shots, lightFn, name = 'murder' }) {
  const MU = murderFlash(ctx, at);
  return { ...clipFlashes({ shots, lightFn, flashes: { [name]: { flash: MU, key: MU.key ?? MURDER.key } } }), MU };
}
