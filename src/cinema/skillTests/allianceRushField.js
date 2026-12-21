// The field of the Alliance Rush (ANNOTATED_STORY-alliance-rush.md section 2.2), in the game's blocks: a grass plain at
// the ground's one height (GY) wherever the alliance stands and the hosts meet; Chu's terrace two blocks higher east of
// the BANK (x = 48), its edge a wall of earth the host leaps down; behind Chu's centre the bank is cut into a step a block
// high (the dragon's way down). Beyond what the film puts on the field (every man and horse of the battle padded 9 m,
// every lens and the dragon's walk padded 5 m: the hammer-and-anvil build's keepOut) the land rises: swells, low hills,
// oak and birch, boulders; grass tufts and flowers grow where nobody fights. The chunks are merged (mergeLand) and the
// stage's mountains made one mesh (mergeMountains), both that build's.
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';
import { GY, TERRACE, BANK } from './allianceRushPlan.js';
import { STEP } from './allianceRushDragon.js';
export { keepOut, mergeLand, mergeMountains, X0, X1 } from './hammerAnvilOpusField.js';
import { X0, X1 } from './hammerAnvilOpusField.js';

const GRASS = B.GRASS_BLOCK ?? B.GRASS, DIRT = B.DIRT, STONE = B.STONE, ROCK = B.COBBLESTONE, MOSS = B.MOSSY_COBBLESTONE ?? B.COBBLESTONE;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const noise = (x, z, s, k) => { const xi = Math.floor(x / s), zi = Math.floor(z / s), fx = x / s - xi, fz = z / s - zi, r = (a, b) => rand(a, b, k), u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
  return (r(xi, zi) * (1 - u) + r(xi + 1, zi) * u) * (1 - w) + (r(xi, zi + 1) * (1 - u) + r(xi + 1, zi + 1) * u) * w; };
/** The height a man stands at on the blocks at (x, z): the field, the step, the terrace (the relief is where nobody goes). */
export const standY = (x, z) => (x >= BANK ? GY + TERRACE : x >= STEP.x[0] && z >= STEP.z[0] && z <= STEP.z[1] ? GY + TERRACE / 2 : GY);

/** The blocks. clear(x, z): metres to the nearest thing the film puts on the field. Returns the trees it planted. */
export function buildField(stage, { clear }) {
  const { put, fill } = stage, trees = [];
  for (let x = X0; x <= X1; x++) for (let z = X0; z <= X1; z++) {
    const top = Math.round(standY(x + .5, z + .5));            // the first empty block over the ground here
    put(x, 0, z, STONE); for (let y = 1; y < top - 1; y++) put(x, y, z, DIRT); put(x, top - 1, z, GRASS); fill(x, top, z, x, top + 16, z, B.AIR);
    const d = clear(x, z);
    if (d < 2) { // where men go: a tuft of the game's short grass here and there, none on the line the hosts meet on
      if (d > .5 && rand(x, z, 31) < .05 && B.SHORT_GRASS) put(x, top, z, B.SHORT_GRASS);
      continue; }
    // relief rises from 2 m beyond what the film puts there over 18 m: a long rise behind the alliance (west), higher hills behind Chu (east), swells north and south
    const rise = sm(2, 20, d), west = sm(-66, -94, x) * 4, east = sm(74, 106, x) * 6, south = sm(78, 108, z) * 4, north = sm(-52, -92, z) * 5;
    const h = Math.round(rise * (.6 + 2.6 * noise(x, z, 19, 3) + west + east + south + north + 1.6 * noise(x, z, 7, 5) * rise));
    for (let y = top - 1; y < top + h - 1; y++) put(x, y, z, DIRT); if (h > 0) put(x, top + h - 1, z, GRASS);
    const g = top + h;
    if (d > 4 && rand(x, z, 11) < .004) { const r = 1 + Math.floor(rand(x, z, 12) * 2); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + 1) { put(x + dx, g - 1, z + dz, rand(dx, dz, 13) < .5 ? ROCK : MOSS); if (Math.abs(dx) + Math.abs(dz) < r) put(x + dx, g, z + dz, rand(dx, dz, 14) < .5 ? ROCK : MOSS); } continue; }
    if (d > 7 && noise(x, z, 15, 21) > .56 && rand(x, z, 22) < .035) { trees.push([x, z, g, 5 + Math.floor(rand(x, z, 23) * 3), rand(x, z, 24) < .3]); continue; }
    const r = rand(x, z, 32);
    if (r < .16 && B.SHORT_GRASS) put(x, g, z, B.SHORT_GRASS); else if (r < .19 && B.FERN) put(x, g, z, B.FERN); else if (r < .2 && B.POPPY) put(x, g, z, B.POPPY); else if (r < .212 && B.DANDELION) put(x, g, z, B.DANDELION);
  }
  for (const [x, z, y0, hgt, birch] of trees) {
    const LOG = birch ? (B.BIRCH_LOG ?? B.OAK_LOG) : B.OAK_LOG, LEAF = birch ? (B.BIRCH_LEAVES ?? B.OAK_LEAVES) : B.OAK_LEAVES;
    for (let y = y0; y < y0 + hgt; y++) put(x, y, z, LOG);
    for (let y = y0 + hgt - 2; y <= y0 + hgt + 1; y++) { const r = y >= y0 + hgt ? 1 : 2; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (!dx && !dz && y < y0 + hgt) continue; if (Math.abs(dx) === r && Math.abs(dz) === r && (r === 1 || rand(x + dx, z + dz, y) < .5)) continue; put(x + dx, y, z + dz, LEAF); } }
  }
  return trees;
}
