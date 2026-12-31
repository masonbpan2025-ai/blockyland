// The two small pictures the shader reads instead of working noise out for every pixel: a texture read costs a fraction
// of a hashed noise, and its mipmaps calm what is far away, so nothing shimmers. Made once, in a few dozen milliseconds.
import * as THREE from 'three';

function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Smooth noise that repeats every `cells`, several octaves of it, into `out` as 0-1. */
function clouds(size, cells, octaves, rand) {
  const out = new Float32Array(size * size); let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++, cells *= 2, amp *= .52) {
    const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = rand(); total += amp;
    for (let y = 0; y < size; y++) { const v = y * cells / size, j = Math.floor(v), fy = v - j, wy = fy * fy * (3 - 2 * fy), a = j % cells * cells, b = (j + 1) % cells * cells;
      for (let x = 0; x < size; x++) { const u = x * cells / size, i = Math.floor(u), fx = u - i, wx = fx * fx * (3 - 2 * fx), i1 = (i + 1) % cells;
        out[y * size + x] += amp * ((g[a + i] * (1 - wx) + g[a + i1] * wx) * (1 - wy) + (g[b + i] * (1 - wx) + g[b + i1] * wx) * wy); } }
  }
  let lo = Infinity, hi = -Infinity; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo); return out;
}

/** The net of bright lines sunlight draws through waves: how near a point is to the border between two cells. */
function net(size, cells, rand) {
  const px = [], py = [], out = new Float32Array(size * size); for (let i = 0; i < cells * cells; i++) { px.push(rand()); py.push(rand()); }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x * cells / size, v = y * cells / size, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const k = (j + dj + cells) % cells * cells + (i + di + cells) % cells, dx = i + di + px[k] - u, dy = j + dj + py[k] - v, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const e = Math.max(0, 1 - (b - a) * 2.6); out[y * size + x] = e * e; }
  return out;
}

/** r, g: two cloud noises, b: the net, a: a fine even noise. Tiles without a seam. */
export function noisePixels(size = 256) {
  const rand = random(20261222), r = clouds(size, 4, 6, rand), g = clouds(size, 8, 5, rand), b = net(size, 14, rand), a = clouds(size, 32, 3, rand), out = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) { out[i * 4] = r[i] * 255; out[i * 4 + 1] = g[i] * 255; out[i * 4 + 2] = b[i] * 255; out[i * 4 + 3] = a[i] * 255; } return out;
}

/** r, g: the slope of a sea of crossing waves, b: its height. A sum of sines whose wavelengths fit the picture, so it tiles. */
export function wavePixels(size = 256) {
  const rand = random(7), TABLE = 4096, sine = new Float32Array(TABLE); for (let i = 0; i < TABLE; i++) sine[i] = Math.sin(i / TABLE * Math.PI * 2);
  const h = new Float32Array(size * size), sx = new Float32Array(size * size), sy = new Float32Array(size * size);
  for (let n = 0; n < 40; n++) {
    const k = 2 + Math.pow(rand(), 1.7) * 26, turn = (rand() - .5) * 2.5 + (n % 5 === 0 ? 1.9 : 0), kx = Math.round(Math.cos(turn) * k), ky = Math.round(Math.sin(turn) * k), len = Math.hypot(kx, ky); if (len < 1.5) continue;
    const amp = Math.pow(len, -1.35), phase = Math.floor(rand() * TABLE), step = TABLE / size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const p = ((kx * x + ky * y) * step + phase) & (TABLE - 1), i = y * size + x, c = sine[(p + TABLE / 4) & (TABLE - 1)] * amp; h[i] += sine[p] * amp; sx[i] += c * kx; sy[i] += c * ky; }
  }
  let m = 0, mh = 0; for (let i = 0; i < h.length; i++) { m = Math.max(m, Math.abs(sx[i]), Math.abs(sy[i])); mh = Math.max(mh, Math.abs(h[i])); }
  const out = new Uint8Array(size * size * 4); for (let i = 0; i < h.length; i++) { out[i * 4] = 127.5 + sx[i] / m * 127; out[i * 4 + 1] = 127.5 + sy[i] / m * 127; out[i * 4 + 2] = 127.5 + h[i] / mh * 127; out[i * 4 + 3] = 255; } return out;
}

export function repeating(pixels, size = 256, anisotropy = 1) {
  const t = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy, needsUpdate: true });
  return t;
}

// What each of the game's own pictures is made of. The game's textures say nothing of shine, so the shader reads it from
// the picture's name, one small number a tile: [how smooth, how much it mirrors face on, metal or not].
const STUFF = [
  [/^(iron_block|iron_door|iron_trapdoor|heavy_core|anvil|chain|hopper|cauldron|iron_bars)/, .70, .55, 1], [/^(gold_block|bell|raw_gold)/, .82, .80, 1], [/^netherite_block/, .62, .42, 1],
  [/^(waxed_)?oxidized/, .28, .06, 0], [/^(waxed_)?weathered/, .36, .12, 0], [/copper/, .60, .60, 1],
  [/^(diamond_block|emerald_block)/, .92, .17, 0], [/^(lapis_block|redstone_block|amethyst|budding)/, .72, .09, 0], [/ice/, .90, .06, 0], [/glass/, .95, .08, 0], [/obsidian/, .84, .08, 0],
  [/glazed/, .85, .07, 0], [/^(polished|smooth_quartz|quartz|smooth_stone|chiseled_quartz|purpur|sea_lantern)/, .66, .06, 0], [/(prismarine|slime|honey)/, .62, .06, 0],
  [/(tiles|_bricks|bricks|deepslate|blackstone|basalt|tuff|andesite|diorite|granite)/, .36, .045, 0], [/(concrete(?!_powder)|terracotta|cut_|chiseled)/, .30, .04, 0],
  [/(planks|bookshelf|barrel|crafting|chest|door|loom|composter|lectern|fence|furnace|smoker|dispenser|dropper|observer|piston)/, .30, .04, 0], [/(cobble|stone|ore)/, .22, .04, 0],
  [/(leaves|melon|pumpkin|cactus|moss)/, .30, .04, 0], [/(snow)/, .24, .03, 0], [/mud/, .45, .04, 0],
];
export function stuffOf(name) { const n = name.replace(/\.(png|svg)$/, ''); for (const [test, smooth, mirror, metal] of STUFF) if (test.test(n)) return [smooth, mirror, metal]; return [.08, .035, 0]; }
/** One pixel an atlas tile. */
export function stuffPixels(tileCoords, grid) {
  const out = new Uint8Array(grid * grid * 4); for (let i = 0; i < grid * grid; i++) out.set([20, 9, 0, 255], i * 4);
  for (const [name, t] of Object.entries(tileCoords || {})) { const [s, f, m] = stuffOf(name); if (t.row < grid && t.col < grid) out.set([s * 255, f * 255, m * 255, /glass/.test(name) ? 128 : 255], ((grid - 1 - t.row) * grid + t.col) * 4); }
  return out;
}
