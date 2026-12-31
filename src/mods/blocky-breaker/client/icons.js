// Pixel pictures for the power-ups and the HUD, as 9x9 bitmaps: used on the falling cubes and, as SVG, in the page.

export const BITMAPS = Object.freeze({
  heart: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  bolt: ['....####.', '...####..', '..####...', '.######..', '....###..', '...###...', '..###....', '.##......', '.#.......'],
  fire: ['....#....', '...##....', '...###.#.', '.#.####..', '.#######.', '.###.###.', '.##...##.', '.###..##.', '..#####..'],
  wide: ['.........', '..#...#..', '.##...##.', '#########', '#########', '#########', '.##...##.', '..#...#..', '.........'],
  slow: ['...###...', '....#....', '...###...', '...#.#...', '..#...#..', '.#######.', '.#######.', '.#######.', '..#####..'],
  multi: ['.....##..', '....####.', '....####.', '.....##..', '.##......', '####..##.', '####.####', '.##..####', '......##.'],
});

/** The bitmap as an SVG, in the current text colour. */
export function iconSvg(name) {
  const cells = BITMAPS[name].flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [`M${x} ${y}h1v1h-1z`] : [])));
  return `<svg viewBox="0 0 9 9" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="${cells.join('')}"/></svg>`;
}
