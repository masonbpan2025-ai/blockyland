// Surface maps for block textures, made from the game's own texture atlas when a film loads: a normal map (the
// cobblestone's mortar sits lower than its stones, a plank's grain catches the light) and roughness and metalness maps
// (iron and gold blocks shine, ice and glass are smooth, dirt is matt). This is what PBR resource packs (LabPBR) ship
// as extra textures; here they are derived, so no texture files are added.
//
// Heights come from brightness (light texels stand proud, dark ones sink, the usual rule for block art). Every tile is
// treated as wrapping onto itself, so no tile's slopes are read from its neighbour in the atlas.
import * as T from 'three';

const lum = (d, i) => (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255;

/**
 * A tangent-space normal map (RGBA bytes, the usual 0.5 + 0.5·n encoding, +x along u, +y along v, i.e. up the image)
 * for an atlas of `tile`-pixel tiles. `strength` scales the slopes.
 */
export function normalMapPixels(rgba, width, height, tile, strength = 2.5) {
  const out = new Uint8ClampedArray(width * height * 4);
  // a see-through texel (a hole in a leaf) takes the height of the texel being lit, so a hole's edge is not a cliff
  let here = 0;
  const h = (x, y) => { const i = (y * width + x) * 4; return rgba[i + 3] > 0 ? lum(rgba, i) : here; };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4, tx = x - x % tile, ty = y - y % tile;
    const wx = dx => tx + (x - tx + dx + tile) % tile, wy = dy => ty + (y - ty + dy + tile) % tile;
    let nx = 0, ny = 0, nz = 1;
    if (rgba[i + 3] > 0) {
      here = lum(rgba, i);
      const dhdx = (h(wx(1), y) - h(wx(-1), y)) / 2, dhdy = (h(x, wy(1)) - h(x, wy(-1))) / 2; // image y runs down
      nx = -strength * dhdx; ny = strength * dhdy; const len = Math.hypot(nx, ny, 1); nx /= len; ny /= len; nz = 1 / len;
    }
    out[i] = Math.round((nx * .5 + .5) * 255); out[i + 1] = Math.round((ny * .5 + .5) * 255); out[i + 2] = Math.round((nz * .5 + .5) * 255); out[i + 3] = 255;
  }
  return out;
}

// roughness and metalness by texture name: [pattern, roughness, metalness]
// (metals stop at 0.55: with no environment map to reflect, a fully metallic face would render nearly black)
const FINISH = [[/^(iron|gold|copper|exposed_copper|netherite|chain)/, .32, .55], [/^(ice|packed_ice|blue_ice|glass|.*_glass|water|honey|slime)/, .12, 0],
  [/^(diamond|emerald|lapis|amethyst|quartz|polished|smooth_quartz|calcite|prismarine|obsidian|crying_obsidian)/, .38, 0],
  [/^(stone_bricks|smooth_stone|terracotta|.*_concrete$)/, .7, 0], [/(planks|log|wood)/, .78, 0]];
export const surfaceFinish = name => { for (const [re, r, m] of FINISH) if (re.test(name)) return { roughness: r, metalness: m }; return { roughness: .92, metalness: 0 }; };

/**
 * An occlusion-roughness-metalness map (three's convention: G roughness, B metalness) for the atlas, from each tile's
 * finish; brighter texels of a tile are a little smoother (worn stone, polished faces).
 */
export function finishMapPixels(rgba, width, height, tiles) {
  const out = new Uint8ClampedArray(width * height * 4).fill(255);
  for (const { x0, y0, size, name } of tiles) {
    const { roughness, metalness } = surfaceFinish(name);
    for (let y = y0; y < y0 + size; y++) for (let x = x0; x < x0 + size; x++) {
      const i = (y * width + x) * 4, r = Math.min(1, Math.max(.05, roughness + (.45 - lum(rgba, i)) * .12));
      out[i + 1] = Math.round(r * 255); out[i + 2] = Math.round(metalness * 255);
    }
  }
  return out;
}

function canvasTexture(pixels, width, height, tile) {
  const c = document.createElement('canvas'); c.width = width; c.height = height; c.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
  // mipmaps that stop at one texel per tile, as the atlas's own do, so no level blends two tiles
  const mipmaps = [c];
  for (let size = width / 2, t = tile / 2; t >= 1; size /= 2, t /= 2) {
    const m = document.createElement('canvas'); m.width = m.height = size; const g = m.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(mipmaps.at(-1), 0, 0, size, size); mipmaps.push(m);
  }
  return Object.assign(new T.CanvasTexture(c), { mipmaps, generateMipmaps: false, magFilter: T.NearestFilter, minFilter: T.NearestMipmapLinearFilter, colorSpace: T.NoColorSpace });
}

/** { normalMap, finishMap } textures for a TextureManager's atlas. */
export function atlasSurfaceMaps(textures, { strength = 2.5 } = {}) {
  const atlas = textures.atlasCanvas, { width, height } = atlas, tile = textures.tileSize;
  const rgba = atlas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  const tiles = Object.entries(textures.tileCoords).map(([name, t]) => ({ x0: t.col * tile, y0: t.row * tile, size: tile, name: name.replace(/\.\w+$/, '') }));
  return { normalMap: canvasTexture(normalMapPixels(rgba, width, height, tile, strength), width, height, tile), finishMap: canvasTexture(finishMapPixels(rgba, width, height, tiles), width, height, tile) };
}

/**
 * The block material with its surface maps: { pbr: false } keeps three's Lambert (matt) and adds the normal map;
 * { pbr: true } makes it a MeshStandardMaterial with roughness and metalness as well.
 */
export function surfacedMaterial(material, maps, { pbr = false, normalScale = .8 } = {}) {
  if (material.userData.filmLook) return material; // the films' look has the pack's own relief and shine (filmLook.js)
  if (!pbr) { const m = material.clone(); m.normalMap = maps.normalMap; m.normalScale = new T.Vector2(normalScale, normalScale); return m; }
  return new T.MeshStandardMaterial({
    map: material.map, vertexColors: material.vertexColors, side: material.side, alphaTest: material.alphaTest, transparent: material.transparent,
    normalMap: maps.normalMap, normalScale: new T.Vector2(normalScale, normalScale), roughnessMap: maps.finishMap, metalnessMap: maps.finishMap, roughness: 1, metalness: 1,
  });
}
