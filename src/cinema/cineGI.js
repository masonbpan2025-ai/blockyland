// Voxel bounce light for film sets: light that comes back off sunlit ground and walls, and sky light that does not
// reach under overhangs or into caves. Baked once per set (and per sun) on the CPU, from the blocks themselves.
//
// For every air cell of a box around the set, rays go out in fixed directions through the voxels. A ray that escapes
// sees the sky; a ray that meets a block face picks up the light that face gives off: its colour (the average of its
// texture) times the sun on it (if the sun reaches it) and the sky on it. Each cell keeps two summaries, one for the
// rays going up and one for those going down:
//   rgb  the irradiance arriving from that half of the sphere: the bounce
//   a    how much of the sky that half sees (cosine-weighted): the sky's visibility
// In the shader (applyGI), a surface reads the cell in front of it and blends the two halves by its normal, so a floor
// gets light from above, a ceiling from below and a wall half of each, like three's hemisphere light, which the sky
// visibility now dims where the sky is hidden. Light blocks and point lights are not included.
import * as T from 'three';

/** n directions spread evenly over the sphere (a Fibonacci lattice), the same for every cell, so the bake is stable. */
export function sphereDirections(n) {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963229728653;
    return [r * Math.cos(a), y, r * Math.sin(a)];
  });
}

/**
 * The bake, free of WebGL. grid: { min: [x, y, z] (world block of cell 0), size: [nx, ny, nz], opacity(x, y, z) → 0
 * (air) .. 1 (solid block), albedo(x, y, z, face) → [r, g, b] linear (face 0..5 = +x −x +y −y +z −z) }.
 * light: { sun: [x, y, z] toward the sun, sunE: [r, g, b] irradiance of a face square to it, skyE: [r, g, b] for an
 * upward face under open sky, groundE: [r, g, b] for a downward one (three's hemisphere light colours × intensity) }.
 * Returns { min, size, upper, lower } (Float32Array, 4 per cell, x fastest).
 */
export function bakeVoxelGI(grid, light, { rays = 48, maxDistance = 24 } = {}) {
  const [nx, ny, nz] = grid.size, [x0, y0, z0] = grid.min, cells = nx * ny * nz;
  const at = (x, y, z) => x + nx * (y + ny * z);
  const inside = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz;
  // the set, copied once: opacity per cell
  const opacity = new Float32Array(cells);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) opacity[at(x, y, z)] = grid.opacity(x + x0, y + y0, z + z0);
  const dirs = sphereDirections(rays);

  // March from a point along d; calls hit(cell, face, weight) for what absorbs the ray, returns what gets through.
  function march(px, py, pz, d, hit) {
    const dx = d[0], dy = d[1], dz = d[2];
    let x = Math.floor(px), y = Math.floor(py), z = Math.floor(pz), through = 1;
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const ddx = dx ? Math.abs(1 / dx) : Infinity, ddy = dy ? Math.abs(1 / dy) : Infinity, ddz = dz ? Math.abs(1 / dz) : Infinity;
    let tx = dx ? (dx > 0 ? x + 1 - px : px - x) * ddx : Infinity, ty = dy ? (dy > 0 ? y + 1 - py : py - y) * ddy : Infinity, tz = dz ? (dz > 0 ? z + 1 - pz : pz - z) * ddz : Infinity;
    for (;;) {
      let k;
      if (tx < ty && tx < tz) { if (tx > maxDistance) break; x += sx; tx += ddx; k = 0; }
      else if (ty < tz) { if (ty > maxDistance) break; y += sy; ty += ddy; k = 1; }
      else { if (tz > maxDistance) break; z += sz; tz += ddz; k = 2; }
      if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) break; // out of the set: open sky
      const c = x + nx * (y + ny * z), o = opacity[c];
      if (o > 0) { // entered through its face against the step: −x when stepping +x, and so on
        if (hit) hit(c, k * 2 + ((k === 0 ? sx : k === 1 ? sy : sz) > 0 ? 1 : 0), through * o);
        through *= 1 - o; if (through < .02) break;
      }
    }
    return through;
  }

  // 1. sky visibility of every air cell, upper and lower halves
  const visUp = new Float32Array(cells), visDown = new Float32Array(cells);
  let upW = 0, downW = 0; for (const d of dirs) { if (d[1] > 0) upW += d[1]; else downW -= d[1]; }
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const c = at(x, y, z); if (opacity[c] >= 1) continue;
    let up = 0, down = 0;
    for (const d of dirs) { const sky = march(x + .5, y + .5, z + .5, d); if (d[1] > 0) up += sky * d[1]; else down -= sky * d[1]; }
    visUp[c] = up / upW; visDown[c] = down / downW;
  }

  // 2. the light each block face gives off: albedo × (sun if it reaches the face + the sky the face sees)
  const NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const exitance = new Float32Array(cells * 18), known = new Uint8Array(cells * 6); // (cell, face) → r, g, b
  const sun = light.sun, sunLen = Math.hypot(...sun), L = sun.map(v => v / sunLen);
  function faceLight(cell, face) {
    const key = cell * 6 + face;
    if (known[key]) return key * 3;
    known[key] = 1;
    const x = cell % nx, y = Math.floor(cell / nx) % ny, z = Math.floor(cell / (nx * ny)), n = NORMALS[face];
    const ax = x + n[0], ay = y + n[1], az = z + n[2], front = inside(ax, ay, az) ? at(ax, ay, az) : -1;
    const cosSun = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    let sunVis = 0;
    if (cosSun > 0) sunVis = march(x + .5 + n[0] * .501, y + .5 + n[1] * .501, z + .5 + n[2] * .501, L);
    const skyVis = front < 0 ? 1 : (n[1] >= 0 ? visUp[front] : visDown[front]), w = n[1] * .5 + .5;
    const albedo = grid.albedo(x + x0, y + y0, z + z0, face);
    for (let k = 0; k < 3; k++) exitance[key * 3 + k] = albedo[k] * (light.sunE[k] * Math.max(0, cosSun) * sunVis + (light.groundE[k] + (light.skyE[k] - light.groundE[k]) * w) * skyVis);
    return key * 3;
  }

  // 3. gather the bounce: each half of the sphere, cosine-weighted about ±y
  const upper = new Float32Array(cells * 4), lower = new Float32Array(cells * 4), sum = [0, 0, 0];
  let rayCos = 0;
  const gather = (cell, face, w) => { const e = faceLight(cell, face), k = w * rayCos; sum[0] += exitance[e] * k; sum[1] += exitance[e + 1] * k; sum[2] += exitance[e + 2] * k; };
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const c = at(x, y, z); if (opacity[c] >= 1) continue;
    for (const [out, half] of [[upper, 1], [lower, -1]]) {
      sum[0] = sum[1] = sum[2] = 0; let weight = 0;
      for (const d of dirs) {
        const cos = d[1] * half; if (cos <= 0) continue;
        weight += cos;
        rayCos = cos; march(x + .5, y + .5, z + .5, d, gather);
      }
      out[c * 4] = sum[0] / weight; out[c * 4 + 1] = sum[1] / weight; out[c * 4 + 2] = sum[2] / weight;
      out[c * 4 + 3] = half > 0 ? visUp[c] : visDown[c];
    }
  }

  // 4. solid cells take the mean of their air neighbours, so the filtered lookup does not bleed darkness out of walls
  for (const out of [upper, lower]) {
    const src = Float32Array.from(out);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const c = at(x, y, z); if (opacity[c] < 1) continue;
      let n = 0; const m = [0, 0, 0, 0];
      for (const [dx, dy, dz] of NORMALS) {
        const X = x + dx, Y = y + dy, Z = z + dz; if (!inside(X, Y, Z) || opacity[at(X, Y, Z)] >= 1) continue;
        const o = at(X, Y, Z) * 4; for (let k = 0; k < 4; k++) m[k] += src[o + k]; n++;
      }
      if (n) for (let k = 0; k < 4; k++) out[c * 4 + k] = m[k] / n;
    }
  }
  return { min: grid.min, size: grid.size, upper, lower };
}

// ------------------------------------------------------------------ the set's blocks
const FOLIAGE_TINT = { grass_block_top: [0x91, 0xbd, 0x59], oak_leaves: [0x77, 0xab, 0x2f], birch_leaves: [0x80, 0xa7, 0x55], spruce_leaves: [0x61, 0x99, 0x61], grass: [0x91, 0xbd, 0x59], short_grass: [0x91, 0xbd, 0x59] };
const toLinear = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const FACES = ['east', 'west', 'top', 'bottom', 'south', 'north']; // +x −x +y −y +z −z

/**
 * Bake the bounce light of a stage (createStage) from its blocks and a look's light, over the box min..max (blocks,
 * inclusive). Returns the GI for applyGI.
 */
export function bakeStageGI(stage, { min, max, look, rays, maxDistance }, { BLOCKS, BLOCK_DEFS }) {
  const { world, textures } = stage;
  const atlas = textures.atlasCanvas, ink = atlas.getContext('2d', { willReadFrequently: true }), cache = new Map();
  function tileColour(blockId, face) {
    const key = blockId * 8 + face; if (cache.has(key)) return cache.get(key);
    const tile = textures.getFaceUVs(blockId, FACES[face]), name = Object.entries(textures.tileCoords).find(([, t]) => t === tile)?.[0]?.replace(/\.\w+$/, '');
    const px = ink.getImageData(tile.col * textures.tileSize, tile.row * textures.tileSize, textures.tileSize, textures.tileSize).data;
    const sum = [0, 0, 0]; let n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 100) { for (let k = 0; k < 3; k++) sum[k] += toLinear(px[i + k] / 255); n++; }
    const tint = FOLIAGE_TINT[name], c = sum.map((s, k) => (n ? s / n : .5) * (tint ? toLinear(tint[k] / 255) : 1));
    cache.set(key, c); return c;
  }
  const defOf = id => BLOCK_DEFS[id] ?? {};
  const grid = {
    min, size: [max[0] - min[0] + 1, max[1] - min[1] + 1, max[2] - min[2] + 1],
    opacity(x, y, z) { const id = world.getVoxel(x, y, z); if (!id || id === BLOCKS.AIR) return 0; const d = defOf(id); return d.transparent ? (d.solid === false ? 0 : .55) : d.solid === false ? 0 : 1; },
    albedo(x, y, z, face) { return tileColour(world.getVoxel(x, y, z), face); },
  };
  const lin = (hex, i) => new T.Color(hex).multiplyScalar(i).toArray();
  const light = { sun: look.sun, sunE: lin(look.sunColor, look.sunI), skyE: lin(look.hemiSky, look.hemiI), groundE: lin(look.hemiGround, look.hemiI) };
  return bakeVoxelGI(grid, light, { rays, maxDistance });
}

// ------------------------------------------------------------------ the shader side
function volume(data, [nx, ny, nz]) {
  const half = new Uint16Array(data.length); for (let i = 0; i < data.length; i++) half[i] = T.DataUtils.toHalfFloat(data[i]);
  const tex = new T.Data3DTexture(half, nx, ny, nz);
  Object.assign(tex, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true });
  tex.wrapS = tex.wrapT = tex.wrapR = T.ClampToEdgeWrapping;
  return tex;
}

/**
 * Light every lit material in the scene with the baked GI: sky light dimmed where the sky is hidden (sky, 0..1) plus
 * the bounce (bounce, a multiplier). Call once the scene holds everything (actors, props, cloth). Returns the uniforms.
 */
export function applyGI(scene, gi, { sky = 1, bounce = 1 } = {}) {
  const uniforms = {
    giUpper: { value: volume(gi.upper, gi.size) }, giLower: { value: volume(gi.lower, gi.size) },
    giOrigin: { value: new T.Vector3(...gi.min) }, giSize: { value: new T.Vector3(...gi.size) }, giSky: { value: sky }, giBounce: { value: bounce },
  };
  const done = new Set();
  scene.traverse(o => {
    for (const m of [o.material].flat()) {
      if (!m || done.has(m) || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) continue;
      done.add(m);
      const before = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = (shader, renderer) => {
        before?.call(m, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGIWorld;').replace('#include <project_vertex>', `#include <project_vertex>
          vec4 giW = vec4(transformed, 1.0);
          #ifdef USE_BATCHING
            giW = batchingMatrix * giW;
          #endif
          #ifdef USE_INSTANCING
            giW = instanceMatrix * giW;
          #endif
          vGIWorld = (modelMatrix * giW).xyz;`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vGIWorld;
          uniform highp sampler3D giUpper, giLower; uniform vec3 giOrigin, giSize; uniform float giSky, giBounce;`).replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
          {
            vec3 giN = inverseTransformDirection(geometryNormal, viewMatrix);
            vec3 giUVW = (vGIWorld + giN * 0.5 - giOrigin) / giSize;
            if (all(greaterThan(giUVW, vec3(0.0))) && all(lessThan(giUVW, vec3(1.0)))) {
              vec4 up = texture(giUpper, giUVW), lo = texture(giLower, giUVW);
              float w = giN.y * 0.5 + 0.5;
              irradiance *= mix(1.0, mix(lo.a, up.a, w), giSky);
              irradiance += mix(lo.rgb, up.rgb, w) * giBounce;
            }
          }`);
      };
      m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|cineGI';
      m.needsUpdate = true;
    }
  });
  return uniforms;
}
