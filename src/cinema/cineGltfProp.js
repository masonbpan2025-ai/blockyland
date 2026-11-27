// Blockbench / glTF 2.0 prop & skeletal animation loader for deterministic cinema rendering (GLTFLoader + AnimationMixer.setTime).
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

if (typeof globalThis.ProgressEvent === 'undefined') {
  globalThis.ProgressEvent = class ProgressEvent { constructor(type) { this.type = type; } };
}

const loader = new GLTFLoader();

/**
 * Load a glTF/GLB asset (URL string or preloaded JSON/ArrayBuffer) and wire shadows, pixelated textures
 * (for Blockbench crisp texels), and deterministic animation scrubbing via mixer.setTime(t).
 */
export async function loadGltfProp(scene, source, {
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  pixelated = true,
  clip = 0,
  loop = true,
  speed = 1,
} = {}) {
  const gltf = typeof source === 'string'
    ? await loader.loadAsync(source)
    : await loader.parseAsync(typeof source === 'object' && !(source instanceof ArrayBuffer) ? JSON.stringify(source) : source, '');

  const root = gltf.scene ?? gltf.scenes[0];
  root.position.set(...position);
  root.rotation.set(...rotation);
  root.scale.setScalar(scale);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (pixelated && m?.map) {
          m.map.magFilter = T.NearestFilter;
          m.map.minFilter = T.NearestFilter;
          m.map.needsUpdate = true;
        }
      }
    }
  });

  if (scene) scene.add(root);

  const mixer = new T.AnimationMixer(root);
  const animations = gltf.animations ?? [];
  const targetClip = typeof clip === 'string' ? T.AnimationClip.findByName(animations, clip) : animations[clip];
  let action = null;
  if (targetClip) {
    action = mixer.clipAction(targetClip);
    action.setLoop(loop ? T.LoopRepeat : T.LoopOnce, Infinity);
    action.clampWhenFinished = !loop;
    action.play();
  }

  /** Deterministically pose the asset at film time `t` (safe for non-linear scrubs and comic/frame rendering). */
  function update(t) {
    if (!targetClip || !action) return;
    const dur = targetClip.duration || 1;
    const localT = loop ? (((t * speed) % dur) + dur) % dur : Math.max(0, Math.min(dur, t * speed));
    action.time = localT;
    mixer.update(0);
    root.updateMatrixWorld(true);
  }

  function findBone(name) {
    return root.getObjectByName(name) ?? null;
  }

  return { root, gltf, mixer, action, animations, update, findBone };
}

// Helper to base64-encode a binary ArrayBuffer portably in both Node and browser
function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
}

function appendBoxMesh(posArr, normArr, idxArr, [sx, sy, sz], [cx, cy, cz]) {
  const geom = new T.BoxGeometry(sx, sy, sz);
  geom.translate(cx, cy, cz);
  const nonIdx = geom;
  const p = nonIdx.attributes.position.array, n = nonIdx.attributes.normal.array, idx = nonIdx.index.array;
  const baseV = posArr.length / 3;
  for (let i = 0; i < p.length; i++) { posArr.push(p[i]); normArr.push(n[i]); }
  for (let i = 0; i < idx.length; i++) idxArr.push(baseV + idx[i]);
  geom.dispose();
}

/**
 * Build a genuine multi-node animated glTF 2.0 JSON (readable directly by Three's GLTFLoader):
 * an articulated Blockbench-style Golden Siege Ballista + Banner Arm with a repeating launch/windup animation.
 * Includes a named "LeverGrip" child node so an ironFigure warrior can lock onto it cleanly with `ikR`/`ikL`!
 */
export function createSampleAnimatedGltf() {
  const baseP = [], baseN = [], baseI = [];
  // Oak chassis + side rails
  appendBoxMesh(baseP, baseN, baseI, [1.5, .28, 2.0], [0, .42, 0]);
  appendBoxMesh(baseP, baseN, baseI, [.22, .65, .22], [-.6, .62, -.8]);
  appendBoxMesh(baseP, baseN, baseI, [.22, .65, .22], [.6, .62, -.8]);
  appendBoxMesh(baseP, baseN, baseI, [.22, .45, 2.1], [-.6, .24, 0]);
  appendBoxMesh(baseP, baseN, baseI, [.22, .45, 2.1], [.6, .24, 0]);

  const armP = [], armN = [], armI = [];
  // Throwing/aiming torsion arm + golden crossbar + side handle grip
  appendBoxMesh(armP, armN, armI, [.18, 1.5, .18], [0, .75, 0]);
  appendBoxMesh(armP, armN, armI, [1.5, .14, .18], [0, 1.35, -.05]); // bow crossbar
  appendBoxMesh(armP, armN, armI, [.45, .12, .12], [.8, .6, .4]);    // side crank arm

  // Times & rotation quaternions (about X) for a smooth 2.0 s torsion pull -> snap launch loop
  const times = new Float32Array([0.0, 0.9, 1.2, 1.6, 2.0]);
  const angles = [0.22, -0.58, 0.42, 0.25, 0.22];
  const quats = new Float32Array(times.length * 4);
  const q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0);
  angles.forEach((ang, i) => {
    q.setFromAxisAngle(ax, ang);
    quats[i * 4] = q.x; quats[i * 4 + 1] = q.y; quats[i * 4 + 2] = q.z; quats[i * 4 + 3] = q.w;
  });

  // Pack geometry + animation into one clean data-URI buffer
  const bPosF = new Float32Array(baseP), bNormF = new Float32Array(baseN), bIdxU = new Uint16Array(baseI);
  const aPosF = new Float32Array(armP), aNormF = new Float32Array(armN), aIdxU = new Uint16Array(armI);

  const chunks = [bPosF, bNormF, bIdxU, aPosF, aNormF, aIdxU, times, quats];
  const offsets = [];
  let totalBytes = 0;
  for (const ch of chunks) {
    totalBytes = Math.ceil(totalBytes / 4) * 4;
    offsets.push({ offset: totalBytes, len: ch.byteLength });
    totalBytes += ch.byteLength;
  }
  const merged = new ArrayBuffer(totalBytes);
  const u8 = new Uint8Array(merged);
  chunks.forEach((ch, i) => u8.set(new Uint8Array(ch.buffer, ch.byteOffset, ch.byteLength), offsets[i].offset));

  const minMax = arr => {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < arr.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], arr[i + k]); max[k] = Math.max(max[k], arr[i + k]); }
    return { min, max };
  };
  const bMM = minMax(bPosF), aMM = minMax(aPosF);

  return {
    asset: { version: '2.0', generator: 'Blockyland-cineGltfProp' },
    scene: 0,
    scenes: [{ name: 'SiegeBallista', nodes: [0] }],
    nodes: [
      { name: 'Base', mesh: 0, children: [1] },
      { name: 'LaunchArm', mesh: 1, translation: [0, 0.56, 0.1], children: [2] },
      { name: 'LeverGrip', translation: [0.95, 0.6, 0.4] },
    ],
    meshes: [
      { primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] },
      { primitives: [{ attributes: { POSITION: 3, NORMAL: 4 }, indices: 5, material: 1 }] },
    ],
    materials: [
      { name: 'OakTimber', pbrMetallicRoughness: { baseColorFactor: [0.42, 0.26, 0.14, 1], roughnessFactor: 0.85, metallicFactor: 0.0 } },
      { name: 'GildedBronze', pbrMetallicRoughness: { baseColorFactor: [0.85, 0.68, 0.22, 1], roughnessFactor: 0.35, metallicFactor: 0.78 } },
    ],
    animations: [{
      name: 'LaunchCycle',
      channels: [{ sampler: 0, target: { node: 1, path: 'rotation' } }],
      samplers: [{ input: 6, output: 7, interpolation: 'LINEAR' }],
    }],
    bufferViews: [
      { buffer: 0, byteOffset: offsets[0].offset, byteLength: offsets[0].len, target: 34962 },
      { buffer: 0, byteOffset: offsets[1].offset, byteLength: offsets[1].len, target: 34962 },
      { buffer: 0, byteOffset: offsets[2].offset, byteLength: offsets[2].len, target: 34963 },
      { buffer: 0, byteOffset: offsets[3].offset, byteLength: offsets[3].len, target: 34962 },
      { buffer: 0, byteOffset: offsets[4].offset, byteLength: offsets[4].len, target: 34962 },
      { buffer: 0, byteOffset: offsets[5].offset, byteLength: offsets[5].len, target: 34963 },
      { buffer: 0, byteOffset: offsets[6].offset, byteLength: offsets[6].len },
      { buffer: 0, byteOffset: offsets[7].offset, byteLength: offsets[7].len },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: bPosF.length / 3, type: 'VEC3', min: bMM.min, max: bMM.max },
      { bufferView: 1, componentType: 5126, count: bNormF.length / 3, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, count: bIdxU.length, type: 'SCALAR' },
      { bufferView: 3, componentType: 5126, count: aPosF.length / 3, type: 'VEC3', min: aMM.min, max: aMM.max },
      { bufferView: 4, componentType: 5126, count: aNormF.length / 3, type: 'VEC3' },
      { bufferView: 5, componentType: 5123, count: aIdxU.length, type: 'SCALAR' },
      { bufferView: 6, componentType: 5126, count: times.length, type: 'SCALAR', min: [0], max: [2.0] },
      { bufferView: 7, componentType: 5126, count: times.length, type: 'VEC4' },
    ],
    buffers: [{ byteLength: totalBytes, uri: `data:application/octet-stream;base64,${toBase64(merged)}` }],
  };
}
