// A probe of East-Hollow's blocks for clip 22's plan (loaded by probe-place.mjs through the clip's page with ?probe): the world as episode 4 builds the place, unedited.
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';
const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
  buildPlaces(st, ['eastPalace']);
  const [ax, az] = placeAt4('eastPalace', 0, -110), [bx, bz] = placeAt4('eastPalace', 130, 30);
  for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
} });
const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
window.pilot = { ready: true, debug: { stage: W.stage, G0, NAME, at: (x, z) => placeAt4('eastPalace', x, z) } };
