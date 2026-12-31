// The nine stages as drawings, top row first, twelve blocks across. The ninth is the Voxel Goliath, drawn in smaller
// blocks that move together.

const LEGEND = {
  g: 'grass', d: 'dirt', s: 'stone', c: 'cobble', b: 'bricks', i: 'iron_ore', o: 'diamond_ore', D: 'diamond',
  Y: 'gold', E: 'emerald', R: 'redstone', L: 'lapis', M: 'magma', T: 'tnt', X: 'obsidian',
  1: 'glass_red', 2: 'glass_orange', 3: 'glass_yellow', 4: 'glass_green', 5: 'glass_blue', 6: 'glass_purple',
};
const BOSS_LEGEND = { h: 'bone', b: 'bone', R: 'redstone', G: 'emerald', E: 'eye', Y: 'gold', K: 'cobble', L: 'lapis', M: 'magma' };

export const FIELD = Object.freeze({ width: 12, height: 18 });
/** The middle of the top row of blocks; there is room above it for a ball to get behind them. */
const TOP_ROW = 15.7;

export const STAGES = Object.freeze([
  { name: 'Grassland', theme: 'meadow', rows: [
    'gggggggggggg',
    'dsdTsdsdTsds',
    '112233445566',
    '665544332211'] },
  { name: 'Ore Vein', theme: 'cave', rows: [
    'sssisssssiss',
    'sossTssTssos',
    'ccssiissiicc',
    '..ssssssss..',
    '...334433...'] },
  { name: 'Brickworks', theme: 'ember', rows: [
    'b.b.b.b.b.b.',
    '.b.b.b.b.b.b',
    'TRRTRRTRRTRR',
    'b.b.b.b.b.b.',
    '.5.5.5.5.5.5'] },
  { name: 'Stained Glass', theme: 'violet', rows: [
    '665544332211',
    '6.5.4.3.2.1.',
    'YYYYEEEEYYYY',
    '1.2.3.4.5.6.',
    '112233445566',
    '....TTTT....'] },
  { name: 'Creeper', theme: 'meadow', rows: [
    'EEEEEEEEEEEE',
    'EETTTEETTTEE',
    'EETTTEETTTEE',
    'EEEEETTEEEEE',
    'EEETTTTTTEEE',
    'EEETTTTTTEEE',
    'EEETTEETTEEE'] },
  { name: 'Obsidian Vault', theme: 'violet', rows: [
    'DDDDYYYYDDDD',
    'RRRRRRRRRRRR',
    'XX..TXXT..XX',
    'LLLLLLLLLLLL',
    '..XX....XX..',
    '555666666555'] },
  { name: 'Nether', theme: 'ember', rows: [
    'MMRMMRRMMRMM',
    'RXRRTRRTRRXR',
    'MMMMYYYYMMMM',
    'RR.RR..RR.RR',
    '222111111222',
    'X..X....X..X'] },
  { name: 'Diamond Fortress', theme: 'cave', rows: [
    'DDDDDDDDDDDD',
    'DooTooooTooD',
    'EEEEEEEEEEEE',
    'XDXiXiiXiXDX',
    'YTYYTYYTYYTY',
    '345634563456'] },
  { name: 'Voxel Goliath', theme: 'castle', boss: true, rows: [
    '..h...........h..',
    '..hh.RGGGGGR.hh..',
    '...hKRRGGGRRKh...',
    'h.YKREERRREERKY.h',
    'LYYKREEKKKEERKYYL',
    'LMLKRb.....bRKLML',
    'YYYKGb.....bGKYYY',
    'RRLYRbbbbbbbRYLRR',
    'LRR.KLGYMYGLK.RRL',
    'GGL..RLGRGLR..LGG',
    'YYY..LMRGRML..YYY',
    'KKK...YLRLY...KKK',
    'K.K....RYR....K.K'] },
].map(Object.freeze));

export const BOSS_CELL = 0.56;

/** The blocks of stage `index`: `{ id, kind, x, y, size }` with x, y the middle of each. */
export function buildStage(index) {
  const stage = STAGES[index], size = stage.boss ? BOSS_CELL : 1, legend = stage.boss ? BOSS_LEGEND : LEGEND;
  const columns = stage.rows[0].length, left = (FIELD.width - columns * size) / 2, bricks = [];
  stage.rows.forEach((row, r) => {
    if (row.length !== columns) throw new Error(`${stage.name}: row ${r + 1} is ${row.length} wide, not ${columns}`);
    [...row].forEach((char, c) => {
      if (char === '.') return;
      const kind = legend[char];
      if (!kind) throw new Error(`${stage.name}: unknown block "${char}"`);
      bricks.push({ id: bricks.length, kind, x: left + (c + 0.5) * size, y: TOP_ROW + 0.5 - (r + 0.5) * size, size });
    });
  });
  return bricks;
}
