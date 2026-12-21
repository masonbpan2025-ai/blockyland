// Sets for The Age of Broken Blocks · Episode 2 · The First Hegemon
// Reuses the entire Overworld from brokenSetsGemini4.js and builds Episode 2's dedicated theatres:
//   - East-Hollow Open Imperial Portico
//   - Canyon Race Road & Sniper Ledge (x = -40..40, z = -44..-20)
//   - Goldport Coastal Throne Hall, Wide Dry-Causeway Salt Pans & Iron Forges (x = 78..95, z = -4..60)
//   - Yan Snow Siege Field, Raider Barricades & Frontier Border Pillar (x = 74..116, z = -60..-46)
//   - Westmarch Breached Oak Palisade & Rebuildable Stone Capital (x = -50..-24, z = -14..16)
//   - Reedford Swamp River Crossing & Vira's War-Barge (x = -64..-36, z = 28..52)
//   - Suncrown Bluff Warm Sandstone & Quartz Lakeside Terrace (x = 82..108, z = 90..114)
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { rand } from './claudeStage.js';
import { part } from './ironFigure.js';
import {
  buildSets as buildBaseSets, SITES, G0, landHeight,
  fire, beam, flag, EMBLEMS, ship, boat, throne, humbleThrone, wagon, chest, brazier,
} from './brokenSetsGemini4.js';

export {
  SITES, G0, landHeight, fire, beam, flag, EMBLEMS, ship, boat, throne, humbleThrone, wagon, chest, brazier,
};

export const EP2_SITES = {
  east:      { x: SITES.eastPalace[0] + .5, z: SITES.eastPalace[1] + .5 },
  port:      { quayX: 99, piazzaX: 88, throneX: 83.6, throneZ: 31, saltZ: 4.5 },
  canyon:    { roadY: G0, northZ: -36, southZ: -28, ledgeX: -4, ledgeZ: -39, teaX: 16, teaZ: -36 },
  yan:       { passX: 90, passZ: -54, keepX: SITES.yan.keep[0] + .5, gateZ: -60, pillarX: 77, pillarZ: -53 },
  westmarch: { x: -37, z: 2, breachX: -44, gateZ: 2 },
  reedford:  { westX: -66, bargeX: -56, eastX: -50, z: 40 },
  bluff:     { x: 94, z: 102, y: G0 + 2 },
};

export function buildEp2Sets(stage) {
  const { put, fill } = stage;
  const base = buildBaseSets(stage);
  const { groundAt } = base;
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(
    Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1),
    Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id,
  );

  // ---------------------------------------------------------------- I. OPEN PORTICO FOR EAST-HOLLOW KEEP
  const [epx, epz] = SITES.eastPalace;
  box(epx - 3, G0, epz, epx + 3, G0 + 3, epz, B.AIR);
  put(epx - 3, G0 + 3, epz, B.OAK_PLANKS);
  put(epx + 3, G0 + 3, epz, B.OAK_PLANKS);
  // the north postern of the citadel wall (z -14..-12) where the keep's road meets it: the messenger rides out through
  // it (the user: "there should be a door here otherwise the guy is heading toward wall")
  box(epx - 1, G0, -14, epx + 2, G0 + 4, -12, B.AIR);
  box(epx - 2, G0 + 5, -15, epx + 3, G0 + 5, -15, B.CHISELED_STONE_BRICKS);
  for (const x of [epx - 2, epx + 3]) box(x, G0, -15, x, G0 + 4, -15, B.STONE_BRICKS);
  for (const x of [epx - 2, epx + 3]) put(x, G0 + 3, -16, B.WALL_TORCH ?? B.TORCH);
  for (let x = epx - 1; x <= epx + 2; x++) for (let z = -16; z <= -10; z++) put(x, G0 - 1, z, B.COBBLESTONE);

  // ---------------------------------------------------------------- the Yan battlefield, levelled for the armies
  // (cineArmy ranks stand on the ground height; a one-block bump would pop a soldier a block up)
  box(56, G0, -54, 116, G0 + 5, -44, B.AIR); // north of the east keep's fence (z -42)
  // and the land east of it flat too, where the raiders' stockade stands and the chariots charge through (the user: "the
  // wagon can't go on to the hill. This entire hill was unnecessary... They should just battle on a flat ground"):
  // episode 1's hill at x 126, z -60 (landHeight) is cut away here; episode 1's world keeps it
  box(112, G0, -90, 160, G0 + 40, -36, B.AIR);
  box(100, G0, -44, 112, G0 + 40, -36, B.AIR); // the strip south of the field, where the cameras stand

  // ---------------------------------------------------------------- Yan: a walled city round the Frost-Iron keep
  // (the user: "Yan city is way too small ... make the city much bigger, like a real city with large walls surrounding
  // it"; on the pattern of episode 1's citadel): a curtain wall of deepslate 2 blocks thick, its walk at G0 + 8 (the
  // keep's rampart, where Aaron and the ballista stand), crenellated, towers at the corners and along the front, snowy
  // houses on cobbled streets inside. The keep (x 87..105, z -79..-61) stays as it was, its gate the city's gate.
  {
    const C = { x0: 58, z0: -118, x1: 134, z1: -61 }, K = { x0: 87, z0: -79, x1: 105, z1: -61 };
    const inKeep = (x, z, m = 0) => x >= K.x0 - m && x <= K.x1 + m && z >= K.z0 - m && z <= K.z1 + m;
    for (let x = C.x0; x <= C.x1; x++) for (let z = C.z0; z <= C.z1; z++) {
      if (inKeep(x, z)) continue;
      box(x, G0, z, x, G0 + 34, z, B.AIR); put(x, G0 - 2, z, B.DIRT ?? B.STONE); put(x, G0 - 1, z, B.SNOW);
    }
    // streets: one east-west behind the keep, three north-south, cobbled
    const street = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (!inKeep(x, z)) put(x, G0 - 1, z, rand(x, z, 91) < .2 ? B.GRAVEL : B.COBBLESTONE); };
    street(C.x0 + 3, -86, C.x1 - 3, -84); street(C.x0 + 3, -106, C.x1 - 3, -104); for (const x of [74, 96, 118]) street(x - 1, C.z0 + 3, x + 1, C.z1 - 3);
    const wallRun = (x0, z0, x1, z1) => {
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        if (inKeep(x, z)) continue;
        box(x, G0, z, x, G0 + 6, z, B.DEEPSLATE_BRICKS);
        for (const y of [G0 + 2, G0 + 5]) put(x, y, z, B.DEEPSLATE_TILES);
        if (rand(x, z, 92) < .12) put(x, G0 + 1 + Math.floor(rand(z, x, 93) * 5), z, B.CRACKED_DEEPSLATE_BRICKS);
        put(x, G0 + 7, z, B.PACKED_ICE);
      }
    };
    wallRun(C.x0, C.z1 - 1, C.x1, C.z1); wallRun(C.x0, C.z0, C.x1, C.z0 + 1); wallRun(C.x0, C.z0, C.x0 + 1, C.z1); wallRun(C.x1 - 1, C.z0, C.x1, C.z1);
    // battlements on the outer edge
    for (let x = C.x0; x <= C.x1; x += 2) { if (!inKeep(x, C.z1)) put(x, G0 + 8, C.z1, B.PACKED_ICE); put(x, G0 + 8, C.z0, B.PACKED_ICE); }
    for (let z = C.z0; z <= C.z1; z += 2) { put(C.x0, G0 + 8, z, B.PACKED_ICE); put(C.x1, G0 + 8, z, B.PACKED_ICE); }
    // towers, taller than the wall, with a lantern and a banner slit
    const tower = (cx, cz) => {
      box(cx - 2, G0, cz - 2, cx + 2, G0 + 11, cz + 2, B.DEEPSLATE_BRICKS); box(cx - 2, G0 + 12, cz - 2, cx + 2, G0 + 12, cz + 2, B.PACKED_ICE);
      for (let x = cx - 2; x <= cx + 2; x += 2) { put(x, G0 + 13, cz - 2, B.PACKED_ICE); put(x, G0 + 13, cz + 2, B.PACKED_ICE); }
      for (let z = cz - 2; z <= cz + 2; z += 2) { put(cx - 2, G0 + 13, z, B.PACKED_ICE); put(cx + 2, G0 + 13, z, B.PACKED_ICE); }
      for (const y of [G0 + 4, G0 + 8]) { put(cx, y, cz + 2, B.IRON_BARS); put(cx, y, cz - 2, B.IRON_BARS); }
      put(cx, G0 + 13, cz, B.LANTERN);
    };
    for (const x of [C.x0 + 1, 72, 84, 108, 120, C.x1 - 1]) tower(x, C.z1 - 1);
    for (const x of [C.x0 + 1, 84, 108, C.x1 - 1]) tower(x, C.z0 + 1);
    for (const z of [-80, -100]) { tower(C.x0 + 1, z); tower(C.x1 - 1, z); }
    // the gate, 5 m wide and 5 m high, wide enough for the garrison to pour out (battle-design.md: the sally); a causeway
    // over the frozen moat in front of the wall (the Liulihe city had a moat 7-8 m wide a few metres out from its wall)
    box(94, G0, -62, 98, G0 + 4, -61, B.AIR);
    for (let x = 58; x <= 134; x++) for (let z = -59; z <= -57; z++) put(x, G0 - 1, z, x >= 93 && x <= 99 ? B.COBBLESTONE : B.PACKED_ICE);
    for (let x = 93; x <= 99; x++) put(x, G0 - 1, -60, B.COBBLESTONE);
    // the pine grove east of the field (x 118..132, z -60..-50), where the Rong hide their ambush
    const pine = (x, z, h) => {
      box(x, G0, z, x, G0 + h, z, B.SPRUCE_LOG);
      for (let k = 2; k <= h + 1; k++) { const r = Math.max(0, Math.round((h + 1 - k) / 2.3)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz || k > h) && Math.abs(dx) + Math.abs(dz) <= r + (k % 2)) { put(x + dx, G0 + k, z + dz, B.SPRUCE_LEAVES ?? B.OAK_LEAVES); if (rand(x + dx, z + dz, k + 40) < .35) put(x + dx, G0 + k + 1, z + dz, B.SNOW_LAYER ?? B.SNOW); } }
      put(x, G0 + h + 1, z, B.SPRUCE_LEAVES ?? B.OAK_LEAVES);
    };
    for (const [x, z] of [[121, -55.5], [122, -53], [124, -59], [126, -55], [128, -51], [129, -58], [131, -54], [121, -50], [125, -50.5], [132, -59], [118, -54], [130, -50]]) pine(Math.round(x), Math.round(z), 6 + Math.floor(rand(x, z, 98) * 3));
    // houses: timber and plaster under steep dark roofs with snow on them, chimneys, a lantern at the door
    const house = (x0, z0, w, d, h, seed) => {
      const x1 = x0 + w - 1, z1 = z0 + d - 1;
      box(x0, G0, z0, x1, G0, z1, B.COBBLESTONE);
      box(x0, G0 + 1, z0, x1, G0 + h, z1, B.SPRUCE_PLANKS);
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(x, G0, z, x, G0 + h, z, B.STRIPPED_SPRUCE_LOG ?? B.SPRUCE_LOG);
      box(x0 + 1, G0 + 1, z0 + 1, x1 - 1, G0 + h, z1 - 1, B.AIR);
      for (let k = 0; ; k++) { const a = z0 - 1 + k, b = z1 + 1 - k; if (a > b) break; box(x0 - 1, G0 + h + 1 + k, a, x1 + 1, G0 + h + 1 + k, b, B.DARK_OAK_PLANKS); if (a === b || a + 1 === b) { box(x0 - 1, G0 + h + 2 + k, a, x1 + 1, G0 + h + 2 + k, b, B.SNOW_LAYER ?? B.SNOW); break; } }
      const mx = x0 + Math.floor(w / 2); box(mx, G0 + 1, z1, mx, G0 + 2, z1, B.AIR); put(mx + 1, G0 + 3, z1 + 1, B.LANTERN);
      put(x0 + 1, G0 + 2, z1, B.GLASS_PANE ?? B.AIR); put(x1 - 1, G0 + 2, z1, B.GLASS_PANE ?? B.AIR);
      if (rand(seed, 94) < .6) box(x1 - 1, G0 + h + 1, z0 + 1, x1 - 1, G0 + h + 5, z0 + 1, B.COBBLESTONE);
    };
    let hs = 0;
    for (let x = C.x0 + 4; x <= C.x1 - 10; x += 11) for (let z = C.z0 + 4; z <= C.z1 - 9; z += 10) {
      const w = 6 + Math.floor(rand(x, z, 95) * 3), d = 5 + Math.floor(rand(z, x, 96) * 2), h = 3 + Math.floor(rand(x, z, 97) * 3);
      if (inKeep(x, z, 3) || inKeep(x + w, z + d, 3) || inKeep(x, z + d, 3) || inKeep(x + w, z, 3)) continue;
      if ([74, 96, 118].some(sx => x <= sx + 2 && x + w >= sx - 2) || [-85, -105].some(sz => z <= sz + 2 && z + d >= sz - 2)) continue;
      house(x, z, w, d, h, hs++);
    }
  }
  for (let x = 112; x <= 160; x++) for (let z = -90; z <= -36; z++) put(x, G0 - 1, z, z <= -45 ? B.SNOW : B.GRASS_BLOCK);

  // ---------------------------------------------------------------- the race plain west of the canyon, evened out
  // The shared world surfaces this land with a random mix of red sand, orange terracotta and terracotta, a high-contrast
  // checker that strobed under the galloping riders (the user saw "clear flickering" in every riding shot): the riding
  // ground from the plain to the canyon mouth becomes one even red sand (episode 1's world is unchanged).
  // and level the one-block rise at x -55..-41 the riders cross into the canyon: hiGround lifted a galloping horse a
  // whole block in one frame there (user: "the horse suddenly moved higher"; film/scripts/check-film-heights.mjs)
  box(-56, G0, -39, -41, G0 + 1, -22, B.AIR);
  for (let x = -112; x <= -41; x++) for (let z = -39; z <= -18; z++) {
    const id = stage.world.getVoxel(x, G0 - 1, z);
    if (id === B.ORANGE_TERRACOTTA || id === B.TERRACOTTA) put(x, G0 - 1, z, B.RED_SAND);
  }

  // ---------------------------------------------------------------- II. RED-CLAY CANYON RACE ROAD (z = -44..-20)
  for (let x = -40; x <= 40; x++) {
    for (let z = -44; z <= -20; z++) {
      if (z >= -38 && z <= -23) {
        const track = Math.abs(z + 36) <= 1 || Math.abs(z + 28) <= 1;
        put(x, G0 - 1, z, track ? B.RED_SAND : B.TERRACOTTA); // one even surface: a random sand/sandstone checker strobed under galloping riders (user saw flicker)
        box(x, G0, z, x, G0 + 14, z, B.AIR);
      } else {
        const edge = z < -38 ? (-38 - z) : (z - -23);
        const h = Math.min(11, edge * 2 + Math.floor(Math.sin(x * .22) * 1.8 + 1.5));
        for (let y = 0; y < h; y++) {
          put(x, G0 + y, z, y % 3 === 0 ? B.ORANGE_TERRACOTTA : y % 3 === 1 ? B.RED_TERRACOTTA : B.TERRACOTTA);
        }
      }
    }
  }
  // Galen's sniper ledge (story Ch. III): a red sandstone shelf 3 blocks above the north spur (top G0 + 3), cut back
  // into the cliff so he can stand at z -39.5, screened from the road by an L of stacked slabs and dry scrub along its
  // south and west edges; the notch at the south-west corner (x -7, z -39..-38) is the line his arrow takes
  box(-7, G0, -40, -1, G0 + 2, -38, B.RED_SANDSTONE);
  box(-7, G0 + 3, -40, -1, G0 + 7, -39, B.AIR);
  box(-6, G0 + 3, -38, -1, G0 + 3, -38, B.RED_SANDSTONE); // (smooth red sandstone has no texture here: it renders purple)
  box(-7, G0 + 3, -40, -7, G0 + 3, -40, B.RED_SANDSTONE);
  for (const x of [-5, -4, -2]) put(x, G0 + 4, -38, B.RED_SANDSTONE); // stacked a block higher east of the notch
  put(-3, G0 + 4, -38, B.DEAD_BUSH); // (the bush at x -6 crossed Galen's face as he drew: critic R3-08) put(-7, G0 + 4, -40, B.DEAD_BUSH);
  put(-1, G0 + 4, -38, B.ACACIA_LEAVES);
  box(13, G0, -40, 19, G0 + 1, -38, B.SANDSTONE);
  put(14, G0 + 2, -39, B.OAK_FENCE); put(18, G0 + 2, -39, B.OAK_FENCE);
  box(14, G0 + 4, -40, 18, G0 + 4, -38, B.PURPLE_WOOL);

  // the ground under the coalition's drums at Reedford kept bare (tall grass and a poppy stood up inside the drum's
  // legs: critic R3-23)
  box(-30, G0, 26, -25, G0 + 1, 31, B.AIR);

  // ---------------------------------------------------------------- III. GOLDPORT THRONE HALL, DRY-CAUSEWAY SALT PANS & FORGES
  box(80, G0 - 1, 23, 94, G0 - 1, 39, B.SMOOTH_SANDSTONE);
  box(82, G0, 26, 93, G0, 36, B.CHISELED_SANDSTONE ?? B.SANDSTONE);
  box(82, G0, 27, 86, G0 + 1, 35, B.SMOOTH_SANDSTONE);
  box(83, G0 + 1, 29, 85, G0 + 1, 33, B.GOLD_BLOCK);
  for (const px of [81, 87, 93]) for (const pz of [24, 38]) {
    box(px, G0, pz, px, G0 + 6, pz, B.LAPIS_BLOCK);
    put(px, G0 + 7, pz, B.GOLD_BLOCK);
  }
  box(80, G0 + 7, 23, 94, G0 + 7, 39, B.SMOOTH_SANDSTONE);
  box(81, G0 + 8, 24, 93, G0 + 8, 38, B.BLUE_WOOL);
  box(83, G0 + 9, 26, 91, G0 + 9, 36, B.LAPIS_BLOCK);
  // a half step up into the hall along its open east side (the floor stands a block above the quay)
  for (let z = 26; z <= 36; z++) put(94, G0, z, B.SMOOTH_SANDSTONE_SLAB ?? B.SANDSTONE_SLAB);
  box(86, G0 + 10, 29, 88, G0 + 10, 33, B.GOLD_BLOCK);

  // Coastal Salt Evaporation Pans with wide DRY stone causeway across z = 2..7
  box(79, G0 - 1, -4, 95, G0 - 1, 17, B.SMOOTH_SANDSTONE);
  for (const pz of [-2, 8]) {
    box(82, G0 - 1, pz, 92, G0 - 1, pz + 3, B.SANDSTONE);
    box(83, G0 - 1, pz + 1, 91, G0 - 1, pz + 2, B.WATER);
    box(93, G0, pz, 94, G0 + 1, pz + 1, B.CALCITE ?? B.SANDSTONE);
    put(93, G0 + 2, pz, B.CALCITE ?? B.SANDSTONE);
    put(81, G0, pz + 1, B.BARREL);
  }
  // Explicit raised cobblestone/sandstone center walk between the pans (z = 3..6)
  box(80, G0 - 1, 3, 94, G0 - 1, 6, B.SMOOTH_SANDSTONE);
  box(80, G0, 3, 94, G0 + 6, 6, B.AIR);

  // Iron Blast Forges & Anvils (z = 12..15)
  for (const fx of [83, 89]) {
    box(fx - 1, G0, 12, fx + 1, G0 + 2, 14, B.POLISHED_BLACKSTONE_BRICKS);
    put(fx, G0 + 3, 13, B.BRICKS); put(fx, G0 + 4, 13, B.BRICKS);
    put(fx, G0 + 1, 14, B.MAGMA_BLOCK);
    put(fx + 2, G0, 14, B.ANVIL ?? B.IRON_BLOCK);
    box(fx - 2, G0, 11, fx - 2, G0 + 1, 11, B.IRON_BLOCK);
  }

  // Parade Square & Wheat Plots (x = 80..94, z = 44..58)
  box(80, G0 - 1, 44, 94, G0 - 1, 58, B.COBBLESTONE);
  for (let x = 79; x <= 84; x++) for (let z = 51; z <= 57; z++) {
    put(x, G0 - 1, z, B.FARMLAND ?? B.DIRT);
    put(x, G0, z, B.WHEAT);
  }
  put(86, G0, 56, B.HAY_BLOCK); put(87, G0, 56, B.HAY_BLOCK);

  // Aaron's quarters, for the dawn alarm (the user: the sentry 'rush to wake up the general ... a funny and messy scene'):
  // a room on the ground floor of the keep's central tower (x 93..99, z -75..-69), its door on the west, onto the keep's
  // courtyard; a bed against the south wall (x 96..97, z -74..-73), a chest with a lantern, a rug, a fire in the corner,
  // a window on the north. A stair of icy treads up the courtyard's west side (x 89..90) from the courtyard (z -71) to the
  // rampart walk (z -62, G0 + 8): the sentry comes down it on his back, Aaron runs up it barefoot.
  {
    box(94, G0, -74, 98, G0 + 2, -70, B.AIR);
    for (let x = 94; x <= 98; x++) for (let z = -74; z <= -70; z++) put(x, G0 - 1, z, B.SPRUCE_PLANKS);
    box(93, G0, -72, 93, G0 + 1, -72, B.AIR);                     // the door (its leaf is a prop that bursts open)
    put(96, G0 + 1, -69, B.GLASS_PANE ?? B.GLASS);                 // the window
    box(96, G0, -74, 97, G0, -73, B.SPRUCE_SLAB ?? B.SPRUCE_PLANKS); // the bed's frame (the fur is a prop)
    put(98, G0, -74, B.CHEST); put(98, G0 + 1, -74, B.LANTERN);
    put(98, G0, -70, B.CAMPFIRE);
    for (let x = 94; x <= 95; x++) for (let z = -73; z <= -71; z++) put(x, G0, z, B.BROWN_CARPET ?? B.AIR);
    for (const sx of [89, 102]) for (let k = 0; k <= 7; k++) { const z = -63 - k; box(sx, G0, z, sx + 1, G0 + 6 - k, z, B.DEEPSLATE_BRICKS); box(sx, G0 + 7 - k, z, sx + 1, G0 + 7 - k, z, B.PACKED_ICE); } // west and east stairs
  }

  // ---------------------------------------------------------------- IV. YAN SNOW SIEGE FIELD & BORDER PILLAR
  for (let x = 72; x <= 116; x++) for (let z = -60; z <= -46; z++) {
    put(x, G0 - 1, z, z >= -56 && z <= -50 ? (rand(x, z, 63) < .25 ? B.PACKED_ICE : B.SNOW) : B.SNOW);
    box(x, G0, z, x, G0 + 12, z, B.AIR);
    // (no snow pillars along z -46: written with a block id that did not exist they never showed; as real snow they
    // stood in front of every camera on the field like white posts)
  }
  // Raider spike barricades outside Frost-Iron Keep approach (strictly clear of cavalry/foot melee lanes)
  // (the old spike barricades at z -58 stood in the horse's lane along the wall: gone)
  // Yan Border Pillar (x = 77, z = -53) where Haldor returns the borderland valley
  // (the voxel pillar stood among the Qi ranks of the battle; the valley scene has the film's PILLAR prop)

  // ---------------------------------------------------------------- V. WESTMARCH FORTIFIED PLAINS TOWN (x = -50..-24, z = -14..16)
  for (let x = -50; x <= -24; x++) for (let z = -14; z <= 16; z++) {
    put(x, G0 - 2, z, B.DIRT);
    put(x, G0 - 1, z, (x >= -42 && x <= -31 && z >= -5 && z <= 7) ? (rand(x, z, 81) < .3 ? B.GRAVEL : B.COBBLESTONE) : B.GRASS_BLOCK);
    box(x, G0, z, x, G0 + 16, z, B.AIR);
  }
  // the town (battle-design.md, Westmarch): an oak palisade 4 m high round x -45..-29, z -12..14 (the breach fight is staged on the west wall at x -45), corner watchtowers,
  // the breach the horde smashed in the west wall (z -1..5), the open east gate (z -1..6); a cobbled main street from
  // breach to gate (z 0..4) and two rows of houses north and south of it, the duke's hall among them
  const WX0 = -45, WX1 = -29, WZ0 = -12, WZ1 = 14;
  for (let x = WX0 + 1; x < WX1; x++) for (let z = WZ0 + 1; z < WZ1; z++) put(x, G0 - 1, z, z >= 0 && z <= 4 ? (rand(x, z, 81) < .25 ? B.GRAVEL : B.COBBLESTONE) : rand(x, z, 82) < .15 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS_BLOCK);
  const stake = (x, z, h = 4) => box(x, G0, z, x, G0 + h, z, (x + z) % 3 === 0 ? B.OAK_LOG : B.DARK_OAK_PLANKS);
  for (let x = WX0; x <= WX1; x++) { stake(x, WZ0); stake(x, WZ1); }
  for (let z = WZ0; z <= WZ1; z++) {
    if (z < -1 || z > 5) stake(WX0, z); else if (z === -1 || z === 5) box(WX0, G0, z, WX0, G0 + 1, z, B.COAL_BLOCK); // the breach, its stumps charred
    if (z < -1 || z > 6) stake(WX1, z);                                                                                  // the east gate, open
  }
  for (const [tx, tz] of [[WX0, WZ0], [WX1, WZ0], [WX0, WZ1], [WX1, WZ1]]) {
    box(tx - 1, G0, tz - 1, tx + 1, G0 + 6, tz + 1, B.COBBLESTONE); box(tx - 1, G0 + 7, tz - 1, tx + 1, G0 + 7, tz + 1, B.OAK_PLANKS);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(tx + dx, G0 + 8, tz + dz, B.OAK_FENCE);
    put(tx, G0 + 8, tz, B.LANTERN);
  }
  // houses: timber walls on a stone footing, a steep roof; the duke's hall bigger, with its crane yard
  const house = (x0, z0, x1, z1, h, door) => {
    box(x0, G0, z0, x1, G0, z1, B.COBBLESTONE); box(x0, G0 + 1, z0, x1, G0 + h, z1, B.SPRUCE_PLANKS);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(x, G0, z, x, G0 + h, z, B.STRIPPED_SPRUCE_LOG ?? B.SPRUCE_LOG);
    box(x0 + 1, G0 + 1, z0 + 1, x1 - 1, G0 + h, z1 - 1, B.AIR);
    for (let k = 0; ; k++) { const lo = z0 - 1 + k, hi = z1 + 1 - k; if (lo > hi) break; box(x0 - 1, G0 + h + 1 + k, lo, x1 + 1, G0 + h + 1 + k, hi, B.DARK_OAK_PLANKS); if (hi - lo <= 1) break; }
    const dx = Math.round((x0 + x1) / 2); box(dx, G0 + 1, door, dx, G0 + 2, door, B.AIR); put(dx + 1, G0 + 3, door + Math.sign(door - (z0 + z1) / 2), B.LANTERN);
  };
  house(-43, -10, -40, -5, 3, -5); house(-37, -10, -31, -5, 4, -5); // north row: a house and the duke's hall
  house(-43, 7, -40, 12, 3, 7); house(-38, 7, -35, 12, 3, 7); house(-33, 7, -31, 12, 3, 7); // south row
  // the duke's crane yard beside his hall: a low fence and a pool
  for (let x = -43; x <= -40; x++) { put(x, G0, -3, B.OAK_FENCE); }
  for (let x = -42; x <= -41; x++) put(x, G0 - 1, -2, B.WATER);

  // ---------------------------------------------------------------- VI. REEDFORD RIVER CROSSING & SWAMP BARGE (x = -64..-34, z = 28..52)
  for (let x = -62; x <= -53; x++) for (let z = 28; z <= 52; z++) {
    put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD);
    box(x, G0, z, x, G0 + 10, z, B.AIR);
    if (rand(x, z, 72) < .1 && Math.abs(z - 40) > 4) put(x, G0, z, B.LILY_PAD);
  }
  // the river runs on past the field, north and south (it was a pond 24 m long): Chu's river border ("the Han for a moat")
  for (let x = -62; x <= -53; x++) for (const [z0, z1] of [[16, 27], [53, 68]]) for (let z = z0; z <= z1; z++) {
    put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD); box(x, G0, z, x, G0 + 10, z, B.AIR);
    if (rand(x, z, 75) < .06) put(x, G0, z, B.LILY_PAD);
  }
  for (let x = -52; x <= -46; x++) for (const [z0, z1] of [[16, 27], [53, 68]]) for (let z = z0; z <= z1; z++) { put(x, G0 - 1, z, rand(x, z, 76) < .3 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS_BLOCK); box(x, G0, z, x, G0 + 10, z, B.AIR); }
  // Vira's Swamp War-Barge hull & walkable deck (grounded through G0-1 so G(x,z) reads G0+2 = 6 cleanly!)
  box(-59, G0 - 1, 37, -55, G0, 43, B.MANGROVE_PLANKS);
  box(-58, G0 + 1, 38, -56, G0 + 1, 42, B.DARK_OAK_PLANKS);
  put(-55, G0 + 1, 40, B.LANTERN);
  put(-59, G0 + 2, 40, B.GREEN_WOOL);

  // Wide dry cobblestone & turf east bank for 8-realm coalition (x = -52..-34)
  for (let x = -52; x <= -34; x++) for (let z = 28; z <= 52; z++) {
    put(x, G0 - 1, z, (x <= -48) ? B.COBBLESTONE : (rand(x, z, 74) < .35 ? B.COBBLESTONE : B.GRASS_BLOCK));
    box(x, G0, z, x, G0 + 12, z, B.AIR);
  }
  // Reedford Treaty stone plinth well south of Galen's standing spot (-52, G0, 38)
  put(-52, G0, 38, B.MOSSY_STONE_BRICKS);

  // ---------------------------------------------------------------- VII. SUNCROWN BLUFF WARM SANDSTONE-AND-QUARTZ TERRACE
  // Warm sandstone paved walkways (prevents white quartz glare blowout while keeping marble pillars)
  for (let x = 82; x <= 108; x++) for (let z = 90; z <= 114; z++) {
    box(x, 0, z, x, G0 - 1, z, B.SMOOTH_SANDSTONE);
    put(x, G0, z, (x + z) % 2 ? B.SMOOTH_SANDSTONE : B.CUT_SANDSTONE);
  }
  for (let x = 86; x <= 102; x++) for (let z = 94; z <= 110; z++) {
    put(x, G0 + 1, z, (x + z) % 2 ? B.SMOOTH_SANDSTONE : B.CHISELED_SANDSTONE ?? B.SANDSTONE);
    if (x >= 89 && x <= 99 && z >= 97 && z <= 107) put(x, G0 + 2, z, B.SMOOTH_SANDSTONE);
  }
  // Warm gold & crimson inlay dais around altar (94, 102)
  box(92, G0 + 2, 100, 96, G0 + 2, 104, B.GOLD_BLOCK);
  box(93, G0 + 2, 101, 95, G0 + 2, 103, B.RED_WOOL);
  for (const [px, pz] of [[87, 94], [94, 94], [101, 94], [87, 110], [94, 110], [101, 110], [106, 97], [106, 107]]) {
    box(px, G0 + 1, pz, px, G0 + 7, pz, B.QUARTZ_PILLAR);
    put(px, G0 + 8, pz, B.GOLD_BLOCK);
    put(px, G0 + 9, pz, B.LANTERN); // on the gold cap: a lantern in the column's own block left it floating (critic 4-08)
  }
  box(80, G0, 100, 81, G0, 104, B.SMOOTH_SANDSTONE);
  box(82, G0 + 1, 100, 85, G0 + 1, 104, B.SMOOTH_SANDSTONE);
  // a half step where the procession climbs from the first tier to the second (x 89): nobody steps up a full block
  for (let z = 100; z <= 104; z++) put(88, G0 + 2, z, B.SMOOTH_SANDSTONE_SLAB ?? B.SANDSTONE_SLAB);
  // and the east side, where the lords of the realms come up to the altar
  for (let z = 97; z <= 107; z++) put(100, G0 + 2, z, B.SMOOTH_SANDSTONE_SLAB ?? B.SANDSTONE_SLAB);
  for (let z = 91; z <= 113; z += 4) put(108, G0 + 1, z, B.LANTERN);
  // a stand of spruce along the bluff's west and north edges: the summit is the realms' high place, and behind it lay
  // episode 1's farm cottages, wheat and the old citadel's wall (critic round 1, 4-13: "clearly visible directly behind")
  const spruce = (x, z, h) => {
    for (let y = G0 + 1; y < G0 + 1 + h; y++) put(x, y, z, B.SPRUCE_LOG);
    for (let dy = 2; dy <= h + 1; dy++) {
      const r = dy > h - 1 ? 0 : dy > h - 3 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + 1 && (dx || dz || dy > h)) put(x + dx, G0 + 1 + dy, z + dz, B.SPRUCE_LEAVES);
    }
  };
  for (let z = 86; z <= 118; z += 3) spruce(78 + (z % 2), z, 8 + ((z * 7) % 3));
  for (let x = 81; x <= 106; x += 3) spruce(x, 86 + (x % 2), 8 + ((x * 5) % 3));
  // a belt of woods between Westmarch's plain and Reedford's river (z 20-25): the two sets stand 38 m apart in the
  // shared world, and the horde fled west straight toward Reedford's swamp and watchtower (critic round 1, R1-06)
  const woods = (x, z, h) => {
    const y0 = Math.floor(groundAt(x + .5, z + .5));
    for (let y = y0; y < y0 + h; y++) put(x, y, z, B.SPRUCE_LOG);
    for (let dy = 2; dy <= h + 1; dy++) {
      const r = dy > h - 1 ? 0 : dy > h - 3 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + 1 && (dx || dz || dy > h)) put(x + dx, y0 + dy, z + dz, B.SPRUCE_LEAVES);
    }
  };
  for (let x = -86; x <= -32; x += 3) { woods(x, 21 + (x & 1), 9 + ((x * 7) & 3)); woods(x + 1, 24 - (x & 1), 8 + ((x * 3) & 3)); }

  return { groundAt, landHeight };
}

/** Toggleable stone bastion walls, timber hall with warm windows & supply crates raised during Westmarch reconstruction. */
export function westmarchRebuild(scene) {
  const g = new T.Group(); scene.add(g);
  const Y = G0;
  // Fresh dressed stone bastion & crenellations sealing the shattered breach
  for (let i = 0; i < 6; i++) {
    const z = -1.5 + i * 1.3;
    part(g, [1.2, 4.4, 1.2], [-44.5, Y + 2.2, z], '#7c828c');
    if (i % 2 === 0) part(g, [1.2, .7, 1.0], [-44.5, Y + 4.75, z], '#6c727c');
  }
  // Rebuilt timber-and-stone town hall with oak beams, arched door & warm glowing windows
  part(g, [4.6, 3.2, 4.2], [-33, Y + 1.6, -2.5], {
    all: g2 => { g2.r(0, 0, 1, 1, '#9a8468'); g2.r(0, .82, 1, .16, '#5c3c22'); g2.r(.08, .25, .24, .32, '#f0c060'); g2.r(.68, .25, .24, .32, '#f0c060'); },
  });
  for (const dx of [-2.2, 2.2]) for (const dz of [-2.0, 2.0]) part(g, [.35, 3.4, .35], [-33 + dx, Y + 1.7, -2.5 + dz], '#4a2e18');
  part(g, [5.0, .9, 4.6], [-33, Y + 3.65, -2.5], '#6b4226');
  part(g, [3.8, .7, 3.4], [-33, Y + 4.4, -2.5], '#58341c');
  // Stacked timber beams & grain sacks in plaza
  part(g, [2.2, .7, 1.1], [-39, Y + .35, 6.5], '#8a5a32');
  part(g, [1.6, .8, 1.4], [-35, Y + .4, 6.0], '#e0c056');
  g.userData.setProgress = k => {
    g.visible = k > .02;
    const rise = Math.min(1, Math.max(0, k));
    g.scale.y = .15 + .85 * rise;
    g.position.y = -(1 - rise) * 1.4;
  };
  g.visible = false;
  return g;
}

/** Long gilded banquet table with roast meats and emerald goblets for Chapter VIII feast. */
export function banquetTable(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [6.6, .16, 1.8], [0, .92, 0], '#4a2a14');
  part(g, [6.2, .06, 1.4], [0, 1.02, 0], '#a8222a');
  for (const x of [-2.8, 0, 2.8]) for (const z of [-.7, .7]) part(g, [.22, .9, .22], [x, .45, z], '#3a2010');
  for (const x of [-2.0, 0, 2.0]) {
    part(g, [.85, .08, .65], [x, 1.08, 0], '#e8c040', { metalness: .8 });
    part(g, [.45, .24, .34], [x, 1.22, 0], '#a4562a');
  }
  // goblets with a foot, a stem and a bowl (they were plain neon blocks: critic R3-03)
  const goblet = (x, z, c, look) => { part(g, [.11, .02, .11], [x, 1.06, z], c, look); part(g, [.035, .09, .035], [x, 1.115, z], c, look); part(g, [.12, .1, .12], [x, 1.21, z], c, look); };
  for (const x of [-2.7, -1.2, 1.2, 2.7]) {
    goblet(x, .4, '#d9ad3c', { metalness: .4, roughness: .32 });
    goblet(x, -.4, '#1f8a4c', { roughness: .3 });
  }
  return g;
}

/** Yan in winter: the ground in front of the city as the siege needs it, shown only in the Yan scene. The shared world
 *  puts Qi's harbour and quay (x 79..128, z -35..27) some 26 m in front of Yan's wall; from the walk it looked like a
 *  pool in front of the city (the user: "why do we need this pool in front of the city?"). Here every column north of
 *  the field (z >= -36) becomes a snowy plain where the Rong form up (z -36..-26), their camp of hide tents at the foot
 *  of the hills, and hills of snow and pine rising away from the city that hide the harbour. As in episode 1's ruins
 *  (brokenSetsGemini4.js citadelRuins): edit, mesh the edited chunks into their own group, put every block back, and
 *  show one set or the other (`update(on)`); the world's blocks, and every other scene, stay as they were. */
export function yanWinter(scene, stage, meshed) {
  const g = new T.Group(); scene.add(g); g.visible = false;
  const world = stage?.world;
  if (!world || !meshed?.remesh) { g.userData.update = () => {}; g.userData.heightAt = () => 0; return g; }
  const X0 = 0, X1 = 127, Z0 = -36, Z1 = 70; // west to x 0: the old towns there showed behind shots looking west
  const saved = new Map(), touched = new Set();
  const set = (x, y, z, id) => {
    const old = world.getVoxel(x, y, z); if (old === id) return;
    const k = `${x},${y},${z}`; if (!saved.has(k)) saved.set(k, old);
    world.setVoxel(x, y, z, id);
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) touched.add(`${Math.floor((x + dx) / 16)},${Math.floor((z + dz) / 16)}`);
  };
  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  const noise = (x, z, sc) => {
    const X = x / sc, Z = z / sc, x0 = Math.floor(X), z0 = Math.floor(Z), fx = X - x0, fz = Z - z0, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
    return (hash(x0, z0) * (1 - u) + hash(x0 + 1, z0) * u) * (1 - w) + (hash(x0, z0 + 1) * (1 - u) + hash(x0 + 1, z0 + 1) * u) * w;
  };
  // blocks of snow above the plain: flat for 10 m (the Rong form up there), then hills rising to 15 m
  const heightAt = (x, z) => { const d = z - Z0; return d < 10 ? 0 : Math.min(15, Math.round((d - 10) * .3 + noise(x, z, 9) * 4 * Math.min(1, (d - 10) / 8))); };
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
    for (let y = G0 - 6; y <= G0 - 2; y++) if (world.getVoxel(x, y, z) === B.WATER || world.getVoxel(x, y, z) === B.MUD) set(x, y, z, B.STONE);
    const h = heightAt(x, z);
    for (let y = G0 - 1; y <= G0 + 32; y++) set(x, y, z, y < G0 - 1 + h ? B.STONE : y === G0 - 1 + h ? B.SNOW : B.AIR);
    // and everything above, to the sky: the tops of episode 1's taller towers and spires were left floating over the
    // battle (critic R3-02)
    for (let y = G0 + 33; y <= G0 + 80; y++) if (world.getVoxel(x, y, z) !== B.AIR) set(x, y, z, B.AIR);
  }
  // the field in front of the city (z -60..-37) under snow too: grass to snow, the grass and flowers on it gone
  const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k])), PLANT = /GRASS$|TALL_GRASS|FERN|FLOWER|POPPY|DANDELION|TULIP|DAISY|ORCHID|ALLIUM|BLUET|CORNFLOWER|LILY_OF|WHEAT|BUSH/;
  for (let x = X0; x <= X1; x++) for (let z = -60; z < Z0; z++) {
    const id = world.getVoxel(x, G0 - 1, z), n = NAME[id] ?? '';
    if (/GRASS_BLOCK|^DIRT|COARSE_DIRT|FARMLAND|PODZOL|MYCELIUM/.test(n)) set(x, G0 - 1, z, B.SNOW);
    for (const y of [G0, G0 + 1]) { const p = NAME[world.getVoxel(x, y, z)] ?? ''; if (PLANT.test(p) && !/BLOCK/.test(p)) set(x, y, z, B.AIR); }
    if (x < 56) { set(x, G0 - 1, z, B.SNOW); for (let y = G0; y <= G0 + 32; y++) set(x, y, z, B.AIR); } // west of the city and the Qi march: open snow (old towns stood there)
    // no green in winter: broadleaf trees (trunks and leaves) go; the spruces stay (the user: "it's a winter scene. Having
    // such large blocks of green leaves doesn't make sense")
    else { // a column with broadleaf leaves in it is a tree: its leaves and its trunk go (a building's log pillars stay)
      const green = y => { const n = NAME[world.getVoxel(x, y, z)] ?? ''; return /LEAVES/.test(n) && !/SPRUCE/.test(n); };
      let tree = false; for (let y = G0; y <= G0 + 16 && !tree; y++) tree = green(y);
      if (tree) for (let y = G0; y <= G0 + 16; y++) { const n = NAME[world.getVoxel(x, y, z)] ?? ''; if (/LEAVES|_LOG$|_WOOD$/.test(n) && !/SPRUCE/.test(n)) set(x, y, z, B.AIR); }
    }
  }
  // beyond the field the same winter, on the land as it lies (it rises in the far west): the strip west of the city and
  // north of the field (z -110..-61, x < 58) and the far west (x -100..-1): green grass to snow, plants and broadleaf trees
  // gone (the scenery check found grass and a dandelion behind the march and the squads)
  for (let x = -100; x <= 57; x++) for (let z = -110; z < Z0; z++) {
    if (x >= X0 && z >= -60) continue; // the field, done above
    for (let y = G0 + 24; y >= G0 - 6; y--) {
      const n = NAME[world.getVoxel(x, y, z)] ?? '';
      if (!n || n === 'AIR') continue;
      if (PLANT.test(n) && !/BLOCK/.test(n)) { set(x, y, z, B.AIR); continue; }
      if (/LEAVES|_LOG$/.test(n) && !/SPRUCE/.test(n)) { set(x, y, z, B.AIR); continue; }
      if (/SNOW_LAYER|SPRUCE/.test(n)) continue; // the spruces stay, and the ground under them turns white too
      if (/GRASS_BLOCK|^DIRT$|COARSE_DIRT|FARMLAND|PODZOL|MYCELIUM|DIRT_PATH/.test(n)) set(x, y, z, B.SNOW);
      break;
    }
  }
  // the ground before the wall kept bare, as defenders kept it (no cover for an attacker, nothing across the cameras on
  // the wall foot): every tree within 12 m of the wall goes, spruces too, as far east as the ambush grove (x 115 on)
  for (let x = 56; x <= 112; x++) for (let z = -60; z <= -48; z++) for (let y = G0; y <= G0 + 16; y++) {
    const n = NAME[world.getVoxel(x, y, z)] ?? ''; if (/LEAVES|_LOG$/.test(n)) set(x, y, z, B.AIR);
  }
  // the open field south of the Qi foot where the riders duel (x 56-112, z -46..-30): a stone house and its spruces
  // stood in the riders' lanes; the field is open snow
  for (let x = 56; x <= 112; x++) for (let z = -46; z <= -30; z++) {
    for (let y = G0; y <= G0 + 16; y++) if (world.getVoxel(x, y, z) !== B.AIR) set(x, y, z, B.AIR);
    set(x, G0 - 1, z, B.SNOW);
  }
  // the snow that lay on those trees' leaves would float where they were (the user: "why is there this float snow"):
  // from the ground up, any snow layer or carpet with air beneath it goes
  for (let x = -100; x <= X1; x++) for (let z = -110; z < Z0; z++) for (let y = G0 - 6; y <= G0 + 24; y++) {
    if (x >= 58 && z < -60) continue; // the city

    const n = NAME[world.getVoxel(x, y, z)] ?? '';
    if (/SNOW_LAYER|CARPET/.test(n) && world.getVoxel(x, y - 1, z) === B.AIR) set(x, y, z, B.AIR);
  }
  // pines: thicker as the hills rise; none on the plain
  const pine = (x, z, h) => {
    const y0 = G0 + heightAt(x, z);
    for (let y = y0; y < y0 + h; y++) set(x, y, z, B.SPRUCE_LOG);
    for (let k = 2; k <= h + 1; k++) {
      const r = Math.max(0, Math.round((h + 1 - k) / 2.3));
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz || k > h) && Math.abs(dx) + Math.abs(dz) <= r + (k % 2)) {
        if (world.getVoxel(x + dx, y0 + k, z + dz) === B.AIR) set(x + dx, y0 + k, z + dz, B.SPRUCE_LEAVES);
        if (k % 2 === 0 && world.getVoxel(x + dx, y0 + k + 1, z + dz) === B.AIR && Math.abs(dx) + Math.abs(dz) === r) set(x + dx, y0 + k + 1, z + dz, B.SNOW_LAYER);
      }
    }
    set(x, y0 + h + 1, z, B.SPRUCE_LEAVES); set(x, y0 + h + 2, z, B.SNOW_LAYER);
  };
  for (let x = X0 + 1; x <= X1 - 1; x += 3) for (let z = Z0 + 12; z <= Z1 - 1; z += 3) {
    const d = z - Z0, p = d < 16 ? .12 : d < 26 ? .35 : .55;
    if (hash(x * 3.1, z * 1.7) > p) continue;
    pine(x + Math.floor(hash(x, z * 2) * 2), z + Math.floor(hash(z, x * 2) * 2), 5 + Math.floor(hash(x * .7, z) * 5));
  }
  // after the pines, snow or a carpet with air beneath it goes, over the whole winter (this ran only before the pines
  // and only north of the plain; the critic still saw snow hovering on the pines: R3-02)
  for (let x = -100; x <= X1; x++) for (let z = -110; z <= Z1; z++) {
    if (x >= 58 && z < -60) continue; // the city
    for (let y = G0 - 6; y <= G0 + 40; y++) { const id = world.getVoxel(x, y, z); if (id !== B.AIR && /SNOW_LAYER|CARPET/.test(NAME[id] ?? '') && world.getVoxel(x, y - 1, z) === B.AIR) set(x, y, z, B.AIR); }
  }
  // the Rong camp: hide tents and cooking fires along the foot of the hills
  const tent = (cx, cz, col) => {
    const y0 = G0 + heightAt(cx, cz);
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const top = 2 - Math.abs(dx); for (let y = 0; y <= top; y++) if (Math.abs(dx) === 2 - y || dz === -2 || dz === 2) { if (!(dz === -2 && dx === 0 && y < 2)) set(cx + dx, y0 + y, cz + dz, col); } }
    set(cx, y0 + 3, cz, B.SPRUCE_FENCE);
  };
  for (const [cx, cz, c] of [[52, -22, B.BROWN_WOOL], [61, -24, B.GRAY_WOOL], [70, -21, B.BROWN_WOOL], [79, -23, B.BROWN_WOOL], [88, -20, B.GRAY_WOOL], [97, -23, B.BROWN_WOOL], [106, -21, B.BROWN_WOOL], [115, -24, B.GRAY_WOOL], [123, -21, B.BROWN_WOOL]]) tent(cx, cz, c);
  const CAMPFIRES = [[56, -27], [74, -27], [92, -27], [110, -27], [119, -28]];
  for (const [x, z] of CAMPFIRES) set(x, G0, z, B.CAMPFIRE);
  // light, mesh the winter chunks, then put every block back as it was
  for (let i = 0; i < 40 && world.light.dirty?.size; i++) world.light.update(60000);
  const winter = meshed.remesh([...touched], g);
  const winterIds = new Map(); for (const k of saved.keys()) { const [x, y, z] = k.split(',').map(Number); winterIds.set(k, world.getVoxel(x, y, z)); } // for the scenery checks
  for (const [k, id] of [...saved].reverse()) { const [x, y, z] = k.split(',').map(Number); world.setVoxel(x, y, z, id); }
  for (let i = 0; i < 40 && world.light.dirty?.size; i++) world.light.update(60000);
  const summer = [...winter.keys()].flatMap(k => meshed.chunkMeshes.get(k) ?? []);
  // the water of those chunks is one mesh per chunk, outside chunkMeshes: find it by where it lies
  const wet = [];
  scene.traverse(o => {
    if (!o.isMesh || o.material !== meshed.water) return;
    o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new T.Vector3());
    if (touched.has(`${Math.floor(c.x / 16)},${Math.floor(c.z / 16)}`)) wet.push(o);
  });
  const smoke = CAMPFIRES.map(([x, z]) => { const f = fire(scene, [x + .5, G0 + .3, z + .5], { size: .9, light: 0 }); g.add(f); return f; });
  g.userData.update = on => { g.visible = on; for (const m of summer) m.visible = !on; for (const m of wet) m.visible = !on; };
  g.userData.heightAt = (x, z) => (x >= X0 && x <= X1 + 1 && z >= Z0 && z <= Z1 + 1 ? heightAt(Math.floor(x), Math.floor(z)) : 0);
  g.userData.fires = smoke;
  g.userData.voxelAt = (x, y, z) => { const k = `${x},${y},${z}`; return winterIds.has(k) ? winterIds.get(k) : world.getVoxel(x, y, z); };
  return g;
}

// ------------------------------------------------------------------ "Honor the Emperor, Repel the Raiders" (2026-12-05)
// The new cut ends at Kestrel; Yan, Westmarch, Reedford and Kuiqiu are episode 3's. Its own places are the Luvale war
// hall, the muddy valley of Longspoon and the border altar at Kestrel, built on the western plain away from the old
// sets (the old sets stay in the world for the archived film; the structure page lists only the new story's places).
export const HONOR_SITES = {
  longspoon: { x: -88, z: -90 },
  luvaleHall: { x: -96, z: -106 },
  kestrel: { x: -70, z: -70 },
};

export function buildHonorSets(stage) {
  const { fill, put, world } = stage;
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(
    Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1),
    Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id,
  );
  // the top solid block at a site: the base world is not flat on the western plain, so the new places are levelled to
  // their own ground instead of being buried under a hill (the Kestrel altar was under one)
  const topAt = (x, z) => {
    for (let y = G0 + 48; y >= G0 - 8; y--) {
      const id = world.getVoxel(Math.floor(x), y, Math.floor(z));
      if (id !== B.AIR && id !== B.WATER) return y;
    }
    return G0 - 1;
  };
  const groundY = {};
  let L = G0; // the surface of the place being built
  const clear = (x0, z0, x1, z1, h = 24) => box(x0, L, z0, x1, L + h, z1, B.AIR);
  const ground = (x0, z0, x1, z1, id) => box(x0, L - 1, z0, x1, L - 1, z1, id);
  const post = (x, z, h, id) => box(x, L, z, x, L + h, z, id);
  const tent = (cx, cz, col) => {
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const top = 2 - Math.abs(dx);
      for (let y = 0; y <= top; y++) if (Math.abs(dx) === 2 - y || dz === -2 || dz === 2) {
        if (!(dz === -2 && dx === 0 && y < 2)) put(cx + dx, L + y, cz + dz, col);
      }
    }
    put(cx, L + 3, cz, B.OAK_FENCE);
  };

  // ---------------------------------------------------------------- Longspoon (长勺): the muddy valley of the three drums
  const { x: lx, z: lz } = HONOR_SITES.longspoon;
  const X0 = lx - 22, X1 = lx + 22, Z0 = lz - 12, Z1 = lz + 12;
  L = topAt(lx, lz) + 1; groundY.longspoon = L;
  clear(X0 - 2, Z0 - 2, X1 + 2, Z1 + 2);
  ground(X0 - 2, Z0 - 2, X1 + 2, Z1 + 2, B.GRASS_BLOCK);
  // the structure page's camera stands south-east of the box; level that apron too, or its cut face hides the field
  clear(X0, Z0, X1 + 28, Z1 + 28);
  ground(X0, Z0, X1 + 28, Z1 + 28, B.GRASS_BLOCK);
  ground(X0, Z0, X1, Z1, B.COARSE_DIRT);
  // the wet, churned patches a chariot's wheels would find
  for (const [px, pz, w, d] of [[-12, -4, 8, 4], [2, 3, 10, 3], [-2, -8, 5, 2], [10, -2, 4, 5]]) ground(lx + px, lz + pz, lx + px + w, lz + pz + d, B.GRAVEL);
  // the low banks that make the valley
  box(X0 - 1, L - 1, Z0 - 1, X1 + 1, L + 2, Z0, B.STONE);
  box(X0 - 1, L - 1, Z1, X1 + 1, L + 3, Z1 + 1, B.STONE);
  // the command hill at the west, where Haldor's gilded chariot stands
  for (let r = 0; r < 6; r++) box(X0 + 3 + r, L - 1, lz - 6 + r, X0 + 9 - r, L + 4 - r, lz + 6 - r, B.DIRT);
  ground(X0 + 5, lz - 4, X0 + 9, lz + 4, B.GRASS_BLOCK);
  // the two chariot tracks Corin reads at the pursuit check
  for (const dz of [-4, 4]) ground(X0 + 4, lz + dz, X1 - 4, lz + dz + 1, B.GRAVEL);
  // the camps: Luvale teal/white in the west, Qi azure/white in the east
  tent(X1 - 6, Z0 + 4, B.WHITE_WOOL); tent(X1 - 10, Z0 + 7, B.BLUE_WOOL); tent(X1 - 7, Z0 + 9, B.GRAY_WOOL);
  tent(X0 + 7, Z1 - 6, B.WHITE_WOOL); tent(X0 + 11, Z1 - 8, B.BLUE_WOOL); tent(X0 + 8, Z1 - 10, B.GRAY_WOOL);
  put(X1 - 8, L, Z0 + 6, B.CAMPFIRE); put(X0 + 9, L, Z1 - 8, B.CAMPFIRE);
  // a stone waystone at the field's middle
  box(lx - 1, L - 1, lz + 1, lx + 1, L + 2, lz + 2, B.STONE_BRICKS);

  // ---------------------------------------------------------------- Luvale's stone war hall (曹刿论战)
  const { x: hx, z: hz } = HONOR_SITES.luvaleHall;
  L = topAt(hx, hz) + 1; groundY.luvaleHall = L;
  clear(hx - 10, hz - 8, hx + 10, hz + 8);
  // the camera's apron: without it the hall's cut face is the only thing the around view sees
  clear(hx - 10, hz - 8, hx + 40, hz + 40);
  ground(hx - 10, hz - 8, hx + 40, hz + 40, B.GRASS_BLOCK);
  ground(hx - 10, hz - 8, hx + 10, hz + 8, B.STONE_BRICKS);
  box(hx - 8, L, hz - 6, hx + 8, L + 4, hz - 5, B.STONE_BRICKS);
  box(hx - 8, L, hz + 5, hx + 8, L + 4, hz + 6, B.STONE_BRICKS);
  box(hx - 8, L, hz - 6, hx - 7, L + 4, hz + 6, B.STONE_BRICKS);
  box(hx + 7, L, hz - 6, hx + 8, L + 4, hz + 6, B.STONE_BRICKS);
  box(hx - 2, L, hz - 6, hx + 2, L + 3, hz - 5, B.AIR); // the door
  for (const wx of [-4, 0, 4]) { box(hx + wx, L + 2, hz - 6, hx + wx + 1, L + 3, hz - 5, B.AIR); box(hx + wx, L + 2, hz + 5, hx + wx + 1, L + 3, hz + 6, B.AIR); }
  box(hx - 9, L + 4, hz - 7, hx + 9, L + 4, hz + 7, B.DARK_OAK_PLANKS); // the roof
  box(hx - 9, L + 5, hz - 1, hx + 9, L + 5, hz + 1, B.DARK_OAK_PLANKS); // the raised ridge
  box(hx - 2, L, hz - 1, hx + 2, L, hz + 1, B.OAK_PLANKS); // the war table
  post(hx - 6, hz + 7, 4, B.OAK_FENCE); box(hx - 6, L + 3, hz + 7, hx - 4, L + 4, hz + 7, B.BLUE_WOOL);
  post(hx + 6, hz + 7, 4, B.OAK_FENCE); box(hx + 4, L + 3, hz + 7, hx + 6, L + 4, hz + 7, B.WHITE_WOOL);

  // ---------------------------------------------------------------- Kestrel (柯): the border altar and its camps
  const { x: kx, z: kz } = HONOR_SITES.kestrel;
  L = topAt(kx, kz) + 1; groundY.kestrel = L;
  clear(kx - 10, kz - 10, kx + 10, kz + 10);
  ground(kx - 10, kz - 10, kx + 10, kz + 10, B.GRASS_BLOCK);
  // the camera's apron
  clear(kx - 10, kz - 10, kx + 28, kz + 28);
  ground(kx - 10, kz - 10, kx + 28, kz + 28, B.GRASS_BLOCK);
  ground(kx - 10, kz - 1, kx + 10, kz + 1, B.GRAVEL); // the road through the altar
  box(kx - 4, L - 1, kz - 3, kx + 4, L + 1, kz + 3, B.STONE_BRICKS);
  box(kx - 3, L + 1, kz - 2, kx + 3, L + 1, kz + 2, B.CHISELED_STONE_BRICKS);
  for (const [sx, sz] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) post(kx + sx, kz + sz, 4, B.STONE_BRICKS);
  tent(kx - 7, kz - 7, B.BLUE_WOOL); tent(kx + 7, kz - 7, B.WHITE_WOOL);
  put(kx, L + 2, kz, B.CHISELED_STONE_BRICKS); // the covenant stone

  stage.honorGround = groundY;
}
