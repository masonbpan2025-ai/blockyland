// A crowd's flush clothing layers (src/cinema/cineCrowd.js spreadLayers, LAYER_GAP): a layer flush with the one under it, or a millimetre or two over it, must stand clear of it in every copy.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { modelCrowd, LAYER_GAP } from '../src/cinema/cineCrowd.js';
import { setDepthStep } from '../src/outfitLayers.js';

const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
/** The z of the front faces (normal +z) of a crowd made from a body and a tunic front that lies in the body's own front plane. */
function fronts(step, { material = {}, over = 0, width = .6 } = {}) {
  const was = globalThis.document; globalThis.document = { createElement: () => ({ width: 8, height: 8, getContext: () => ctx }) };
  try {
    const man = new T.Group(), scene = new T.Scene(); scene.add(man);
    const box = (w, d, color, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, w, d), new T.MeshStandardMaterial({ color, ...material })); m.position.z = z; man.add(m); return m; };
    box(1, .5, 0x884422); const tunic = box(width, .1, 0x2244aa, .2 + over); if (step) setDepthStep(tunic, step);
    const crowd = modelCrowd(scene, man, 2), z = new Set();
    for (const p of crowd.parts) { const P = p.im.geometry.attributes.position, N = p.im.geometry.attributes.normal; for (let i = 0; i < P.count; i++) if (N.getZ(i) > .99) z.add(+(P.getZ(i) + p.local.elements[14]).toFixed(5)); }
    return { z: [...z].sort((a, b) => a - b), steps: crowd.parts.map(p => p.im.userData.depthStep) };
  } finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; }
}

describe('modelCrowd clothing layers', () => {
  const gapOf = z => z[z.length - 1] - z[0];
  it('two layers in one plane stand LAYER_GAP apart', () => { for (const k of [-1, -3]) { const { z } = fronts(k); assert.equal(z.length, 2); assert.ok(Math.abs(gapOf(z) - LAYER_GAP) < 1e-4, String(z)); } });
  it('a sleeve 1.8 mm over the arm is moved out to LAYER_GAP', () => { const { z } = fronts(0, { over: .0018 }); assert.ok(Math.abs(gapOf(z) - LAYER_GAP) < 1e-4, String(z)); });
  it('layers already apart are left as they are', () => { const { z } = fronts(0, { over: .02 }); assert.ok(Math.abs(gapOf(z) - .02) < 1e-4, String(z)); });
  it('a part that is not merged (a glow) keeps its depth step and stands clear too', () => { const { z, steps } = fronts(-2, { material: { emissive: 0xffaa00, emissiveIntensity: 1 } }); assert.ok(steps.includes(-2)); assert.ok(Math.abs(gapOf(z) - LAYER_GAP) < 1e-4, String(z)); });
});
