// Blocky Snake's picture, drawn by the engine.
//
// The arena is real Blockyland terrain: the checkered grass, the stone-brick wall, the dirt patches, bushes and oak
// trees outside are blocks written into the engine's authored chunks and meshed by its own mesher (the same path as
// engine/voxelCampaign.js), so they carry the game's textures, ambient occlusion and terrain shadows. The checker is
// the grass block's own texture, tinted light and dark per tile in the chunk mesh's vertex colours, as the engine
// already tints grass by biome. The snake, the apple and the particles are small voxel models of this package, lit
// by the same sun. The camera looks straight down and frames the whole enclosure above and below the HUD.
//
// Everything this module changes on the shared engine (lights, fog, sky colour, shadow settings, the visibility of
// the base game's objects, the chunk meshes) is put back by dispose().

import * as THREE from 'three';
import { BLOCKS, BLOCK_DEFS } from '../../../blocks.js';
import { VIEWS, viewPose } from './cameraRig.js';

/** The arena floor is this block layer; the snake moves on its top face. */
export const FLOOR_Y = 20;
export const SURFACE_Y = FLOOR_Y + 1;
export const WALL_HEIGHT = 2;
/** Blocks of scenery around the wall, enough to fill any window shape around the framed enclosure. */
export const BORDER = 28;
/** The checker, as tints of the grass block's grey texture (the mesher's own grass tint is 0.48, 0.74, 0.31). */
// Worked back from the Google Snake greens (#aad751 and #8ccb3f-ish) through the grey texture and this sun.
export const CHECKER = Object.freeze({ light: [0.9, 1.52, 0.18], dark: [0.52, 1.14, 0.1] });
const GRASS_TINT_G = 0.74;
const CHUNK_SLOTS = ['opaqueMesh', 'transparentMesh', 'waterMesh', 'lightMesh'];

const block = name => BLOCKS[name] ?? null;

/** A small seeded random for scenery, so a board always gets the same trees. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(x, z, salt = 0) {
  let n = Math.imul(x + 374761393 + salt * 668265263, 2246822519) ^ Math.imul(z - 1013904223, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
/** Smooth value noise in [0, 1], for dirt patches. */
function valueNoise(x, z, scale, salt) {
  const fx = x / scale, fz = z / scale, x0 = Math.floor(fx), z0 = Math.floor(fz), tx = fx - x0, tz = fz - z0;
  const s = t => t * t * (3 - 2 * t), a = hash2(x0, z0, salt), b = hash2(x0 + 1, z0, salt), c = hash2(x0, z0 + 1, salt), d = hash2(x0 + 1, z0 + 1, salt);
  return (a + (b - a) * s(tx)) * (1 - s(tz)) + (c + (d - c) * s(tx)) * s(tz);
}

/**
 * The blocks of the arena and its surroundings, as [x, y, z, blockId] entries. Pure: no engine needed, so a test can
 * check that the wall is closed and that nothing outside stands on the board.
 */
export function arenaBlocks(width, height, seed = 1) {
  const out = [], rand = seeded(seed ^ 0x51a4e);
  const GRASS = block('GRASS'), DIRT = block('DIRT'), BRICKS = block('STONE_BRICKS');
  const COARSE = block('COARSE_DIRT') ?? DIRT, PODZOL = block('PODZOL') ?? DIRT, PATH = block('DIRT_PATH') ?? DIRT;
  const LOG = block('OAK_LOG'), LEAVES = block('OAK_LEAVES'), AZALEA = block('AZALEA_LEAVES') ?? LEAVES;
  const MOSS = block('MOSS_BLOCK') ?? GRASS;
  const minX = -BORDER, maxX = width - 1 + BORDER, minZ = -BORDER, maxZ = height - 1 + BORDER;
  // Distance (in blocks) from the wall's outer face; the wall ring itself is x = -1 or width, z = -1 or height.
  const outside = (x, z) => Math.max(-1 - x, x - width, -1 - z, z - height);
  const inArena = (x, z) => x >= 0 && z >= 0 && x < width && z < height;
  const isWall = (x, z) => !inArena(x, z) && x >= -1 && z >= -1 && x <= width && z <= height;
  const tall = new Map(); // x,z -> taken by a tree or bush
  for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) {
    out.push([x, FLOOR_Y - 2, z, DIRT], [x, FLOOR_Y - 1, z, DIRT]);
    if (inArena(x, z)) { out.push([x, FLOOR_Y, z, GRASS]); continue; }
    if (isWall(x, z)) { for (let y = FLOOR_Y; y <= FLOOR_Y + WALL_HEIGHT; y++) out.push([x, y, z, BRICKS]); continue; }
    const d = outside(x, z);
    let top = GRASS;
    if (d >= 3) {
      const n = valueNoise(x, z, 7, seed);
      if (n > 0.74) top = hash2(x, z, 3) < 0.5 ? COARSE : DIRT;
      else if (n > 0.7) top = PODZOL;
      else if (n < 0.06) top = PATH;
    }
    out.push([x, FLOOR_Y, z, top]);
  }
  // Oak trees on a jittered grid, far enough out that no leaf overhangs the wall.
  const step = 6;
  for (let gx = minX + 2; gx <= maxX - 2; gx += step) for (let gz = minZ + 2; gz <= maxZ - 2; gz += step) {
    const x = gx + Math.floor(rand() * (step - 2)), z = gz + Math.floor(rand() * (step - 2));
    const d = outside(x, z);
    if (d < 5 || rand() < (d < 9 ? 0.45 : 0.2)) continue;
    const trunk = 4 + Math.floor(rand() * 2);
    for (let y = 1; y <= trunk; y++) out.push([x, FLOOR_Y + y, z, LOG]);
    tall.set(`${x},${z}`, true);
    const crown = FLOOR_Y + trunk;
    for (let dy = -1; dy <= 2; dy++) {
      const r = dy <= 0 ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (dx === 0 && dz === 0 && dy <= 0) continue; // the trunk
        const corner = Math.abs(dx) === r && Math.abs(dz) === r;
        if (corner && (dy === 2 || rand() < 0.55)) continue;
        if (dy === 2 && r === 1 && corner) continue;
        out.push([x + dx, crown + dy, z + dz, LEAVES]);
        tall.set(`${x + dx},${z + dz}`, true);
      }
    }
  }
  // Bushes, and moss among the grass. (No flowers or tall grass: cross-shaped plants read as dark X marks from straight above.)
  for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) {
    const d = outside(x, z);
    if (d < 1 || tall.has(`${x},${z}`)) continue;
    const r = hash2(x, z, 11);
    if (d >= 3 && r < 0.03) {
      const leaves = hash2(x, z, 12) < 0.35 ? AZALEA : LEAVES;
      out.push([x, FLOOR_Y + 1, z, leaves]);
      if (hash2(x, z, 13) < 0.5) out.push([x + 1, FLOOR_Y + 1, z, leaves]);
      if (hash2(x, z, 14) < 0.35) out.push([x, FLOOR_Y + 2, z, leaves]);
      tall.set(`${x},${z}`, true); tall.set(`${x + 1},${z}`, true);
    } else if (d >= 3 && r < 0.05) out.push([x, FLOOR_Y, z, MOSS]);
  }
  return out.filter(([, , , id]) => Number.isInteger(id));
}

/** Pixel art on a canvas, as a crisp texture. */
function pixelTexture(size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  paint(g, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function shade(hex, amount) {
  const c = new THREE.Color(hex);
  return `#${c.offsetHSL(0, 0, amount).getHexString()}`;
}
/** A 16-pixel charcoal block face, with a bevel when `bevel` is set (the snake's scales seen from above). */
function charcoalFace(seed, bevel) {
  const r = seeded(seed);
  return pixelTexture(16, (g, n) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let base = 0x2d2e35;
      if (bevel) {
        const edge = Math.min(x, y, n - 1 - x, n - 1 - y);
        if (edge === 0) base = 0x17171b;
        else if (edge === 1) base = (x <= 1 || y <= 1) ? 0x4a4b55 : 0x202126;
        else if (edge >= 4 && edge <= 4) base = 0x34353d;
      } else if (y >= n - 3) base = 0x202126;
      g.fillStyle = shade(base, (r() - 0.5) * 0.05);
      g.fillRect(x, y, 1, 1);
    }
  });
}

/**
 * Merge a list of voxels into one geometry with vertex colours, leaving out faces between neighbours.
 * `voxels` is [[x, y, z, colour], ...] on an integer grid; `unit` is the size of one voxel.
 */
export function voxelGeometry(voxels, unit, center = [0, 0, 0]) {
  const filled = new Set(voxels.map(([x, y, z]) => `${x},${y},${z}`));
  const positions = [], normals = [], colors = [], indices = [];
  const faces = [
    { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], light: 0.86 },
    { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], light: 0.86 },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], light: 1 },
    { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], light: 0.6 },
    { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], light: 0.92 },
    { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], light: 0.92 },
  ];
  const color = new THREE.Color();
  for (const [x, y, z, hex] of voxels) {
    color.set(hex);
    for (const face of faces) {
      if (filled.has(`${x + face.n[0]},${y + face.n[1]},${z + face.n[2]}`)) continue;
      const base = positions.length / 3;
      for (const [cx, cy, cz] of face.c) {
        positions.push((x + cx - center[0]) * unit, (y + cy - center[1]) * unit, (z + cz - center[2]) * unit);
        normals.push(...face.n);
        colors.push(color.r, color.g, color.b);
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

/** The apple: a chunky sphere of red voxels with a dimple, a stem and a leaf. */
export function appleVoxels() {
  const voxels = [], r = seeded(7);
  for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) for (let z = 0; z < 7; z++) {
    const dx = x - 3, dy = y - 3, dz = z - 3;
    if (dx * dx + dz * dz + dy * dy * 1.15 > 11.2) continue;
    if (y === 6 && Math.abs(dx) + Math.abs(dz) <= 1) continue; // the dimple round the stem
    let hex = 0xd8262b;
    if (dy <= -2 || dx * dx + dz * dz >= 8.5) hex = 0xaa1820;
    if (dx <= -1 && dz <= 0 && dy >= 0) hex = 0xf04a3c;
    if (dx <= -2 && dz <= -1 && dy >= 1) hex = 0xff8a73;
    if (r() < 0.12) hex = new THREE.Color(hex).offsetHSL(0, 0, (r() - 0.5) * 0.08).getHex();
    voxels.push([x, y, z, hex]);
  }
  voxels.push([3, 6, 3, 0x6b4423], [3, 7, 3, 0x6b4423], [3, 8, 3, 0x5a381c]);
  voxels.push([4, 7, 3, 0x3fa535], [5, 7, 3, 0x46b83a], [5, 8, 3, 0x2f8a2a], [4, 7, 2, 0x2f8a2a], [5, 7, 2, 0x3fa535]);
  return voxels;
}

function disposeObject(root) {
  root.traverse(object => {
    object.geometry?.dispose?.();
    if (object.isInstancedMesh) object.dispose?.();
  });
}

export function createSnakeRenderer(game) {
  const renderer = game.renderer, scene = game.scene;
  const disposables = [];
  const keep = thing => { disposables.push(thing); return thing; };

  // --- the engine's state, saved to put back --------------------------------------------------------------
  const saved = {
    background: scene.background?.isColor ? scene.background.clone() : scene.background,
    fog: scene.fog,
    shadows: renderer.shadowMap.enabled,
    shadowType: renderer.shadowMap.type,
    hidden: [],
  };
  // The base game's own objects (its lights, sky, player model, block outline...) step out while the mod plays.
  for (const child of [...scene.children]) {
    if (!child.visible) continue;
    child.visible = false;
    saved.hidden.push(child);
  }
  scene.background = new THREE.Color(0x3d6b2a);
  scene.fog = null;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.needsUpdate = true;

  const root = new THREE.Group();
  root.name = 'blocky-snake';
  scene.add(root);

  // --- light: a crisp sun from the upper left and a soft sky -----------------------------------------------
  const hemi = new THREE.HemisphereLight(0xf2f7ff, 0x5b6a3a, 1.25);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  root.add(hemi, sun, sun.target);

  // --- materials -------------------------------------------------------------------------------------------
  const bodyTop = keep(charcoalFace(3, true)), bodySide = keep(charcoalFace(4, false)), headTop = keep(charcoalFace(5, true));
  const sideMat = keep(new THREE.MeshLambertMaterial({ map: bodySide }));
  const topMat = keep(new THREE.MeshLambertMaterial({ map: bodyTop }));
  const headTopMat = keep(new THREE.MeshLambertMaterial({ map: headTop }));
  const joinMat = keep(new THREE.MeshLambertMaterial({ color: 0x1b1c21 }));
  const eyeMat = keep(new THREE.MeshLambertMaterial({ color: 0xb04dff, emissive: 0x7a1fd6, emissiveIntensity: 0.9 }));
  const shineMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const tongueMat = keep(new THREE.MeshLambertMaterial({ color: 0xff4f73, emissive: 0x6a0f22, emissiveIntensity: 0.4 }));
  const nostrilMat = keep(new THREE.MeshLambertMaterial({ color: 0x0e0e11 }));
  const voxelMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const particleMat = keep(new THREE.MeshLambertMaterial({ color: 0xffffff }));
  const segmentMaterials = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
  const headMaterials = [sideMat, sideMat, headTopMat, sideMat, sideMat, sideMat];
  const flashables = [sideMat, topMat, headTopMat];

  // --- geometry --------------------------------------------------------------------------------------------
  const SEG = 0.8, SEG_H = 0.56;
  const segGeo = keep(new THREE.BoxGeometry(SEG, SEG_H, SEG));
  const joinGeo = keep(new THREE.BoxGeometry(1, SEG_H * 0.66, SEG * 0.6));
  const appleGeo = keep(voxelGeometry(appleVoxels(), 0.108, [3.5, 0, 3.5]));
  const cubeGeo = keep(new THREE.BoxGeometry(1, 1, 1));

  /** One snake: instanced body segments and joints, and a head. Used for the board and for the menu preview. */
  function makeSnake(capacity) {
    const group = new THREE.Group();
    const segments = new THREE.InstancedMesh(segGeo, segmentMaterials, capacity);
    const joints = new THREE.InstancedMesh(joinGeo, joinMat, capacity);
    for (const mesh of [segments, joints]) { mesh.castShadow = true; mesh.receiveShadow = true; mesh.count = 0; mesh.frustumCulled = false; }
    const head = new THREE.Group();
    const skull = new THREE.Mesh(keep(new THREE.BoxGeometry(0.92, 0.66, 0.88)), headMaterials);
    skull.position.y = 0.33;
    const snout = new THREE.Mesh(keep(new THREE.BoxGeometry(0.3, 0.46, 0.64)), headMaterials);
    snout.position.set(0.56, 0.23, 0);
    head.add(skull, snout);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(keep(new THREE.BoxGeometry(0.26, 0.1, 0.22)), eyeMat);
      eye.position.set(0.14, 0.69, side * 0.3);
      const eyeSide = new THREE.Mesh(keep(new THREE.BoxGeometry(0.26, 0.2, 0.06)), eyeMat);
      eyeSide.position.set(0.14, 0.52, side * 0.45);
      const shine = new THREE.Mesh(keep(new THREE.BoxGeometry(0.08, 0.04, 0.08)), shineMat);
      shine.position.set(0.22, 0.75, side * 0.34);
      const nostril = new THREE.Mesh(keep(new THREE.BoxGeometry(0.07, 0.04, 0.07)), nostrilMat);
      nostril.position.set(0.64, 0.47, side * 0.14);
      head.add(eye, eyeSide, shine, nostril);
    }
    const tongue = new THREE.Group();
    tongue.position.set(0.7, 0.14, 0);
    const stem = new THREE.Mesh(keep(new THREE.BoxGeometry(0.3, 0.04, 0.07)), tongueMat);
    stem.position.x = 0.15;
    tongue.add(stem);
    for (const side of [-1, 1]) {
      const fork = new THREE.Mesh(keep(new THREE.BoxGeometry(0.13, 0.04, 0.05)), tongueMat);
      fork.position.set(0.33, 0, side * 0.04);
      fork.rotation.y = -side * 0.55;
      tongue.add(fork);
    }
    head.add(tongue);
    head.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    group.add(segments, joints, head);
    return { group, segments, joints, head, tongue, yaw: 0 };
  }

  const board = makeSnake(1);
  root.add(board.group);
  const apple = new THREE.Mesh(appleGeo, voxelMat);
  apple.castShadow = apple.receiveShadow = true;
  const eaten = new THREE.Mesh(appleGeo, voxelMat); // the apple just eaten, shrinking while the head reaches it
  eaten.castShadow = true;
  eaten.visible = false;
  root.add(apple, eaten);

  // Particles: small voxels thrown out of an eaten apple (and confetti for a win).
  const PARTICLES = 160;
  const particleMesh = new THREE.InstancedMesh(cubeGeo, particleMat, PARTICLES);
  particleMesh.castShadow = true;
  particleMesh.count = 0;
  particleMesh.frustumCulled = false;
  particleMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PARTICLES * 3), 3);
  root.add(particleMesh);
  const particles = [];

  const camera = new THREE.PerspectiveCamera(34, 1, 1, 400);
  camera.up.set(0, 0, -1);
  let width = 0, height = 0, padding = { top: 0, bottom: 0, left: 0, right: 0 }, layoutKey = '';
  // The view (cameraRig.js): straight down, or behind or inside the head. A low camera sees the horizon, so it
  // gets a sky and a haze that swallows the far edge of the scenery; the top view keeps the grass-green ground.
  const GROUND_COLOR = new THREE.Color(0x3d6b2a), SKY_COLOR = new THREE.Color(0x9fd2f5);
  const haze = new THREE.Fog(0xb4dcf5, 22, 52);
  let view = 'top', camYaw = 0, camFresh = true;
  const camEye = new THREE.Vector3(), camAt = new THREE.Vector3(), wantEye = new THREE.Vector3(), wantAt = new THREE.Vector3();
  let appleShownAt = -1, appleKey = '', eatenAt = -10, deathAt = -10, deathCause = null;

  // --- the arena, written into the engine's chunks ---------------------------------------------------------
  function removeChunkMeshes() {
    for (const chunk of game.world.chunks.values()) for (const slot of CHUNK_SLOTS) {
      if (!chunk[slot]) continue;
      scene.remove(chunk[slot]);
      chunk[slot].geometry?.dispose();
      chunk[slot] = null;
    }
  }

  /** Tint the arena's grass tops light and dark, tile by tile, keeping the mesher's ambient occlusion. */
  function tintChecker(w, h) {
    for (const chunk of game.world.chunks.values()) {
      const mesh = chunk.opaqueMesh;
      if (!mesh) continue;
      const positions = mesh.geometry.getAttribute('position'), normals = mesh.geometry.getAttribute('normal'), colors = mesh.geometry.getAttribute('color');
      if (!positions || !normals || !colors) continue;
      let touched = false;
      for (let i = 0; i + 3 < positions.count; i += 4) {
        if (normals.getY(i) < 0.9) continue;
        const y = positions.getY(i);
        if (Math.abs(y - SURFACE_Y) > 0.01) continue;
        let cx = 0, cz = 0;
        for (let j = i; j < i + 4; j++) { cx += positions.getX(j); cz += positions.getZ(j); }
        const tx = Math.floor(cx / 4), tz = Math.floor(cz / 4);
        if (tx < 0 || tz < 0 || tx >= w || tz >= h) continue;
        const tint = (tx + tz) % 2 === 0 ? CHECKER.light : CHECKER.dark;
        for (let j = i; j < i + 4; j++) {
          const ao = Math.min(1.2, colors.getY(j) / GRASS_TINT_G);
          colors.setXYZ(j, tint[0] * ao, tint[1] * ao, tint[2] * ao);
        }
        touched = true;
      }
      if (touched) colors.needsUpdate = true;
    }
  }

  function buildArena(w, h, seed = 20261213) {
    removeChunkMeshes();
    game.chunkBatches?.clear?.();
    game.streamer?.reset?.();
    game.world.reseed(seed, 'all');
    game.world.generationMode = 'authored';
    for (const [x, y, z, id] of arenaBlocks(w, h, seed)) {
      const chunk = game.world.getOrCreateChunk(Math.floor(x / 16), Math.floor(z / 16));
      chunk.setVoxel(x & 15, y, z & 15, id);
    }
    game.world.invalidateChunkCache?.();
    for (const chunk of game.world.chunks.values()) game.rebuildChunkMesh(chunk);
    tintChecker(w, h);
    width = w; height = h; layoutKey = '';
    const span = Math.max(w, h) / 2 + 12;
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 140 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(w / 2 - 22, SURFACE_Y + 46, h / 2 - 30);
    sun.target.position.set(w / 2, SURFACE_Y, h / 2);
    sun.target.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
    // The board snake can be as long as the board.
    const capacity = w * h + 1;
    if (board.segments.instanceMatrix.count < capacity) {
      board.group.remove(board.segments, board.joints);
      board.segments.dispose(); board.joints.dispose();
      board.segments = new THREE.InstancedMesh(segGeo, segmentMaterials, capacity);
      board.joints = new THREE.InstancedMesh(joinGeo, joinMat, capacity);
      for (const mesh of [board.segments, board.joints]) { mesh.castShadow = true; mesh.receiveShadow = true; mesh.count = 0; mesh.frustumCulled = false; }
      board.group.add(board.segments, board.joints);
    }
  }

  // --- the camera: straight down, the whole enclosure framed between the HUD bars --------------------------
  function frame() {
    const size = renderer.getSize(new THREE.Vector2());
    const key = `${view}|${size.x}x${size.y}|${width}x${height}|${padding.top},${padding.bottom},${padding.left},${padding.right}`;
    if (key === layoutKey) return;
    layoutKey = key;
    camera.aspect = size.x / Math.max(1, size.y);
    if (view !== 'top') {
      // Behind or inside the head: the lens only; `followHead` places the camera every frame.
      camera.fov = viewPose(view, { x: 0, y: 0, z: 0 }, 0).fov;
      camera.near = view === 'first' ? 0.05 : 0.1;
      camera.far = 220;
      camera.updateProjectionMatrix();
      return;
    }
    camera.fov = 34;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // What must be seen: the board, the wall and a strip of the outside, measured at the wall's top.
    const halfX = width / 2 + 1 + 0.9, halfZ = height / 2 + 1 + 0.9;
    const fracV = Math.max(0.3, (size.y - 2 * Math.max(padding.top, padding.bottom)) / size.y);
    const fracH = Math.max(0.3, (size.x - 2 * Math.max(padding.left, padding.right)) / size.x);
    const toWallTop = Math.max(halfZ / (tan * fracV), halfX / (tan * camera.aspect * fracH));
    const distance = toWallTop + WALL_HEIGHT;
    camera.position.set(width / 2, SURFACE_Y + distance, height / 2);
    camera.lookAt(width / 2, SURFACE_Y, height / 2);
    camera.near = Math.max(0.5, distance - 30);
    camera.far = distance + 30;
    camera.updateProjectionMatrix();
  }

  /** Change the view: 'top', 'third' or 'first' (cameraRig.js). */
  function setView(next) {
    if (!VIEWS.includes(next)) return view;
    view = next;
    layoutKey = '';
    camFresh = true;
    const top = view === 'top';
    scene.background = top ? GROUND_COLOR : SKY_COLOR;
    scene.fog = top ? null : haze;
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    // From inside the head the head is not drawn: its skull would fill the lens.
    board.head.visible = view !== 'first';
    return view;
  }

  /** Put the camera behind or inside the head: it turns with the head, a little behind it, and never jumps. */
  function followHead(head, dt) {
    camYaw = camFresh ? board.yaw : angleLerp(camYaw, board.yaw, 1 - Math.exp(-dt * (view === 'first' ? 14 : 5)));
    const pose = viewPose(view, { x: head.x, y: SURFACE_Y, z: head.z }, camYaw);
    wantEye.set(...pose.eye); wantAt.set(...pose.target);
    // The chase camera stays over the wall or just outside it, short of the trees.
    if (view === 'third') { wantEye.x = THREE.MathUtils.clamp(wantEye.x, -2.5, width + 2.5); wantEye.z = THREE.MathUtils.clamp(wantEye.z, -2.5, height + 2.5); }
    if (camFresh || view === 'first') { camEye.copy(wantEye); camAt.copy(wantAt); camFresh = false; }
    else { const k = 1 - Math.exp(-dt * 9); camEye.lerp(wantEye, k); camAt.lerp(wantAt, k); }
    camera.position.copy(camEye);
    camera.lookAt(camAt);
  }

  // --- drawing the snake -----------------------------------------------------------------------------------
  const dummy = new THREE.Object3D();
  const lerp = (a, b, t) => a + (b - a) * t;
  function angleLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
  const yawOf = (dx, dz) => Math.atan2(-dz, dx);
  const DIR_VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  /** Lay a snake out from cell positions (already interpolated), at height `base`. */
  function poseSnake(snake, points, headYaw, base, time, { shake = 0, scale = 1 } = {}) {
    const n = points.length;
    let count = 0, joints = 0;
    for (let i = 1; i < n; i++) {
      const p = points[i], before = points[i - 1], after = points[i + 1] ?? p;
      let vx = before.x - after.x, vz = before.z - after.z;
      if (Math.abs(vx) + Math.abs(vz) < 1e-4) { vx = before.x - p.x; vz = before.z - p.z; }
      const taper = i === n - 1 ? 0.8 : i === n - 2 ? 0.9 : 1;
      dummy.position.set(p.x, base + SEG_H / 2 * taper * scale, p.z);
      dummy.rotation.set(0, yawOf(vx, vz), 0);
      dummy.scale.set(taper * scale, taper * scale, taper * scale);
      dummy.updateMatrix();
      snake.segments.setMatrixAt(count++, dummy.matrix);
    }
    for (let i = 0; i < n - 1; i++) {
      const a = points[i], b = points[i + 1], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
      if (len < 0.05) continue;
      dummy.position.set((a.x + b.x) / 2, base + SEG_H * 0.36 * scale, (a.z + b.z) / 2);
      dummy.rotation.set(0, yawOf(dx, dz), 0);
      dummy.scale.set(len, scale, scale);
      dummy.updateMatrix();
      snake.joints.setMatrixAt(joints++, dummy.matrix);
    }
    snake.segments.count = count; snake.joints.count = joints;
    snake.segments.instanceMatrix.needsUpdate = true; snake.joints.instanceMatrix.needsUpdate = true;
    const h = points[0];
    snake.head.position.set(h.x + (shake ? Math.sin(time * 90) * shake : 0), base, h.z);
    snake.head.rotation.set(0, headYaw, 0);
    snake.head.scale.setScalar(scale);
    // The tongue flicks out for a moment every second and a bit.
    const cycle = (time * 0.8) % 1.35;
    const out = cycle < 0.3 ? Math.sin((cycle / 0.3) * Math.PI) : 0;
    snake.tongue.scale.set(Math.max(0.001, out), 1, 1);
    snake.tongue.rotation.y = Math.sin(time * 40) * 0.25 * out;
    snake.tongue.visible = out > 0.02;
  }

  const cellCenter = c => ({ x: c.x + 0.5, z: c.y + 0.5 });

  /** Draw a game snapshot (snakeLogic.js) at time `time`. */
  function update(state, time, dt) {
    if (!state || state.width !== width || state.height !== height) return;
    const t = state.phase === 'playing' ? state.progress : 1;
    const prev = state.previous?.length ? state.previous : state.snake;
    const points = state.snake.map((cell, i) => {
      const from = cellCenter(prev[Math.min(i, prev.length - 1)]), to = cellCenter(cell);
      return { x: lerp(from.x, to.x, t), z: lerp(from.z, to.z, t) };
    });
    // The head turns towards where it goes, over the step.
    const [dx, dz] = DIR_VEC[state.dir] ?? [1, 0];
    const target = yawOf(dx, dz);
    board.yaw = angleLerp(board.yaw, target, 1 - Math.exp(-dt * 22));
    if (state.ticks === 0) board.yaw = target;
    const dying = time - deathAt < 0.6 ? 0.06 * (1 - (time - deathAt) / 0.6) : 0;
    poseSnake(board, points, board.yaw, SURFACE_Y, time, { shake: dying });
    if (view !== 'top') followHead(points[0], dt);
    // A run that ends flashes the snake red for a moment.
    const flash = deathCause ? Math.max(0, 1 - (time - deathAt) / 0.9) * (0.6 + 0.4 * Math.sin(time * 30)) : 0;
    for (const material of flashables) { material.emissive.setRGB(flash * 0.6, 0, 0); }

    // The one apple. A new one pops up; the eaten one shrinks into the head's mouth.
    if (state.apple) {
      const key = `${state.apple.x},${state.apple.y}`;
      if (key !== appleKey) { appleKey = key; appleShownAt = time; }
      const grow = Math.min(1, (time - appleShownAt) / 0.22), pop = grow < 1 ? Math.sin(grow * Math.PI / 2) * (1 + 0.25 * Math.sin(grow * Math.PI)) : 1;
      apple.visible = true;
      apple.position.set(state.apple.x + 0.5, SURFACE_Y + 0.02 + Math.sin(time * 3.2) * 0.04 + 0.04, state.apple.y + 0.5);
      apple.rotation.y = Math.sin(time * 1.3) * 0.25;
      apple.scale.setScalar(Math.max(0.001, pop));
    } else { apple.visible = false; appleKey = ''; }
    const since = time - eatenAt;
    eaten.visible = since < 0.18;
    if (eaten.visible) eaten.scale.setScalar(Math.max(0.001, 1 - since / 0.18));

    // Particles.
    let live = 0;
    const color = new THREE.Color();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy -= 14 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < SURFACE_Y + p.size / 2) { p.y = SURFACE_Y + p.size / 2; p.vy *= -0.35; p.vx *= 0.7; p.vz *= 0.7; }
      p.spin += dt * p.vspin;
      const s = p.size * Math.min(1, p.life / 0.25);
      dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.spin, p.spin * 0.7, 0); dummy.scale.setScalar(Math.max(0.001, s)); dummy.updateMatrix();
      particleMesh.setMatrixAt(live, dummy.matrix);
      particleMesh.setColorAt(live, color.set(p.color));
      live++;
      if (live >= PARTICLES) break;
    }
    particleMesh.count = live;
    particleMesh.instanceMatrix.needsUpdate = true;
    if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
  }

  function burst(cell, { count = 16, colors = [0xd8262b, 0xaa1820, 0xff8a73, 0x46b83a, 0xfff4e0], speed = 3.2, up = 4.5, size = 0.11, life = 0.75 } = {}) {
    for (let i = 0; i < count && particles.length < PARTICLES; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5, v = speed * (0.5 + Math.random() * 0.7);
      particles.push({ x: cell.x + 0.5, y: SURFACE_Y + 0.4, z: cell.y + 0.5, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (0.6 + Math.random() * 0.6),
        size: size * (0.7 + Math.random() * 0.6), life: life * (0.7 + Math.random() * 0.5), color: colors[i % colors.length], spin: Math.random() * 6, vspin: (Math.random() - 0.5) * 18 });
    }
  }

  function onEvent(event, time, state) {
    if (event.type === 'eat') {
      eatenAt = time;
      eaten.position.set(event.x + 0.5, SURFACE_Y + 0.06, event.y + 0.5);
      eaten.rotation.y = apple.rotation.y;
      burst({ x: event.x, y: event.y });
    } else if (event.type === 'die') { deathAt = time; deathCause = event.cause; }
    else if (event.type === 'win') {
      for (let k = 0; k < 6; k++) burst({ x: Math.floor(Math.random() * width), y: Math.floor(Math.random() * height) },
        { count: 22, colors: [0xffd23f, 0xb04dff, 0x4fc3f7, 0xff5c8a, 0x7bd34f, 0xffffff], up: 7, speed: 3.5, size: 0.13, life: 1.4 });
    } else if (event.type === 'start') {
      deathCause = null; deathAt = -10; eatenAt = -10; particles.length = 0;
      if (state) { const [dx, dz] = DIR_VEC[state.dir] ?? [1, 0]; board.yaw = yawOf(dx, dz); }
      camFresh = true; // a new run: the camera starts behind the new head, not where the last one died
    }
  }

  // --- the menu preview: a little diorama drawn into the modal's window ------------------------------------
  const preview = (() => {
    const pscene = new THREE.Scene();
    pscene.background = new THREE.Color(0x8fcf4a);
    const pcam = new THREE.PerspectiveCamera(30, 1.5, 0.5, 60);
    const phemi = new THREE.HemisphereLight(0xffffff, 0x58703a, 1.7);
    const psun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    psun.position.set(-3, 9, -2);
    psun.castShadow = true;
    psun.shadow.mapSize.set(512, 512);
    Object.assign(psun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 });
    psun.shadow.bias = -0.001;
    pscene.add(phemi, psun, psun.target);
    // The grass tile comes from the engine's own texture atlas, so the preview grass is the board's grass.
    const grassTexture = keep(grassTileTexture(game));
    const tiles = [keep(new THREE.MeshLambertMaterial({ map: grassTexture, color: new THREE.Color(...CHECKER.light) })),
      keep(new THREE.MeshLambertMaterial({ map: grassTexture, color: new THREE.Color(...CHECKER.dark) }))];
    // One flat checkered field of the grass block's texture, larger than the window can see from its camera.
    const field = new THREE.Group();
    for (const [index, material] of tiles.entries()) {
      const cells = [];
      for (let x = -8; x < 16; x++) for (let z = -8; z < 11; z++) if (((x + z) % 2 + 2) % 2 === index) cells.push([x, z]);
      const mesh = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1, 1, 1)), material, cells.length);
      cells.forEach(([x, z], i) => { dummy.position.set(x + 0.5, -0.5, z + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); });
      mesh.receiveShadow = true;
      field.add(mesh);
    }
    pscene.add(field);
    const snake = makeSnake(16);
    snake.group.traverse(o => { o.castShadow = true; });
    pscene.add(snake.group);
    const papple = new THREE.Mesh(appleGeo, voxelMat);
    papple.castShadow = true;
    papple.position.set(4.5, 0.02, 2.5);
    pscene.add(papple);
    // A closed loop round the apple, so the snake slithers on for ever without a jump.
    const route = [];
    for (let x = 1; x <= 7; x++) route.push({ x, z: 0 });
    for (let z = 1; z <= 4; z++) route.push({ x: 7, z });
    for (let x = 6; x >= 1; x--) route.push({ x, z: 4 });
    for (let z = 3; z >= 1; z--) route.push({ x: 1, z });
    const LENGTH = 8, at = k => route[((k % route.length) + route.length) % route.length];
    pcam.fov = 34;
    pcam.position.set(4.5, 7.2, 9.6);
    pcam.lookAt(4.5, 0, 2.2);
    psun.target.position.set(4.5, 0, 2.5);
    return {
      render(rect, time) {
        const pos = time * 2.6, whole = Math.floor(pos), t = pos - whole;
        const points = [];
        for (let i = 0; i < LENGTH; i++) {
          const a = at(whole - i), b = at(whole - i + 1);
          points.push({ x: lerp(a.x, b.x, t) + 0.5, z: lerp(a.z, b.z, t) + 0.5 });
        }
        const a = at(whole), b = at(whole + 1), c = at(whole + 2);
        poseSnake(snake, points, angleLerp(yawOf(b.x - a.x, b.z - a.z), yawOf(c.x - b.x, c.z - b.z), Math.max(0, t * 2 - 1)), 0, time);
        papple.position.y = 0.02 + Math.sin(time * 3.2) * 0.04;
        papple.rotation.y = Math.sin(time * 1.3) * 0.3;
        pcam.aspect = rect.width / Math.max(1, rect.height);
        pcam.updateProjectionMatrix();
        renderer.setScissorTest(true);
        renderer.setScissor(rect.x, rect.y, rect.width, rect.height);
        renderer.setViewport(rect.x, rect.y, rect.width, rect.height);
        renderer.render(pscene, pcam);
        renderer.setScissorTest(false);
      },
      dispose() { pscene.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); psun.shadow.map?.dispose(); },
    };
  })();

  /** Draw the board, then the preview window when the menu shows one. `previewRect` is in CSS pixels. */
  function render(previewRect = null, time = 0) {
    frame();
    const size = renderer.getSize(new THREE.Vector2());
    renderer.setViewport(0, 0, size.x, size.y);
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.render(scene, camera);
    if (previewRect && previewRect.width > 4 && previewRect.height > 4) {
      const canvas = renderer.domElement.getBoundingClientRect();
      const x = previewRect.left - canvas.left, top = previewRect.top - canvas.top;
      preview.render({ x, y: size.y - (top + previewRect.height), width: previewRect.width, height: previewRect.height }, time);
      renderer.setViewport(0, 0, size.x, size.y);
    }
  }

  function setPadding(p) { padding = { ...padding, ...p }; layoutKey = ''; }

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    removeChunkMeshes();
    root.removeFromParent();
    disposeObject(root);
    preview.dispose();
    particleMesh.dispose();
    sun.shadow.map?.dispose();
    for (const thing of disposables) thing.dispose?.();
    for (const child of saved.hidden) child.visible = true;
    scene.background = saved.background;
    scene.fog = saved.fog;
    renderer.shadowMap.enabled = saved.shadows;
    renderer.shadowMap.type = saved.shadowType;
    renderer.shadowMap.needsUpdate = true;
    renderer.setScissorTest(false);
  }

  return { buildArena, update, render, onEvent, burst, setPadding, setView, dispose, camera, get view() { return view; }, get size() { return { width, height }; } };
}

/** The grass block's top texture, cut out of the engine's atlas (or a plain grey grain if it is not there). */
function grassTileTexture(game) {
  const atlas = game.textures, name = BLOCK_DEFS[BLOCKS.GRASS]?.textures?.top;
  const tile = name && atlas?.tileCoords?.[name];
  return pixelTexture(16, (g, n) => {
    if (tile && atlas.atlasCanvas) {
      g.imageSmoothingEnabled = false;
      g.drawImage(atlas.atlasCanvas, tile.col * atlas.tileSize, tile.row * atlas.tileSize, atlas.tileSize, atlas.tileSize, 0, 0, n, n);
      return;
    }
    const r = seeded(9);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 150 + Math.floor(r() * 60); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1); }
  });
}
