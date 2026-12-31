// The battlefields' plants (2026-12-27; the user, of Longspoon: "Gemini's design has a lot of grass/plants placed in the battle field which made it look more natural
// and reasonable, while you tend to design fields with no plants at all"). Longspoon: dry grass in clumps, reeds by the pools, bushes, soft patches of turf and moss in the mud and on the
// plain, turf on the mounds. Luvale's plain (its highway, Dryford): grass, ferns, bushes and flowers. plantFields(stage) runs LAST, after a clip has shaped its ground (clips mow the wheat to
// bare grass: clips/common.js buildWorld), and only puts a plant in an empty cell. A plant is not ground: ask isPlant(id) before standing anybody on a block.
import { BLOCKS as B } from '../../../blocks.js';
import { isPlant } from '../../biomes.js';
import { rand } from '../../claudeStage.js';
import { KEEP } from './fieldsKeep.js';

export { isPlant };
const NAMES = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));

const Y = 3, G = 4;
const keepOf = s => { const out = new Set(); for (const row of s.split(';')) { const [z, xs] = row.split(':'); for (const r of xs.split(' ')) { const [a, b = a] = r.split('~').map(Number); for (let x = a; x <= b; x++) out.add(`${x},${z}`); } } return out; };
const smooth = (x, z, cell, seed) => { const gx = x / cell, gz = z / cell, ix = Math.floor(gx), iz = Math.floor(gz), s = t => t * t * (3 - 2 * t), u = s(gx - ix), v = s(gz - iz), c = (i, k) => rand(ix + i, iz + k, seed);
  return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v; };
const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];

function longspoon(get, put, keep) {
  // posts of dark logs in the stake lines (clips/clip12/battle.js STAKES), as Gemini's palisade has (only where no man of clips 12-16 stands)
  for (const [x, s] of [[-6, 27]]) for (const y of [G, G + 1]) if (get(x, y, s) === B.AIR) put(x, y, s, B.DARK_OAK_LOG);
  // rubble at the north hill's foot (the hidden horse rides down the south one)
  const rock = []; for (let x = -128; x <= 80; x++) for (let z = -48; z <= 47; z++) if (z < -22 && x !== -23 && !keep.has(`${x},${z}`) && get(x, G, z) === B.AIR && get(x, Y, z) !== B.WATER && [1, -1].some(d => /TERRACOTTA|STONE|ANDESITE/.test(NAMES[get(x, G, z + d)] ?? '')) && rand(x, z, 209) < .3) rock.push([x, z]);
  for (const [x, z] of rock) put(x, G, z, pick([B.COBBLESTONE, B.COBBLESTONE, B.MOSSY_COBBLESTONE, B.STONE, B.ANDESITE], rand(x, z, 210)));
  const DRY = [B.BUSH, B.DEAD_BUSH, B.SHORT_DRY_GRASS, B.SHORT_DRY_GRASS, B.SHORT_DRY_GRASS, B.TALL_DRY_GRASS, B.TALL_DRY_GRASS, B.SHORT_DRY_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS]; // (k is near its middle more often: few bushes)
  for (let x = -128; x <= 175; x++) for (let z = -96; z <= 95; z++) {
    let y = Y; while (y < 24 && get(x, y + 1, z) !== B.AIR && !isPlant(get(x, y + 1, z))) y++;
    const was = get(x, y, z), n = smooth(x, z, 7, 201) * .7 + smooth(x, z, 3, 202) * .3, q = rand(x, z, 203); let id = was;
    // the ground: turf, coarse earth and moss in soft patches (flush: nobody's footing changes)
    if (y === Y && was === B.MUD) { const lane = Math.abs(z) < 21 && x > -20 ? .03 : 0; id = n > .59 + lane ? (q < .72 ? B.GRASS : q < .8 ? B.MOSSY_COBBLESTONE : B.COARSE_DIRT) : n > .5 + lane ? (q < .6 ? B.COARSE_DIRT : B.PACKED_MUD) : was; }
    else if (y === Y && [B.COARSE_DIRT, B.RED_SAND, B.PACKED_MUD].includes(was)) { if (n > .6) id = q < .85 ? B.GRASS : B.COARSE_DIRT; else if (n < .24 && q < .16) id = B.GRAVEL; }
    else if (y === G && x >= -24 && x <= -22 && [B.COARSE_DIRT, B.PACKED_MUD, B.MUD_BRICKS].includes(was)) id = q < .8 ? B.GRASS : was;                      // the mounds' tops
    else if (y > G && q < .3 && n > .5 && !/LOG|SLAB|FENCE|WOOL|CARPET|PLANKS/.test(NAMES[was] ?? '')) id = B.COARSE_DIRT;
    if (id !== was) put(x, y, z, id);
    if (get(x, y + 1, z) !== B.AIR || keep.has(`${x},${z}`) || id === B.WATER || /LOG|SLAB|FENCE|WOOL|CARPET|PLANKS|STAIRS|DRIPSTONE|WOOD/.test(NAMES[id] ?? '')) continue;
    const r = rand(x, z, 204), t = smooth(x, z, 5, 205) * .6 + smooth(x, z, 2.4, 207) * .4, wet = y === Y && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => get(x + a, Y, z + b) === B.WATER);
    const c = Math.min(1, Math.max(0, (t - .42) / .2)); // (clumps: thick in their middle, next to nothing between them)
    const p = wet ? .45 : id === B.GRASS ? .1 + .62 * c : id === B.MUD ? .004 + .16 * c * c : y > G ? .02 + .28 * c : .015 + .5 * c;
    if (r >= p) continue;
    const k = rand(x, z, 206) * .5 + smooth(x, z, 4, 208) * .5; put(x, y + 1, z, wet ? pick([B.TALL_DRY_GRASS, B.TALL_DRY_GRASS, B.SHORT_GRASS], k) : pick(DRY, k));
  }
}
function luvale(get, put, keep) {
  const GREEN = [B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.FERN, B.SHORT_GRASS, B.BUSH, B.SHORT_GRASS, B.OXEYE_DAISY, B.DANDELION, B.AZURE_BLUET, B.SHORT_GRASS, B.CORNFLOWER];
  for (let x = -96; x <= 191; x++) for (let z = -48; z <= 63; z++) {
    if ((x >= -88 && x <= -13 && Math.abs(z) <= 40) || get(x, Y, z) !== B.GRASS || get(x, G, z) !== B.AIR || keep.has(`${x},${z}`)) continue;
    const t = smooth(x, z, 6, 211) * .7 + smooth(x, z, 3, 212) * .3; if (rand(x, z, 213) < (t > .55 ? .34 : t > .42 ? .14 : .05)) { const id = pick(GREEN, rand(x, z, 214)); let near = false; for (let a = -3; a <= 3 && !near; a++) for (let b = -3; b <= 3; b++) if (keep.has(`${x + a},${z + b}`)) near = true;
      put(x, G, z, id === B.BUSH && near ? B.SHORT_GRASS : id); }   // (no bush within 3 m of a lens: it filled clip 19's first picture)
  }
}
/** Jura's gorge: dry tufts at the feet of its walls, on their ledges and along the road's edges; no ground changes, and none where anybody stands or a lens looks. */
function jura(get, put, keep) {
  const DRY = [B.DEAD_BUSH, B.SHORT_DRY_GRASS, B.SHORT_DRY_GRASS, B.TALL_DRY_GRASS, B.SHORT_DRY_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.BUSH];
  for (let x = -96; x <= 95; x++) for (let z = -48; z <= 47; z++) {
    if (keep.has(`${x},${z}`)) continue;
    let y = Y; while (y < 40 && get(x, y + 1, z) !== B.AIR && !isPlant(get(x, y + 1, z))) y++;
    const id = get(x, y, z); if (get(x, y + 1, z) !== B.AIR || !/TERRACOTTA|DIRT|SAND$|GRASS|MUD|GRAVEL/.test(NAMES[id] ?? '')) continue;
    const c = Math.min(1, Math.max(0, (smooth(x, z, 5, 221) * .6 + smooth(x, z, 2.4, 222) * .4 - .4) / .2)), top = id === B.GRASS;
    if (rand(x, z, 223) < (top ? .08 + .5 * c : .03 + .3 * c)) put(x, y + 1, z, pick(DRY, rand(x, z, 224) * .5 + smooth(x, z, 4, 225) * .5));
  }
}
const FIELDS = { longspoon, luvale, jura };
/** The badlands' olive grass, as the game tints it there (mesher.js plantTint: a factor on the plains' green). */
const OLIVE = [1.62, .86, 1.05], STRAW = [.95, .8, .95], GREENS = new Set([B.GRASS, B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.BUSH]), STRAWS = new Set([B.SHORT_DRY_GRASS, B.TALL_DRY_GRASS]);

/** Plant the battlefields this stage has raised with this episode's designs (stage.fields: sets.js). */
export function plantFields(stage) {
  const dry = ['longspoon', 'jura'].map(n => stage.fields?.[n]).filter(Boolean);
  if (dry.length) stage.world.plantTint = (x, z, id) => (!dry.some(([a, b]) => Math.abs(x - a) < 260 && Math.abs(z - b) < 200) ? null : GREENS.has(id) ? OLIVE : STRAWS.has(id) ? STRAW : null);
  for (const [name, [ox, oz]] of Object.entries(stage.fields ?? {})) FIELDS[name]?.((x, y, z) => stage.world.getVoxel(x + ox, y, z + oz), (x, y, z, id) => stage.put(x + ox, y, z + oz, id), keepOf(KEEP[name]));
}
