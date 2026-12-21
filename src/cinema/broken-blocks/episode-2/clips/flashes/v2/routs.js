import * as K from '../../common.js';
import { routCast, routFlashes, routSounds, FLASH_KEY } from '../routs.js';
import { clipFlashes } from './kit.js';
export { routCast, routSounds };

// clips/flashes/routs.js on the pocket kit (an example; clips 18 and 21 keep routs.js until their builders switch). What changes for the clip:
//   - no FLASH_KEY table in its light: the kit's pk.light puts each flash's key on through the clip's own light function, and the clip's own key back at the cut;
//   - no FL.offAll() at the top of its director: pk.sync(t) hides each flash outside its window, every frame;
//   - clip 18 (the treasury at night): its gameLook sunDirection becomes P.pk.sky(nightSun), which gives the day's sun on the two flashes' frames (its hand fix, made general);
//   - checkWindows says if a flash is not 9 frames or an edge is not a cut.
// The next step (places.js): the rout is Longspoon's own red clay (`longspoon`: buildLongspoon, land ['longspoon']) and the gallop Goldport's own road west of the
// gate (`goldportGate`), not the two planes at y 200 (INVENTIONS I18/I21 rows); routs.js's lenses and runs are written about a mark, so the port is its two origins.
/**
 * ctx: routFlashes' ({ cast, scene, act, place, at: { rout, gate } }); shots: the clip's cut list (shot names fR and fG); lightFn: the clip's light(site, t, key).
 * -> clipFlashes' ({ pk, windows, problems, pose(name, t), cam(name) }) and FL (routFlashes')
 */
export function routPockets(ctx, { shots, lightFn }) {
  const FL = routFlashes(ctx);
  const P = clipFlashes({ shots, lightFn, flashes: {
    fR: { flash: FL.rout, key: FLASH_KEY.fR, sun: K.LIGHT_I.sun, nine: true },
    fG: { flash: FL.gate, key: FLASH_KEY.fG, sun: K.LIGHT_I.sun, nine: true },
  } });
  return { ...P, FL };
}
