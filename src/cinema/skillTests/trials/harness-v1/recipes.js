// BUILD_TRIALS harness: the plan's data and lens recipes, gathered for the shot modules (HARNESS_API.md section 2).
// Nothing here needs a browser: the film and probe.mjs both build `ctx` from it. The plan's own modules are imported, not
// copied, so every arm and the Fable build read one plan (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md).
import * as T from 'three';
import { PT, FIELD, QI_INF, RD_INF, QI_ARCH, QI_CAV, GALLOP } from '../../hammerAnvilPlan.js';
import { lensAt, markOf, yawOf, bearingTo, BANDS, bandMarks, bandCam, HALDOR_KEYS, haldorAt, MEASURE, EAST, WEST, D2R, playBattle } from '../../hammerAnvilShots.js';
import { DUELS } from '../../hammerAnvilDuels.js';
import { JOUST } from '../../hammerAnvilJoust.js';
import { CLASH } from '../../hammerAnvilClash.js';
import { CHASE } from '../../hammerAnvilChase.js';

export { PT, FIELD, QI_INF, RD_INF, QI_ARCH, QI_CAV, GALLOP, BANDS, HALDOR_KEYS, haldorAt, MEASURE, EAST, WEST, D2R };
export const GY = 3;
export const v = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** The battle, played forward once with the plan's script (the champions' pass, the troops' pass, the chase, the pairs). */
export const makeBattle = (hidden = []) => playBattle(hidden);

/** The plan's named men of the battle (copy ids): the pairs of the close fights, the champions, the pass, the chase. */
export const PLAN_IDS = {
  duels: Object.fromEntries(DUELS.filter(d => d.q).map(d => [d.id, { q: d.q, r: d.r, at: d.at, th: d.th }])),
  joust: { q: JOUST.q, r: JOUST.r, t: JOUST.t },
  clash: CLASH, chase: CHASE,
};

/** The recipes of HARNESS_API.md section 2, for ctx. */
export const RECIPES = {
  lensAt, mark: markOf, yawOf, bearingTo, bandMarks,
  bandCam: (band, o) => bandCam(band, { GY, ...o }),
  smooth, clamp, lerp,
};
