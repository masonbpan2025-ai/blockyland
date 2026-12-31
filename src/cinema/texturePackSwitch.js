// A realistic resource pack tried on a film's structure page, with a switch back to the game's own textures (the user,
// 2026-12-22: "download this texture pack and apply to episode 3 structure.html and let me see its effect").
// Such a pack is more than new tiles: its ground and stone are patterns several blocks wide (OptiFine's connected
// textures), lit by relief (normal) maps. film/scripts/prepare-texture-pack.py turns an unpacked pack into:
//   pack.json    { title, tiles: [name...], layers: [{ name(s), w, h }...], columns }
//   tiles.png    the plain tiles, 64 px each, in the order of `tiles` (painted over a copy of the atlas)
//   color.png    the patterns, 256 px each, one a layer: w x h blocks wide in the world
//   relief.png   the same layers: normal x, y and the shade in the cracks
// build-inspectors.mjs --pack=<that folder> puts them inside the page. Nothing here runs in a film or in the game.
import * as T from 'three';
import { fillLeafHoles } from './claudeStage.js';

/** The atlas tiles a meshed world draws: name -> how many faces. */
export function tilesUsed(textures, chunkMeshes) {
  const grid = textures.atlasGridSize, names = new Map(), n = {};
  for (const [name, t] of Object.entries(textures.tileCoords)) names.set(`${t.col},${t.row}`, name);
  for (const meshes of chunkMeshes.values()) for (const m of meshes) {
    const uv = m.geometry.attributes.uv; if (!uv) continue;
    for (let i = 0; i + 3 < uv.count; i += 4) {
      const u = (uv.getX(i) + uv.getX(i + 2)) / 2, v = (uv.getY(i) + uv.getY(i + 2)) / 2;
      const name = names.get(`${Math.floor(u * grid)},${Math.floor((1 - v) * grid)}`) ?? '?'; n[name] = (n[name] ?? 0) + 1;
    }
  }
  return n;
}

const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`no ${src}`)); i.src = src; });

function arrayTexture(img, count, columns, srgb, anisotropy) {
  const S = 256, data = new Uint8Array(S * S * 4 * count), c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < count; i++) {
    g.clearRect(0, 0, S, S); g.drawImage(img, i % columns * S, Math.floor(i / columns) * S, S, S, 0, 0, S, S);
    data.set(g.getImageData(0, 0, S, S).data, i * S * S * 4);
  }
  const t = new T.DataArrayTexture(data, S, S, count);
  Object.assign(t, { format: T.RGBAFormat, type: T.UnsignedByteType, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace, needsUpdate: true });
  return t;
}

const VARY = '\nvarying vec3 vPackP;\nvarying vec3 vPackN;\n';
const FRAG = `${VARY}
uniform highp sampler2DArray packColor;
uniform highp sampler2DArray packRelief;
uniform sampler2D packCells;
uniform float packGrid;
uniform float packOn;
vec3 packNormal = vec3(0.0);
bool packHit = false;
`;
// the world's own axes place a pattern, so it runs on from block to block; s and t are its right and its down
const COLOR = `
if (packOn > 0.5) {
  vec4 cell = texelFetch(packCells, ivec2(floor(vMapUvC * packGrid)), 0) * 255.0;
  if (cell.r > 0.5) {
    vec3 a = abs(vPackN), sT, tT; vec2 st;
    if (a.y > a.x && a.y > a.z) { st = vPackP.xz; sT = vec3(1.0, 0.0, 0.0); tT = vec3(0.0, 0.0, 1.0); }
    else if (a.x > a.z) { st = vec2(vPackP.z, -vPackP.y); sT = vec3(0.0, 0.0, 1.0); tT = vec3(0.0, -1.0, 0.0); }
    else { st = vec2(vPackP.x, -vPackP.y); sT = vec3(1.0, 0.0, 0.0); tT = vec3(0.0, -1.0, 0.0); }
    vec3 at = vec3(st / cell.gb, floor(cell.r + 0.5) - 1.0);
    vec4 relief = texture(packRelief, at);
    vec2 n = relief.rg * 2.0 - 1.0;
    diffuseColor.rgb = diffuse * texture(packColor, at).rgb * relief.b;
    diffuseColor.a = opacity;
    packNormal = normalize(sT * n.x + tT * n.y + normalize(vPackN) * sqrt(max(0.05, 1.0 - dot(n, n))));
    packHit = true;
  }
}
`;

/** Paint the pack over the page's world. Returns { title, set(on), on }. */
export async function texturePackSwitch({ textures, renderer }, chunkMeshes, base = '/assets/texture-pack/') {
  const pack = await (await fetch(`${base}pack.json`)).json();
  const [tiles, color, relief] = await Promise.all(['tiles.png', 'color.png', 'relief.png'].map(f => image(base + f)));
  const own = [...chunkMeshes.values()].flat()[0].material.map, grid = textures.atlasGridSize, ts = textures.tileSize;
  // the plain tiles: a second atlas with the same mip chain meshWorld makes
  const c = document.createElement('canvas'); c.width = c.height = own.image.width; const g = c.getContext('2d'); g.drawImage(own.image, 0, 0);
  pack.tiles.forEach((name, i) => {
    const t = textures.tileCoords[name]; if (!t) return;
    g.clearRect(t.col * ts, t.row * ts, ts, ts); g.drawImage(tiles, i % pack.columns * 64, Math.floor(i / pack.columns) * 64, 64, 64, t.col * ts, t.row * ts, ts, ts);
  });
  const mipmaps = [c];
  for (let s = c.width / 2, tile = ts / 2; tile >= 1; s /= 2, tile /= 2) { const m = document.createElement('canvas'); m.width = m.height = s; m.getContext('2d').drawImage(mipmaps.at(-1), 0, 0, s, s); mipmaps.push(m); }
  fillLeafHoles(textures, mipmaps);
  const atlas = new T.CanvasTexture(c); Object.assign(atlas, { mipmaps, generateMipmaps: false, magFilter: own.magFilter, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace });
  // the patterns
  const cells = new Uint8Array(grid * grid * 4);
  pack.layers.forEach((l, i) => { for (const name of l.names) { const t = textures.tileCoords[name]; if (t) cells.set([i + 1, l.w, l.h, 255], ((grid - 1 - t.row) * grid + t.col) * 4); } });
  const cellTex = new T.DataTexture(cells, grid, grid); cellTex.needsUpdate = true;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const U = { packColor: { value: arrayTexture(color, pack.layers.length, pack.columns, true, aniso) }, packRelief: { value: arrayTexture(relief, pack.layers.length, pack.columns, false, aniso) }, packCells: { value: cellTex }, packGrid: { value: grid }, packOn: { value: 1 } };
  const mats = new Set([...chunkMeshes.values()].flat().map(m => m.material));
  for (const mat of mats) {
    if (!mat.userData.inTile) throw new Error('texturePackSwitch: the page must sample its atlas in the tile (Theater mode, sampleInTile)');
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = function (sh, r) {
      prev.call(this, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VARY)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPackP = (modelMatrix * vec4(position, 1.0)).xyz; vPackN = mat3(modelMatrix) * normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG)
        .replace('#include <color_fragment>', COLOR + '#include <color_fragment>')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (packHit) normal = normalize((viewMatrix * vec4(packNormal, 0.0)).xyz);');
    };
    mat.customProgramCacheKey = function () { return key.call(this) + '|pack'; };
    mat.needsUpdate = true;
  }
  const api = { title: pack.title, on: true, set(on) { api.on = on; U.packOn.value = on ? 1 : 0; for (const m of mats) m.map = on ? atlas : own; } };
  api.set(true);
  return api;
}
