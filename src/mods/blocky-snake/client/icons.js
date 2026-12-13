// Blocky Snake's pixel-art icons, drawn as crisp SVG from rectangles on a small grid. A shape can carry an outline
// that is worked out from its pixels, as pixel artists draw one: a dark ring round every filled pixel.

/**
 * @param {number} w grid width
 * @param {number} h grid height
 * @param {Array<[number, number, number, number, string|null]>} rects x, y, width, height, colour (null erases)
 * @param {{outline?: string|null}} options
 */
export function pixelIcon(w, h, rects, { outline = null } = {}) {
  const pad = outline ? 1 : 0, W = w + pad * 2, H = h + pad * 2;
  const grid = Array.from({ length: H }, () => Array(W).fill(null));
  for (const [x, y, rw, rh, color] of rects) {
    for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) {
      if (i < 0 || j < 0 || i >= w || j >= h) continue;
      grid[j + pad][i + pad] = color;
    }
  }
  if (outline) {
    const ring = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (grid[y][x]) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy]?.[x + dx] && grid[y + dy][x + dx] !== outline);
      if (near) ring.push([x, y]);
    }
    for (const [x, y] of ring) grid[y][x] = outline;
  }
  let body = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W;) {
      const color = grid[y][x];
      if (!color) { x++; continue; }
      let run = 1;
      while (x + run < W && grid[y][x + run] === color) run++;
      body += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`;
      x += run;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${body}</svg>`;
}

const C = 'currentColor';

export const ICONS = {
  apple: pixelIcon(12, 12, [
    [2, 3, 3, 1, '#e0282d'], [7, 3, 3, 1, '#e0282d'], [1, 4, 10, 6, '#e0282d'], [2, 10, 8, 1, '#e0282d'], [3, 11, 2, 1, '#b3171e'], [7, 11, 2, 1, '#b3171e'],
    [9, 5, 2, 5, '#b3171e'], [3, 10, 6, 1, '#c51d24'], [2, 5, 2, 2, '#ff7466'], [3, 4, 1, 1, '#ff9d8c'], [2, 7, 1, 2, '#f04a3c'],
    [5, 1, 1, 3, '#6b4423'], [6, 0, 3, 1, '#46b83a'], [6, 1, 2, 1, '#2f8a2a'],
  ], { outline: '#3d0a0d' }),
  trophy: pixelIcon(12, 12, [
    [2, 0, 8, 1, '#ffe27a'], [2, 1, 8, 4, '#ffcf2e'], [3, 5, 6, 1, '#ffcf2e'], [4, 6, 4, 1, '#f2b411'], [5, 7, 2, 2, '#e0a30c'],
    [3, 9, 6, 1, '#f2b411'], [2, 10, 8, 2, '#c98a12'], [3, 10, 2, 1, '#ffd84d'],
    [0, 1, 2, 1, '#ffcf2e'], [0, 2, 1, 2, '#ffcf2e'], [1, 4, 1, 1, '#ffcf2e'], [10, 1, 2, 1, '#ffcf2e'], [11, 2, 1, 2, '#ffcf2e'], [10, 4, 1, 1, '#ffcf2e'],
    [3, 1, 1, 3, '#fff3b8'], [8, 1, 1, 4, '#e09a0c'],
  ], { outline: '#4a3200' }),
  robot: pixelIcon(12, 12, [
    [5, 0, 2, 1, '#ff5c5c'], [5, 1, 2, 2, C], [2, 3, 8, 6, C], [1, 5, 1, 2, C], [10, 5, 1, 2, C],
    [4, 5, 1, 1, '#4fc3f7'], [7, 5, 1, 1, '#4fc3f7'], [4, 7, 4, 1, '#1a2332'], [3, 9, 6, 2, C],
  ]),
  gear: pixelIcon(12, 12, [
    [4, 0, 4, 2, C], [4, 10, 4, 2, C], [0, 4, 2, 4, C], [10, 4, 2, 4, C], [1, 1, 2, 2, C], [9, 1, 2, 2, C], [1, 9, 2, 2, C], [9, 9, 2, 2, C],
    [2, 3, 8, 6, C], [3, 2, 6, 8, C], [5, 4, 2, 4, null], [4, 5, 4, 2, null],
  ]),
  soundOn: pixelIcon(12, 12, [
    [1, 4, 2, 4, C], [3, 3, 1, 6, C], [4, 2, 1, 8, C], [5, 1, 1, 10, C], [7, 4, 1, 4, C], [9, 2, 1, 2, C], [10, 4, 1, 4, C], [9, 8, 1, 2, C],
  ]),
  soundOff: pixelIcon(12, 12, [
    [1, 4, 2, 4, C], [3, 3, 1, 6, C], [4, 2, 1, 8, C], [5, 1, 1, 10, C],
    [7, 4, 1, 1, C], [8, 5, 1, 1, C], [9, 6, 1, 1, C], [10, 7, 1, 1, C], [10, 4, 1, 1, C], [9, 5, 1, 1, C], [8, 6, 1, 1, C], [7, 7, 1, 1, C],
  ]),
  fullscreen: pixelIcon(12, 12, [
    [0, 0, 4, 2, C], [0, 0, 2, 4, C], [8, 0, 4, 2, C], [10, 0, 2, 4, C], [0, 10, 4, 2, C], [0, 8, 2, 4, C], [8, 10, 4, 2, C], [10, 8, 2, 4, C],
  ]),
  close: pixelIcon(12, 12, Array.from({ length: 10 }, (_, i) => [[i + 1, i + 1, 2, 1, C], [10 - i, i + 1, 2, 1, C]]).flat()),
  pause: pixelIcon(12, 12, [[2, 1, 3, 10, C], [7, 1, 3, 10, C]]),
  // A cine camera: the body with its lens cut out, the viewfinder on top and the hood to the right.
  camera: pixelIcon(12, 12, [[0, 3, 9, 7, C], [2, 1, 3, 2, C], [9, 4, 3, 5, C], [3, 5, 3, 3, null], [4, 6, 1, 1, C]]),
  play: pixelIcon(12, 12, [[3, 1, 2, 10, C], [5, 2, 1, 8, C], [6, 3, 1, 6, C], [7, 4, 1, 4, C], [8, 5, 1, 2, C]]),
  snakeHead: pixelIcon(14, 10, [
    [0, 3, 9, 6, '#2d2e35'], [1, 2, 7, 1, '#3d3e47'], [9, 4, 3, 5, '#2d2e35'], [1, 3, 7, 1, '#4a4b55'], [0, 8, 12, 1, '#1d1e22'],
    [5, 4, 2, 2, '#b04dff'], [5, 4, 1, 1, '#ffffff'], [11, 5, 1, 1, '#0e0e11'], [12, 7, 2, 1, '#ff4f73'], [13, 6, 1, 1, '#ff4f73'],
  ], { outline: '#0b0c10' }),
};

/** A 5 x 7 pixel font, just the letters the logo needs. */
const GLYPHS = {
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
};
const PALETTES = {
  steel: { top: '#ffffff', upper: '#eef3f8', lower: '#d3dde9', depth: '#7d8fa6', ink: '#1d2a3a' },
  gold: { top: '#fff3b0', upper: '#ffd84d', lower: '#f6ad17', depth: '#b86d05', ink: '#3a2200' },
};

/**
 * Chunky logo text: each font pixel drawn 2 x 2, a lighter top edge, two rows of extrusion below in a darker shade,
 * and an outline round the whole word, as an SVG.
 */
export function pixelText(text, paletteName = 'steel') {
  const p = PALETTES[paletteName] ?? PALETTES.steel, S = 2, gap = 1;
  const letters = [...text].map(ch => GLYPHS[ch]).filter(Boolean);
  const w = letters.length * 5 * S + (letters.length - 1) * gap * S, h = 7 * S;
  const rects = [];
  const filled = (gx, gy) => letters.some((g, i) => { const x0 = i * (5 + gap); const lx = gx - x0; return lx >= 0 && lx < 5 && g[gy]?.[lx] === '#'; });
  for (const depth of [2, 1]) letters.forEach((g, i) => g.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '#') rects.push([(i * (5 + gap) + x) * S, y * S + depth * S / 2 + depth, S, S, p.depth]);
  })));
  letters.forEach((g, i) => g.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '#') return;
    const gx = i * (5 + gap) + x, px = gx * S, py = y * S;
    rects.push([px, py, S, S, y < 3 ? p.upper : p.lower]);
    if (!filled(gx, y - 1)) rects.push([px, py, S, 1, p.top]);
  })));
  return pixelIcon(w, h + 4, rects, { outline: p.ink });
}
