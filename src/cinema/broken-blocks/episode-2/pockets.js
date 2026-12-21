// Episode 2's adapter for the pocket kit (src/cinema/cinePocket.js) and the realm host (src/cinema/cineRealmHost.js),
// 2026-12-15. What a clip calls to put a realm's ruler before his host into a cutaway, in the realm's own place:
//   const o = { places: raisePlaces(['jin', 'qin']) };                 // clip 10's makeSets world options: the realms' seats built
//   const RC = await realmCast('jin');                                   // its ruler and the two beside him, named for faceScript
//   ...the clip's director is made with RC.list in its cast...
//   const R = await realmCutaway({ stage, scene, act, realm: 'jin', cast: RC, cheer: { at } });   // R.host (realmHost), R.fit
//   pk.add('jin', { light: realmLight(sets, 'jin'), sun: K.LIGHT_I.sun, look: { time: 'day', sun: SUN } }).hold('jin', R.host);
// The realms' records (colours, banners, rulers, soldiers, seats) are places.js REALMS.
import { BLOCKS as B } from '../../../blocks.js';
import * as K from './clips/common.js';
import { makeFigure as makeFigure1 } from '../episode-1/clips/common.js';
import { flag } from '../../brokenSetsGemini4.js';
import { hostCrowd, realmHost } from '../../cineRealmHost.js';
import { fitLayout } from '../../cinePocket.js';
import { REALMS } from './places.js';
import { crownOn } from './clips/clip01/flash.js';

const PI = Math.PI;
/** The world options that build these realms' seats (episode 1's places, their land by episode 1's LAND_PLAN), with Goldport's Qi. */
export const raisePlaces = (realms, base = ['qi']) => [...new Set([...base, ...realms.map(r => REALMS[r]?.place).filter(p => p && p !== 'goldport' && p !== 'luvale' && p !== 'jura')])];

/** A figure from the records: [episode, id, k] (episode 1's by its makeFigure: k a numbered copy; episode 2's by its own). */
export async function figureOf([ep, id, k = null], name = null, { faces = true } = {}) {
  return ep === 1 ? makeFigure1(id, k, { faces, name }) : K.makeFigure(id, { name });
}
/**
 * A realm's people for its cutaway: the ruler and those beside him, named `${id}` (k: `${id}${k}`), and the host's
 * templates (copies: their faces painted, no face rig). Vira is crowned (episode 2's clip 1, crownOn) and her potion put
 * away; a ruler keeps what his cast page puts in his hand. -> { ruler, aides, templates, list (the clip's cast: ruler and aides) }
 */
export async function realmCast(realm, { templates = 2 } = {}) {
  const R = REALMS[realm]; if (!R?.ruler) throw new Error(`realmCast: the records give ${realm} no ruler`);
  const [ruler, ...aides] = await Promise.all([figureOf(R.ruler, R.ruler[1]), ...R.aides.map(a => figureOf(a, a[1] + (a[2] ?? '')))]);
  if (R.crowned) { if (ruler.props?.potion) ruler.props.potion.visible = false; crownOn(ruler); }
  const h = R.host, tpl = h.cast, n = Math.max(1, templates);
  const tpls = Array.from({ length: n }, (_, i) => (h.numbered || tpl[0] === 1 ? figureOf([tpl[0], tpl[1], tpl[0] === 1 ? 2 + i : null], `${realm}T${i}`, { faces: false }) : figureOf(tpl, `${realm}T${i}`)));
  return { realm, ruler, aides, templates: tpls, list: [ruler, ...aides] };
}

/** A realm's banner maker for realmHost: (at, yaw) -> the flag on its pole, its cloth turned to the ruler's front (the lens side). */
export function realmBanner(scene, realm, { h = 7, w = 3 } = {}) {
  const f = REALMS[realm]?.flag; if (!f) return null;
  if (typeof f === 'string') return (at, yaw) => K.poleFlag(scene, f, at, { yaw: yaw + PI, h, w });
  const band = g2 => g2.r(0, .42, 1, .16, f.band);     // (a realm episode 1 has no flag for: its colour with a band, as clip 6's Luvale banner, INVENTIONS I6-1)
  return (at, yaw) => { const g = flag(scene, at, f.colour, band, h, { w }); g.rotation.y = yaw + PI; return g; };
}

// ------------------------------------------------------------------ the ground a host may stand on
const PASS = new Set(['SHORT_GRASS', 'TALL_GRASS', 'FERN', 'POPPY', 'DANDELION', 'PINK_PETALS', 'DEAD_BUSH', 'SNOW_LAYER', 'TORCH', 'LILY_PAD'].map(k => B[k]).filter(Boolean));
const NOT_GROUND = new Set(['WATER', 'LAVA', 'OAK_LEAVES', 'SPRUCE_LEAVES', 'MANGROVE_LEAVES', 'ACACIA_LEAVES', 'BIRCH_LEAVES', 'JUNGLE_LEAVES', 'DARK_OAK_LEAVES', 'CHERRY_LEAVES', 'MANGROVE_ROOTS'].map(k => B[k]).filter(Boolean));
/** (x, z) -> may a man stand here: the block under y solid ground (not water, not leaves), nothing solid from y to y + 2.6 m. */
export function clearOf(stage, y, { head = 3 } = {}) {
  const w = stage.world;
  return (x, z) => {
    const gx = Math.floor(x), gz = Math.floor(z), g = w.getVoxel(gx, y - 1, gz);
    if (!g || NOT_GROUND.has(g) || PASS.has(g)) return false;
    for (let dy = 0; dy < head; dy++) { const id = w.getVoxel(gx, y + dy, gz); if (id && !PASS.has(id)) return false; }
    return true;
  };
}

/**
 * A realm's cutaway: its host made of copies of its soldiers, its banners, its ruler and the two beside him, at the realm's
 * seat (places.js REALMS) or the nearest clear ground round it (cinePocket fitLayout: a building, water or a tree in a
 * man's place moves the whole host). ctx: { stage, scene, act, realm, cast (realmCast's), n (the host's men: rows x cols),
 * layout (hostLayout's options), cheer, aidesAt, fps, mood, at: [x, z] and yaw (instead of the seat), y (the ground: 4) }.
 * -> { host (realmHost's), fit (fitLayout's: moved, blocked), crowd, mark }
 */
export async function realmCutaway({ stage, scene, act, realm, cast, layout = {}, cheer = {}, aidesAt = null, fps = 30, mood = {}, at = null, yaw = null, y = 4, seed = 11 }) {
  const R = REALMS[realm], seat = R.seat ?? {};
  const L = { rows: 4, cols: 12, ...layout }, n = L.rows * L.cols;
  const [x0, z0] = at ?? seat.at, [wx, , wz] = K.placeAt(R.place, [x0, 0, z0]);
  const fit = fitLayout({ x: wx, z: wz, yaw: yaw ?? seat.yaw ?? 0 }, clearOf(stage, y), { layout: { aides: cast.aides.length, ...L }, yaws: [0, PI / 2, -PI / 2, PI], rings: 12, step: 4 });
  console.info('pocket realm', realm, fit.mark ? `fits ${fit.moved.toFixed(1)} m from its seat, turned ${((fit.mark.yaw - (yaw ?? seat.yaw ?? 0)) * 180 / PI).toFixed(0)} deg; ${fit.blocked.length} cells blocked at the seat` : `NO clear ground within 48 m of its seat (${fit.blocked.length} cells blocked)`);
  const mark = fit.mark ? { ...fit.mark, y } : { x: wx, z: wz, yaw: yaw ?? seat.yaw ?? 0, y };
  const crowd = await hostCrowd(scene, cast.templates, n, { keep: R.host.keep, army: R.host.army ?? {} });
  const host = realmHost({ scene, ruler: cast.ruler, aides: cast.aides, crowd, act, mark, layout: L, seed, cheer, aidesAt, fps, mood, banner: realmBanner(scene, realm) });
  return { host, fit, crowd, mark };
}

/** The realm's light through the clip's own light function (it caches its last key: the pocket's key set on entry, the clip's again at the cut back). */
export const realmLight = (sets, realm, L = K.LIGHT_I) => (site, t) => sets.light(site, t, REALMS[realm].light, L);
/** The world box [x0, z0, x1, z1] of a place (episode 1's or 2's), for cinePocket gapBetween. */
export function placeBox(place, PLACES) { const P = PLACES[place]; const [ox, oz] = P.offset, [x0, z0, x1, z1] = P.box; return [x0 + ox, z0 + oz, x1 + ox, z1 + oz]; }
