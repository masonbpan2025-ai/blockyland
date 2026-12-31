// Puts the shader's light into the game's own materials, and takes it out again. Nothing of the game's is replaced: a
// material keeps its patches (wind, flames, mipmaps, a page's texture pack), ours is laid over them, and off is off.
import * as THREE from 'three';
import * as GLSL from './glsl.js';

const MARK = '/*opus*/';
/** Replace one piece of a program, or say which was missing: a renamed chunk must fail loudly, not draw black. */
function swap(source, from, to) { if (!source.includes(from)) throw new Error(`opus shader: no "${from.slice(0, 60)}" in this program`); return source.replace(from, () => to); }

/** The defines a set of switches gives, in one string (also the program's cache key). */
export function definesFor(on, { leaf = false } = {}) {
  const d = [];
  if (leaf) d.push('OP_LEAF');
  if (on.volume) d.push('OP_VOLUME');
  if (on.relief && !leaf) d.push('OP_RELIEF');
  if (on.gloss && !leaf) d.push('OP_GLOSS');
  if (on.gloss && on.mirror && !leaf) d.push(`OP_MIRROR ${on.mirror}`);
  if (on.wet) d.push('OP_WET');
  if (on.cloudshade) d.push('OP_CLOUDSHADE');
  if (on.parallax && !leaf) d.push(`OP_PARALLAX ${on.parallax}`);
  if (on.parallax && on.packShade && !leaf) d.push(`OP_PACK_SHADE ${on.packShade}`);
  return d.map(x => `#define ${x}\n`).join('');
}

/** `lights`: a film's own fires and lamps, kept beside ours (src/cinema/filmLook.js); the game gives none. */
export function patchTerrain(shader, defines, uniforms, { lights = '' } = {}) {
  if (shader.fragmentShader.includes(MARK)) return;
  Object.assign(shader.uniforms, uniforms);
  let v = shader.vertexShader, f = shader.fragmentShader;
  v = swap(v, 'void main() {', `${GLSL.TERRAIN_VERTEX_HEAD}void main() {`);
  v = swap(v, '#include <project_vertex>', `#include <project_vertex>${GLSL.WORLD_VERTEX}`);
  f = swap(f, 'void main() {', `${MARK}\n${defines}${GLSL.TERRAIN_HEAD}void main() {`);
  // The lamps, the sun and the fill of three.js are not worked out at all: ours take their place.
  ['lights_lambert_fragment', 'lights_fragment_begin', 'lights_fragment_maps', 'lights_fragment_end'].forEach((chunk, i) => { f = swap(f, `#include <${chunk}>`, i ? '' : lights); });
  f = swap(f, 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', GLSL.TERRAIN_LIGHT);
  f = swap(f, '#include <fog_fragment>', '/*op_fog*/');
  if (f.includes('/*pack_parallax*/')) f = f.replace('/*pack_parallax*/', () => GLSL.PACK_PARALLAX);
  shader.vertexShader = v; shader.fragmentShader = f;
}

export function patchFigure(shader, uniforms) {
  if (shader.fragmentShader.includes(MARK)) return;
  const v = shader.vertexShader, f = shader.fragmentShader;
  if (!v.includes('#include <project_vertex>') || !f.includes('#include <lights_fragment_end>') || !f.includes('void main() {') || !v.includes('void main() {')) return; // not a material we know: left as it is
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = v.replace('void main() {', `${GLSL.FIGURE_VERTEX_HEAD}void main() {`).replace('#include <project_vertex>', `#include <project_vertex>${GLSL.FIGURE_VERTEX}`);
  shader.fragmentShader = f.replace('void main() {', `${MARK}\n${GLSL.FIGURE_HEAD}void main() {`).replace('#include <lights_fragment_end>', `${GLSL.FIGURE_LIGHT}#include <lights_fragment_end>`);
}

/** Patches over a material's own `onBeforeCompile`, remembered so that each can be put back exactly. */
export class Patches {
  constructor(renderer = null) { this.held = new Map(); this.renderer = renderer; this.tables = new WeakMap(); }
  /** `patch(shader)` runs after what the material had; `key()` names the program it makes. */
  add(material, patch, key) {
    const old = this.held.get(material);
    if (old && material.onBeforeCompile === old.compile) { material.needsUpdate = true; return; }
    const own = Object.prototype.hasOwnProperty.call(material, 'onBeforeCompile'), ownKey = Object.prototype.hasOwnProperty.call(material, 'customProgramCacheKey');
    const before = material.onBeforeCompile, beforeKey = material.customProgramCacheKey;
    const compile = function (shader, renderer) { before.call(this, shader, renderer); patch(shader); };
    // The key of a material that has none is its patch's source: ours would be the same text for all, so theirs is asked for.
    const cacheKey = function () { const mine = this.onBeforeCompile; this.onBeforeCompile = before; try { return `${beforeKey.call(this)}|opus|${key()}`; } finally { this.onBeforeCompile = mine; } };
    material.onBeforeCompile = compile; material.customProgramCacheKey = cacheKey; material.needsUpdate = true;
    const gone = () => this.held.delete(material); material.addEventListener?.('dispose', gone);
    // three.js keeps every program a material has had, but only the uniforms of the one it compiled last: a program that comes
    // back from its cache would find another shader's table and none of our textures. So each table goes with its program.
    const props = this.renderer?.properties?.get?.(material), theirs = props?.uniforms, ours = this.tables.get(material); if (props && ours) props.uniforms = ours;
    this.held.set(material, { own, ownKey, before, beforeKey, compile, cacheKey, gone, theirs });
  }
  has(material) { const p = this.held.get(material); return Boolean(p && p.compile === material.onBeforeCompile); }
  refresh() { for (const m of this.held.keys()) m.needsUpdate = true; }
  /** Put one back. If somebody else has patched over us since, theirs stays (and calls through to us, a no-op when off). */
  remove(material) {
    const p = this.held.get(material); if (!p) return; this.held.delete(material); material.removeEventListener?.('dispose', p.gone);
    if (material.onBeforeCompile === p.compile) { if (p.own) material.onBeforeCompile = p.before; else delete material.onBeforeCompile; }
    if (material.customProgramCacheKey === p.cacheKey) { if (p.ownKey) material.customProgramCacheKey = p.beforeKey; else delete material.customProgramCacheKey; }
    const props = this.renderer?.properties?.get?.(material);
    if (props?.uniforms && props.uniforms !== p.theirs && 'opVol' in props.uniforms) { this.tables.set(material, props.uniforms); if (p.theirs) props.uniforms = p.theirs; }
    material.needsUpdate = true;
  }
  clear() { for (const m of [...this.held.keys()]) this.remove(m); }
}

/** The water keeps its material, its vertex shader and its uniforms; only the surface's program is exchanged. */
export class WaterSwap {
  constructor() { this.saved = null; }
  put(material, defines, uniforms) {
    if (!material) return;
    if (this.saved?.material !== material) { this.restore(); this.saved = { material, fragment: material.fragmentShader, added: Object.keys(uniforms).filter(k => !(k in material.uniforms)) }; }
    for (const k of this.saved.added) material.uniforms[k] = uniforms[k];
    material.fragmentShader = defines + GLSL.WATER_FRAGMENT; material.needsUpdate = true;
  }
  restore() { const s = this.saved; if (!s) return; this.saved = null; s.material.fragmentShader = s.fragment; for (const k of s.added) delete s.material.uniforms[k]; s.material.needsUpdate = true; }
}

export function quadMaterial(fragmentShader, uniforms, { rays = false, blend = false } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: rays ? GLSL.RAY_VERTEX : GLSL.QUAD_VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...(blend ? { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } : { blending: THREE.NoBlending }) });
}
