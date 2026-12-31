// Every texture of Blocky Breaker, painted pixel by pixel on 16x16 canvases: no image files.

import * as THREE from 'three';
import { BITMAPS } from './icons.js';

const N = 16;

function noise(seed) {
  let a = seed * 7919 + 13;
  return () => { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x7fffffff; };
}

/** A texture whose pixel (x, y), y down, is `at(x, y, random)`: a CSS colour, or null for clear. */
function pixels(seed, at) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const g = canvas.getContext('2d'), random = noise(seed);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const color = at(x, y, random);
    if (color) { g.fillStyle = color; g.fillRect(x, y, 1, 1); }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
const edge = (x, y, d = 0) => x === d || y === d || x === N - 1 - d || y === N - 1 - d;
const inside = (x, y, d) => x >= d && y >= d && x < N - d && y < N - d;

const STONE = ['#7d7d7d', '#747474', '#868686', '#7f7f7f', '#6c6c6c'];
const DIRT = ['#866043', '#79553a', '#966c4a', '#6b4a32', '#8d6747'];
const GRASS = ['#6fae45', '#5f9c3a', '#7dbd50', '#68a63f'];

/** Specks of ore: small clusters at fixed places on stone. */
const ORE_SPOTS = [[3, 3], [4, 3], [3, 4], [10, 2], [11, 2], [11, 3], [7, 7], [8, 7], [8, 8], [7, 8], [2, 11], [3, 11], [3, 12], [12, 10], [12, 11], [13, 11], [8, 13], [9, 13]];
const ore = (seed, colors) => pixels(seed, (x, y, r) => {
  const v = r();
  return ORE_SPOTS.some(([a, b]) => a === x && b === y) ? pick(colors, v) : pick(STONE, v);
});

/** A polished mineral block: light top-left rim, dark bottom-right rim, slanting sheen. */
const mineral = (seed, colors, light, dark) => pixels(seed, (x, y, r) => {
  const v = r();
  if (x === 0 || y === 0) return light;
  if (x === N - 1 || y === N - 1) return dark;
  return (x + y) % 9 < 2 ? light : pick(colors, v);
});

const LETTERS = { T: ['###', '.#.', '.#.', '.#.', '.#.'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'] };
function tntSide() {
  const label = new Set();
  let left = 2;
  for (const letter of ['T', 'N', 'T']) {
    LETTERS[letter].forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') label.add(`${left + x},${y + 5}`); }));
    left += LETTERS[letter][0].length + 1;
  }
  return pixels(31, (x, y, r) => {
    const v = r();
    if (y >= 4 && y <= 10) return label.has(`${x},${y}`) ? '#1c1c1c' : pick(['#ececec', '#dcdcdc'], v);
    return x % 4 === 3 ? '#8f1f12' : pick(['#db3a22', '#c8301b', '#e54a30'], v);
  });
}

const glass = (seed, [r, g, b]) => pixels(seed, (x, y) => {
  if (edge(x, y)) return `rgba(${r},${g},${b},0.95)`;
  if (edge(x, y, 1)) return `rgba(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)},0.7)`;
  const shine = (x + y === 8 || x + y === 9 || x + y === 22) && inside(x, y, 3);
  return shine ? 'rgba(255,255,255,0.8)' : `rgba(${r},${g},${b},0.42)`;
});

function brickPattern(seed, mortar, colors) {
  return pixels(seed, (x, y, r) => {
    const v = r(), row = Math.floor(y / 4);
    return y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7 ? mortar : pick(colors, v);
  });
}

/** Block kind to its texture, or to `{ side, top, bottom }`. */
export function blockTextures() {
  const dirt = pixels(2, (x, y, r) => pick(DIRT, r()));
  return {
    dirt,
    grass: {
      side: pixels(3, (x, y, r) => { const v = r(); return y < 3 + ((x * 5) % 7 < 3 ? 1 : 0) ? pick(GRASS, v) : pick(DIRT, v); }),
      top: pixels(4, (x, y, r) => pick(GRASS, r())), bottom: dirt,
    },
    stone: pixels(5, (x, y, r) => pick(STONE, r())),
    cobble: pixels(6, (x, y, r) => {
      const v = r(), a = (x + (y > 7 ? 3 : 0)) % 8, b = y % 8;
      return a === 0 || b === 0 ? '#4c4f4f' : a === 1 || b === 1 ? '#9aa09f' : pick(['#7b8180', '#6d7271', '#878d8c'], v);
    }),
    bricks: brickPattern(7, '#b9aca0', ['#96483a', '#a4513f', '#87402f', '#ad5b48']),
    iron_ore: ore(8, ['#d8af93', '#e8c4a8', '#c49a7c']),
    diamond_ore: ore(9, ['#5decf5', '#a8fbff', '#2fc4cf']),
    diamond: mineral(10, ['#62e6e0', '#4fd3cf', '#75f0ea'], '#c9fffb', '#2aa6a4'),
    gold: mineral(11, ['#f9d849', '#f3c62f', '#fde36a'], '#fff6b8', '#c08a12'),
    emerald: pixels(12, (x, y) => { const d = Math.min(x, y, N - 1 - x, N - 1 - y); return ['#1a9a48', '#5cf08f', '#22b455', '#8dffb4', '#25c25c', '#25c25c', '#5cf08f', '#c4ffd8'][d]; }),
    redstone: pixels(13, (x, y, r) => { const v = r(); return edge(x, y) ? '#6e0c05' : pick(['#a81508', '#c41c0c', '#e62a16', '#8c1006', '#ff5a3c'], v); }),
    lapis: mineral(14, ['#2a56c0', '#2349a8', '#3466d6'], '#6e9bff', '#152f78'),
    magma: pixels(15, (x, y, r) => {
      const v = r(), crack = (x * 3 + y * 5) % 11 < 2 || (x * 7 - y * 3 + 48) % 13 < 2;
      return crack ? pick(['#ffb02e', '#ff7a14', '#ffd75a'], v) : pick(['#5a1c0c', '#471407', '#742811'], v);
    }),
    tnt: { side: tntSide(), top: pixels(32, (x, y, r) => { const v = r(), d = Math.hypot(x - 7.5, y - 7.5); return d < 2 ? '#1c1c1c' : d < 4 ? '#d8d0c0' : pick(['#db3a22', '#b52a17', '#e54a30'], v); }) },
    obsidian: pixels(16, (x, y, r) => pick(['#0f0a18', '#1a1228', '#140d20', '#2d1f47', '#0b0712', '#43306a'], r())),
    glass_red: glass(20, [224, 71, 76]),
    glass_orange: glass(21, [240, 138, 50]),
    glass_yellow: glass(22, [242, 218, 69]),
    glass_green: glass(23, [126, 210, 63]),
    glass_blue: glass(24, [74, 128, 240]),
    glass_purple: glass(25, [176, 84, 232]),
    bone: pixels(17, (x, y, r) => { const v = r(); return y === N - 1 ? '#b8ad8c' : pick(['#e8dfc2', '#ddd3b3', '#f2ebd4'], v); }),
    eye: pixels(18, (x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d < 3 ? '#fffbe0' : d < 6 ? '#ffd84a' : '#ff9a1f'; }),
  };
}

export const stoneBrickTexture = () => brickPattern(40, '#3d434c', ['#6b727c', '#626973', '#747c87', '#5a616b']);
export const plateTexture = () => pixels(41, (x, y, r) => { const v = r(); return edge(x, y) ? '#c4c4c4' : pick(['#f4f4f4', '#ffffff', '#e8e8e8'], v); });
export const cloudTexture = () => pixels(42, (x, y, r) => pick(['#ffffff', '#f2f6ff'], r()));

/** Cracks over a damaged block: a few for a little damage, more for a lot. */
export function crackTexture(heavy) {
  const cells = new Set(), random = noise(heavy ? 91 : 77);
  for (let line = 0; line < (heavy ? 8 : 4); line++) {
    let x = 7, y = 8;
    const dx = random() < 0.5 ? -1 : 1, dy = random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 14; i++) { cells.add(`${x},${y}`); if (random() < 0.55) x += dx; else y += dy; }
  }
  return pixels(1, (x, y) => (cells.has(`${x},${y}`) ? 'rgba(8,6,10,0.85)' : null));
}

/** A power-up cube's face: its picture in a bright frame. */
export function powerTexture(name, color) {
  const css = `#${color.toString(16).padStart(6, '0')}`, map = BITMAPS[name];
  return pixels(50, (x, y) => {
    if (edge(x, y) || edge(x, y, 1)) return css;
    return map[y - 3]?.[x - 3] === '#' ? '#ffffff' : '#141a2a';
  });
}

/** The sky: bands of colour from `top` to `bottom`. */
export function skyTexture(top, bottom) {
  const a = new THREE.Color(top), b = new THREE.Color(bottom), c = new THREE.Color();
  const texture = pixels(60, (x, y) => `#${c.copy(a).lerp(b, y / (N - 1)).getHexString()}`);
  texture.magFilter = THREE.LinearFilter;
  return texture;
}
