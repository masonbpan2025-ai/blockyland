// Sets for The Age of Broken Blocks · Episode 3 · Cracks in the Gold
// Reuses Episode 1 & 2 Overworld (Goldport Palace & Piers, Copper Keep Jin) cleanly and builds Episode 3's
// open theatres on flat meadows with ZERO collisions:
//   - Luvale Timber-Walled Town & War Court (x = -26..-8, z = 88..100)
//   - Longspoon Plain Battlefield (x = -22..18, z = 96..120)
//   - Redwater River Ford (x = 42..74, z = 88..118: north Song shore + shallow wading channel + south Chu shore)
import { BLOCKS as B } from '../blocks.js';
import { rand } from './claudeStage.js';
import { buildEp2Sets, EP2_SITES, SITES, G0, fire, beam, flag, EMBLEMS, brazier, chest, ship, boat, throne, humbleThrone } from './brokenSetsEp2.js';

export { EP2_SITES, SITES, G0, fire, beam, flag, EMBLEMS, brazier, chest, ship, boat, throne, humbleThrone };

export const EP3_SITES = {
  luvale:    { x: -17, z: 92 },
  longspoon: { luX: -12, midX: 0, qiX: 12, z: 108 },
  redwater:  { songX: 49, fordX: 57, chuX: 65, z: 102 },
  goldport:  { throneX: 83.6, throneZ: 31, mainX: 89.2, mainZ: 31 },
  jin:       { x: SITES.jin.keep[0] + .5, z: -69.5 },
};

export function buildEp3Sets(stage) {
  const { put, fill } = stage;
  const base = buildEp2Sets(stage);
  const { groundAt } = base;
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(
    Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1),
    Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id,
  );

  // ---------------------------------------------------------------- I. LUVALE TOWN & LONGSPOON BATTLEFIELD (x = -26..20, z = 86..122)
  for (let x = -26; x <= 20; x++) for (let z = 86; z <= 122; z++) {
    put(x, G0 - 2, z, B.DIRT);
    const road = z >= 103 && z <= 113;
    put(x, G0 - 1, z, road ? (rand(x, z, 31) < .35 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS_BLOCK) : B.GRASS_BLOCK);
    box(x, G0, z, x, G0 + 14, z, B.AIR);
  }
  // Luvale Timber Gate & Stone War-Court (x = -25..-13, z = 87..97)
  box(-24, G0 - 1, 88, -14, G0 - 1, 96, B.COBBLESTONE);
  for (let x = -25; x <= -13; x++) {
    if (x < -19 || x > -15) box(x, G0, 88, x, G0 + 4, 88, x % 3 === 0 ? B.OAK_LOG : B.OAK_PLANKS);
  }
  for (const [tx, tz] of [[-24, 88], [-14, 88], [-24, 96]]) {
    box(tx, G0, tz, tx, G0 + 5, tz, B.STONE_BRICKS);
    put(tx, G0 + 6, tz, B.LANTERN);
  }
  // Low oak altar beside court (-21, G0, 91) for Duke Lucian's sacrifice talk
  box(-22, G0, 90, -21, G0, 91, B.CHISELED_SANDSTONE ?? B.SANDSTONE);
  put(-21, G0 + 1, 90, B.LANTERN);

  // ---------------------------------------------------------------- II. REDWATER RIVER FORD (x = 40..76, z = 86..120)
  for (let x = 40; x <= 76; x++) for (let z = 86; z <= 120; z++) {
    put(x, G0 - 2, z, B.MUD ?? B.DIRT);
    box(x, G0, z, x, G0 + 12, z, B.AIR);
    if (x >= 55 && x <= 59) {
      // Shallow Redwater Ford channel (water at G0-1, river bottom at G0-2)
      put(x, G0 - 1, z, B.WATER);
    } else if (x >= 60) {
      // South/east Chu swamp shore (mossy stone, turf, muddy reed clumps well outside action corridor z=98..106)
      put(x, G0 - 1, z, rand(x, z, 41) < .35 ? B.MOSSY_COBBLESTONE ?? B.COBBLESTONE : B.GRASS_BLOCK);
    } else {
      // West Song shore (sunlit grass & smooth white sandbar)
      put(x, G0 - 1, z, x >= 52 ? B.SAND : B.GRASS_BLOCK);
    }
  }
  // Decorative river cypress/reeds outside combat lane (z = 88..93, z = 113..117)
  for (const [rx, rz] of [[53, 90], [63, 91], [54, 114], [64, 115]]) {
    box(rx, G0, rz, rx, G0 + 3, rz, B.MANGROVE_LOG ?? B.OAK_LOG);
    box(rx - 1, G0 + 3, rz - 1, rx + 1, G0 + 4, rz + 1, B.MANGROVE_LEAVES ?? B.OAK_LEAVES);
  }

  return { groundAt };
}
