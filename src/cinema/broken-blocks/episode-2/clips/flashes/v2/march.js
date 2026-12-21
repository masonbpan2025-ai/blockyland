import * as K from '../../common.js';
import { marchCast, marchFlash, MARCH_KEY } from '../march.js';
import { marchSounds } from '../marchTimes.js';
import { clipFlashes } from './kit.js';
export { marchCast, marchSounds };

// clips/flashes/march.js on the pocket kit (an example; clip 10 keeps march.js until its builder switches): the flash's key through the clip's light,
// shown only in its window. The next step (places.js `luvaleHighway`): Luvale's own highway (buildLuvale, land ['luvale']: clip 10's makeSets takes
// { edit, land }), where clip 6 marched this column, instead of the plane at y 200 (INVENTIONS I10-b30d); march.js's marks are written about one origin.
/** ctx, at: marchFlash's; shots: the clip's cut list; name: the flash's shot; lightFn: the clip's light(site, t, key, L). -> clipFlashes' and MA (marchFlash's) */
export function marchPocket(ctx, at, { shots, lightFn, name = 'march' }) {
  const MA = marchFlash(ctx, at);
  return { ...clipFlashes({ shots, lightFn, flashes: { [name]: { flash: MA, key: MA.key ?? MARCH_KEY, sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sources: MA.sources ?? [] } } } }), MA };
}
