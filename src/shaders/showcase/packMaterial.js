// A resource pack on the game's terrain materials: connected patterns several blocks wide, relief, height and shine, each
// tile at the pack's own size. The materials are patched ONCE, before any shader; a pack is switched on and off by
// setPack(), so a shader's own patch (which calls this one first) never goes stale. With no pack the materials compile to
// exactly the game's programs. What a shader may read is in ../README.md, "Texture packs".
import * as THREE from 'three';

export const WORLD = 1, SPRITE = 2, GLOWS = 4;
/** The colours the mesher multiplies into grey plants, by the pack's tint number: the pack brings its own, so ours are taken out. */
export const TINTS = [[1, 1, 1], [.48, .74, .31], [.35, .65, .22], [.48, .65, .3], [.32, .5, .35]];

/**
 * The table the shader looks a face up in: one entry an atlas tile, four 16-bit numbers: the first layer, the pattern's
 * width and height (w + 256 h), the flags and the tint (flags + 256 tint), and whether the pack has it.
 * @param {Record<string, {w:number,h:number,flags:number,tint:number}>} surfaces  in layer order
 */
export function packCells(surfaces, tileCoords, grid) {
  const cells = new Uint16Array(grid * grid * 4); let layer = 0;
  for (const [name, s] of Object.entries(surfaces)) {
    const t = tileCoords[`${name}.png`];
    if (t) cells.set([layer, s.w + s.h * 256, s.flags + s.tint * 256, 1], ((grid - 1 - t.row) * grid + t.col) * 4);
    layer += s.w * s.h;
  }
  return { cells, layers: layer };
}

// vPackUv says which tile a block has. Centroid: at a block's edge a multisampled picture reads a varying outside the face, which is the
// next tile of the atlas, and far off, where every pixel meets an edge, that draws rings on the ground.
// vPackQ is the place counted from near the camera, by whole repeats of every pattern: thousands of blocks out, the raw place has too few
// digits left for the difference between two pixels, and a wall close to the lens showed a weave.
const VARY = 'varying vec3 vPackP;\nvarying vec3 vPackQ;\nvarying vec3 vPackN;\ncentroid varying vec2 vPackUv;\n';
const HEAD = /* glsl */`
#define USE_BLOCK_PACK
${VARY}
uniform highp sampler2DArray packColorMap;   // the colour, and the holes in alpha
uniform highp sampler2DArray packReliefMap;  // the normal's x and y
uniform highp sampler2DArray packSurfaceMap; // the shade in the cracks, smoothness, F0 or the glow, and the height
uniform highp usampler2D packCells;
uniform float packGrid, packTexels, packInset;
bool packHit = false, packSprite = false;
vec3 packNormal = vec3(0.0, 1.0, 0.0), packT = vec3(1.0, 0.0, 0.0), packB = vec3(0.0, 0.0, 1.0);
float packAO = 1.0, packHeight = 1.0, packSmooth = 0.25, packF0 = 0.04, packMetal = 0.0, packEmissive = 0.0;
vec2 packSt = vec2(0.0), packDx = vec2(0.0), packDy = vec2(0.0);
float packLod = 0.0;
float packBase = 0.0; vec2 packWH = vec2(1.0); bool packRepeats = true;
const vec3 PACK_TINTS[5] = vec3[5](${TINTS.map(t => `vec3(${t.map(v => v.toFixed(2)).join(', ')})`).join(', ')});
// where a point of the pattern lies in the pictures: the place in its tile, and the tile's layer
vec3 packAt(vec2 st) {
  if (!packRepeats) return vec3(clamp(st, 0.0, 1.0), packBase);
  vec2 cell = floor(st), of = cell - packWH * floor(cell / packWH);
  return vec3(st - cell, packBase + of.y * packWH.x + of.x);
}
/** The height at a point of the pattern (0-1, 1 = the surface): cheap enough to march along. */
float packHeightAt(vec2 st) { return textureLod(packSurfaceMap, packAt(st), packLod).a; }
`;
// st runs to the right and down the picture, in blocks. A pattern is placed by the world's own axes.
const SAMPLE = /* glsl */`
vec4 packTexel = vec4(1.0);
{
  uvec4 cell = texelFetch(packCells, ivec2(floor(vPackUv * packGrid)), 0);
  vec3 dpx = dFdx(vPackQ), dpy = dFdy(vPackQ);
  vec2 dux = dFdx(vMapUv) * packGrid, duy = dFdy(vMapUv) * packGrid;
  if (cell.a != 0u && vFlame < 0.5) {
    packHit = true;
    uint flags = cell.b & 255u;
    packBase = float(cell.r); packWH = vec2(float(cell.g & 255u), float(cell.g >> 8u));
    packRepeats = (flags & ${WORLD}u) != 0u; packSprite = (flags & ${SPRITE}u) != 0u;
    vec3 N = normalize(vPackN), a = abs(N);
    if (packRepeats) {
      if (a.y > a.x && a.y > a.z) { packT = vec3(1.0, 0.0, 0.0); packB = vec3(0.0, 0.0, 1.0); }
      else if (a.x > a.z) { packT = vec3(0.0, 0.0, -sign(N.x)); packB = vec3(0.0, -1.0, 0.0); }
      else { packT = vec3(sign(N.z), 0.0, 0.0); packB = vec3(0.0, -1.0, 0.0); }
      packSt = vec2(dot(vPackQ, packT), dot(vPackQ, packB));
      packDx = vec2(dot(dpx, packT), dot(dpx, packB)); packDy = vec2(dot(dpy, packT), dot(dpy, packB));
    } else {
      vec2 f = (clamp(vMapUv * packGrid - floor(vPackUv * packGrid), 0.0, 1.0) - packInset) / (1.0 - 2.0 * packInset);
      packSt = vec2(f.x, 1.0 - f.y); packDx = vec2(dux.x, -dux.y); packDy = vec2(duy.x, -duy.y);
      float det = packDx.x * packDy.y - packDx.y * packDy.x;
      if (abs(det) > 1e-14) { packT = normalize((dpx * packDy.y - dpy * packDx.y) * sign(det) + 1e-9); packB = normalize((dpy * packDx.x - dpx * packDy.x) * sign(det) + 1e-9); }
    }
    packLod = max(0.0, 0.5 * log2(max(dot(packDx, packDx), dot(packDy, packDy)) * packTexels * packTexels + 1e-12));
/*pack_parallax*/
    vec3 at = packAt(packSt);
    packTexel = textureGrad(packColorMap, at, packDx, packDy);
    vec2 bend = textureGrad(packReliefMap, at, packDx, packDy).rg * (255.0 / 127.5) - (128.0 / 127.5);
    vec4 of = textureGrad(packSurfaceMap, at, packDx, packDy);
    // Far off, where a pixel covers a good part of a block, a tile cannot be averaged past its own edges and its specks line up in
    // rings: the ground goes over to the pattern's mean (its smallest mip).
    float far = packRepeats ? smoothstep(0.22, 0.9, max(length(packDx), length(packDy))) : 0.0;
    if (far > 0.0) {
      vec3 middle = vec3(0.5, 0.5, packBase); packTexel.rgb = mix(packTexel.rgb, textureLod(packColorMap, middle, 16.0).rgb, far);
      bend *= 1.0 - far; of = mix(of, textureLod(packSurfaceMap, middle, 16.0), far);
    }
    packTexel.rgb /= PACK_TINTS[int(cell.b >> 8u)];
    packAO = of.r; packSmooth = of.g; packHeight = of.a;
    if ((flags & ${GLOWS}u) != 0u) packEmissive = of.b;
    else { packMetal = step(0.6, of.b); /* metals are 230-255, all else under 60: a step at 229.5 let the packing's noise turn iron on and off, texel by texel */ packF0 = mix(max(of.b, 0.02), 0.9, packMetal); }
    packNormal = packSprite ? N : normalize(packT * bend.x + packB * bend.y + N * sqrt(max(0.04, 1.0 - dot(bend, bend))));
/*pack_surface*/
  }
}
`;

/** Patch one of the game's terrain materials. `state` is shared by all of them: { on, uniforms }. */
export function patchPackMaterial(material, state) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey;
  material.onBeforeCompile = function (sh, renderer) {
    before.call(this, sh, renderer);
    // always, pack or not: going back to a program it already has, three.js keeps the uniforms of the last compile
    Object.assign(sh.uniforms, state.uniforms);
    if (!state.on) return;
    const swap = (stage, from, to) => { if (!sh[stage].includes(from)) throw new Error(`packMaterial: no "${from}" in the ${stage}`); sh[stage] = sh[stage].replace(from, () => to); };
    swap('vertexShader', '#include <common>', `#include <common>\n#define USE_BLOCK_PACK\n${VARY}`);
    swap('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvPackUv = vMapUv; vPackP = (modelMatrix * vec4(position, 1.0)).xyz; vPackQ = vPackP - floor(cameraPosition / 240.0) * 240.0; vPackN = mat3(modelMatrix) * normal;');
    swap('fragmentShader', '#include <common>', `#include <common>\n${HEAD}`);
    swap('fragmentShader', 'vec4 sampledDiffuseColor = sampleBlockAtlas( vMapUv );', `${SAMPLE}vec4 sampledDiffuseColor = packHit ? packTexel : sampleBlockAtlas( vMapUv );`);
    swap('fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (packHit && !packSprite) normal = normalize((viewMatrix * vec4(packNormal, 0.0)).xyz) * faceDirection;');
    swap('fragmentShader', '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (packHit) totalEmissiveRadiance += diffuseColor.rgb * packEmissive;');
    swap('fragmentShader', '#include <aomap_fragment>', '#include <aomap_fragment>\nif (packHit) reflectedLight.indirectDiffuse *= packAO; /*pack_ao*/');
  };
  material.customProgramCacheKey = function () { return `${key.call(this)}${state.on ? '|pack-v4' : ''}`; };
  return material;
}

function arrayTexture(map, size, layers, format, srgb, anisotropy) {
  const t = new THREE.CompressedArrayTexture(map, size, size, layers, format, THREE.UnsignedByteType);
  Object.assign(t, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: false, anisotropy, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, needsUpdate: true });
  return t;
}

/** The pack side of one stage's terrain: patches its materials, and lays a decoded pack on them or takes it off. */
export class PackMaterials {
  /** `materials`: the game's four terrain materials, or a list of one's own (src/cinema/filmLook.js adds its to an empty one). */
  constructor(textures, renderer, materials = [textures.opaqueMaterial, textures.transparentMaterial, textures.cutoutMaterial, textures.lightMaterial]) {
    this.textures = textures; this.renderer = renderer; this.pack = null;
    const none = { value: null };
    this.state = { on: false, uniforms: { packColorMap: { ...none }, packReliefMap: { ...none }, packSurfaceMap: { ...none }, packCells: { ...none }, packGrid: { value: textures.atlasGridSize }, packTexels: { value: 1 }, packInset: { value: .5 / textures.tileSize } } };
    this.materials = [];
    for (const m of materials) this.add(m);
  }
  add(material) { patchPackMaterial(material, this.state); this.materials.push(material); return material; }
  /** `pack` from packLoader.js ({ size, surfaces, formats, colour, relief, surface }) or null for the game's own. Call the shader's materialsChanged() after. */
  setPack(pack) {
    const u = this.state.uniforms;
    for (const k of ['packColorMap', 'packReliefMap', 'packSurfaceMap', 'packCells']) { u[k].value?.dispose(); u[k].value = null; }
    this.pack = pack; this.bytes = 0;
    if (pack) {
      const { cells, layers } = packCells(pack.surfaces, this.textures.tileCoords, this.textures.atlasGridSize), grid = this.textures.atlasGridSize;
      const aniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
      for (const [k, name, srgb] of [['packColorMap', 'colour', true], ['packReliefMap', 'relief', false], ['packSurfaceMap', 'surface', false]]) {
        u[k].value = arrayTexture(pack[name], pack.size, layers, pack.formats[name], srgb, aniso);
        for (const m of pack[name]) this.bytes += m.data.byteLength;
        this.renderer.initTexture(u[k].value);
      }
      const table = new THREE.DataTexture(cells, grid, grid, THREE.RGBAIntegerFormat, THREE.UnsignedShortType);
      Object.assign(table, { internalFormat: 'RGBA16UI', magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false, needsUpdate: true });
      u.packCells.value = table; u.packTexels.value = pack.size;
    }
    this.state.on = Boolean(pack);
    for (const m of this.materials) m.needsUpdate = true;
  }
  dispose() { this.setPack(null); }
}
