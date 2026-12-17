// Blocky Tanks' models: voxel tanks (treads, hull, a bevelled turret block and the class's barrels), the three
// shapes (a yellow cube, a red stepped pyramid, a blue faceted pentagon prism), and the small canvas textures for
// glows and energy bullets. Geometries and materials are made once and shared; a tank owns only its own body
// material, so its damage flash does not light up every tank of its colour.

import * as THREE from 'three';
import { CLASSES, BASE_RADIUS } from '../logic/tanks.js';

export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function canvasTexture(size, paint, { pixel = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (pixel) { texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.NearestMipmapLinearFilter; }
  return texture;
}

/** A soft round glow, white in the middle and clear at the rim. */
export function glowTexture() {
  return canvasTexture(64, (g, n) => {
    const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, n, n);
  });
}

/** The face of an energy bullet: a bright square rim and an inner square, translucent between. */
export function energyTexture() {
  return canvasTexture(16, (g, n) => {
    g.fillStyle = 'rgba(255,255,255,0.32)';
    g.fillRect(0, 0, n, n);
    g.fillStyle = 'rgba(255,255,255,1)';
    g.fillRect(0, 0, n, 2); g.fillRect(0, n - 2, n, 2); g.fillRect(0, 0, 2, n); g.fillRect(n - 2, 0, 2, n);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.fillRect(5, 5, 6, 1); g.fillRect(5, 10, 6, 1); g.fillRect(5, 5, 1, 6); g.fillRect(10, 5, 1, 6);
  }, { pixel: true });
}

const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
];

/**
 * Merge voxels into one geometry with vertex colours, leaving out the faces between neighbours. `voxels` is
 * [[x, y, z, colour], ...] where colour is a hex number or [r, g, b]; `center` is subtracted before scaling.
 */
export function voxelGeometry(voxels, unit, center = [0, 0, 0]) {
  const filled = new Set(voxels.map(([x, y, z]) => `${x},${y},${z}`));
  const positions = [], normals = [], colors = [], indices = [];
  const color = new THREE.Color();
  for (const [x, y, z, tint] of voxels) {
    if (Array.isArray(tint)) color.setRGB(tint[0], tint[1], tint[2]); else color.set(tint);
    for (const face of FACES) {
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

/** A box of voxels with its edges cut away (a stepped bevel), grey-white so a material colour tints it. */
function bevelledBlock(nx, ny, nz, seed, { top = 1, side = 0.9, bottom = 0.7, rim = 1.08, noise = 0.06 } = {}) {
  const rand = seeded(seed), voxels = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
    const ex = x === 0 || x === nx - 1, ey = y === 0 || y === ny - 1, ez = z === 0 || z === nz - 1;
    if ((ex && ez) || (ex && ey && y === ny - 1) || (ez && ey && y === ny - 1)) continue; // the edges, cut
    let v = y === ny - 1 ? top : y === 0 ? bottom : side;
    const nearEdge = (y === ny - 1 && (x === 1 || x === nx - 2 || z === 1 || z === nz - 2)) || ((x === 1 || x === nx - 2) && (z === 1 || z === nz - 2));
    if (nearEdge) v *= rim;
    v *= 1 + (rand() - 0.5) * 2 * noise;
    voxels.push([x, y, z, [v, v, v]]);
  }
  return voxelGeometry(voxels, 1, [nx / 2, 0, nz / 2]);
}

/** One tread: dark links in a row, with grey wheels on the outer face. */
function treadGeometry() {
  const voxels = [];
  const N = 10, H = 3, D = 3;
  for (let x = 0; x < N; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    if ((x === 0 || x === N - 1) && (y === 0 || y === H - 1)) continue; // rounded ends
    let hex = x % 2 ? 0x34383e : 0x26292e;
    if (y === H - 1) hex = x % 2 ? 0x41464d : 0x2b2e33;
    if (z === D - 1 && y === 1 && x % 3 === 1) hex = 0x7a8089; // wheel hubs
    if (z === D - 1 && y === 1 && x % 3 !== 1) hex = 0x50555c;
    voxels.push([x, y, z, hex]);
  }
  return voxelGeometry(voxels, 1, [N / 2, 0, 0]);
}

/** A barrel from x = 0 to x = length; `flare` widens its far end (a machine gun's mouth, a drone hatch). */
function barrelGeometry(length, width, flare) {
  const geometry = new THREE.BoxGeometry(length, width * 0.86, width);
  geometry.translate(length / 2, 0, 0);
  if (flare !== 1) {
    const pos = geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) if (pos.getX(i) > length / 2) { pos.setY(i, pos.getY(i) * flare); pos.setZ(i, pos.getZ(i) * flare); }
    geometry.computeVertexNormals();
  }
  return geometry;
}

/** The yellow cube. */
function squareGeometry() {
  const rand = seeded(11), voxels = [], n = 5;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    const e = [x, y, z].filter(v => v === 0 || v === n - 1).length;
    if (e >= 2 && rand() < 0.55) continue;
    let hex = y === n - 1 ? 0xffde4d : 0xf3c935;
    if (y === 0) hex = 0xd9a827;
    if (e >= 2) hex = 0xfff08a;
    if (rand() < 0.15) hex = 0xe8bd2c;
    voxels.push([x, y, z, hex]);
  }
  return voxelGeometry(voxels, 0.21, [n / 2, 0, n / 2]);
}

/** The red stepped pyramid on a triangular foot. */
function triangleGeometry() {
  const voxels = [], rand = seeded(23);
  const inside = (x, z, s) => {
    // An equilateral triangle of side s voxels, its point towards +x.
    const u = x / s, w = (z - s / 2) / s;
    return u >= 0 && u <= 0.87 && Math.abs(w) <= 0.5 - u * 0.575;
  };
  const S = 8;
  for (let layer = 0; layer < 4; layer++) {
    // Each layer is the one below inset by the same distance on all three sides.
    const s = S - layer * 2;
    for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) {
      const lx = x - layer * 0.577, lz = z - layer;
      if (!inside(lx + 0.5, lz + 0.5, s)) continue;
      let hex = layer === 3 ? 0xff6a5a : 0xe2403a;
      if (rand() < 0.2) hex = 0xc9302c;
      if (layer === 0) hex = 0xb82a26;
      voxels.push([x, layer, z, hex]);
    }
  }
  return voxelGeometry(voxels, 0.17, [S * 0.29, 0, S / 2]);
}

/** Copy non-indexed geometries into one, with a flat colour for each. */
function mergeFlat(parts) {
  const positions = [], normals = [], colors = [];
  for (const [geometry, hex] of parts) {
    const g = geometry.toNonIndexed();
    g.computeVertexNormals();
    const color = new THREE.Color(hex), pos = g.getAttribute('position'), nor = g.getAttribute('normal');
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(nor.getX(i), nor.getY(i), nor.getZ(i));
      const shade = nor.getY(i) > 0.5 ? 1.12 : 1;
      colors.push(color.r * shade, color.g * shade, color.b * shade);
    }
    g.dispose(); geometry.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  out.computeBoundingSphere();
  return out;
}

/** The blue faceted pentagon prism, a smaller bevelled pentagon on its top. */
function pentagonGeometry() {
  const body = new THREE.CylinderGeometry(0.95, 0.95, 0.62, 5);
  body.translate(0, 0.31, 0);
  const cap = new THREE.CylinderGeometry(0.62, 0.86, 0.16, 5);
  cap.translate(0, 0.7, 0);
  return mergeFlat([[body, 0x2f7fe0], [cap, 0x5aa6ff]]);
}

export function createModelKit() {
  const owned = [];
  const keep = thing => { owned.push(thing); return thing; };
  // The tank's own parts, at level-1 size (radius 0.82 blocks).
  const turretGeo = keep(bevelledBlock(6, 5, 6, 5));
  turretGeo.scale(0.18, 0.18, 0.18);
  const hullGeo = keep(bevelledBlock(8, 2, 6, 9, { top: 0.74, side: 0.62, bottom: 0.5, rim: 1.05 }));
  hullGeo.scale(0.17, 0.17, 0.17);
  const treadGeo = keep(treadGeometry());
  treadGeo.scale(0.17, 0.17, 0.17);
  const treadMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const barrelMat = keep(new THREE.MeshLambertMaterial({ color: 0x9aa2ab }));
  const rimMat = keep(new THREE.MeshLambertMaterial({ color: 0x6c737c }));
  const flashMat = keep(new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.9, depthWrite: false }));
  const flashGeo = keep(new THREE.BoxGeometry(0.22, 0.22, 0.22));
  // An auto turret's little base, and the dark shell of the Smasher line (a hexagon of blocks, or spikes).
  const autoBaseGeo = keep(new THREE.BoxGeometry(0.36, 0.2, 0.36));
  const shellMat = keep(new THREE.MeshLambertMaterial({ color: 0x2f3237 }));
  const shellPlateGeo = keep(new THREE.BoxGeometry(0.2, 0.34, 0.62));
  const spikeGeo = keep(new THREE.ConeGeometry(0.2, 0.55, 4));
  const barrelGeos = new Map(), rimGeos = new Map();
  const barrelGeo = (length, width, flare) => {
    const key = `${length}|${width}|${flare}`;
    if (!barrelGeos.has(key)) barrelGeos.set(key, keep(barrelGeometry(length, width, flare)));
    return barrelGeos.get(key);
  };
  const rimGeo = (width, flare) => {
    const key = `${width}|${flare}`;
    if (!rimGeos.has(key)) rimGeos.set(key, keep(new THREE.BoxGeometry(0.1, width * 0.86 * flare + 0.06, width * flare + 0.06)));
    return rimGeos.get(key);
  };

  /** A tank of class `classId` painted `color`. Its +x is the aim; `body` turns with the treads. */
  function makeTank(classId, color) {
    const cls = CLASSES[classId] ?? CLASSES.basic;
    const group = new THREE.Group();
    const body = new THREE.Group();
    const turret = new THREE.Group();
    const paint = new THREE.MeshLambertMaterial({ vertexColors: true, color, emissive: 0x000000 });
    // A tread spans z 0..0.51 from its origin, wheels on its +z face: the two outer faces go to z = ±0.88.
    for (const side of [-1, 1]) {
      const tread = new THREE.Mesh(treadGeo, treadMat);
      tread.position.z = side * 0.37;
      if (side < 0) tread.rotation.y = Math.PI;
      body.add(tread);
    }
    const hull = new THREE.Mesh(hullGeo, paint);
    hull.position.y = 0.38;
    body.add(hull);
    const block = new THREE.Mesh(turretGeo, paint);
    block.position.y = 0.6;
    turret.add(block);
    let shell = null;
    if (cls.shell) {
      // Six plates round the hull, or eight spikes pointing out; the renderer spins it.
      shell = new THREE.Group();
      shell.position.y = 0.55;
      const n = cls.shell === 'spike' ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const piece = cls.shell === 'spike' ? new THREE.Mesh(spikeGeo, shellMat) : new THREE.Mesh(shellPlateGeo, shellMat);
        if (cls.shell === 'spike') { piece.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95); piece.rotation.set(0, -a, -Math.PI / 2); }
        else { piece.position.set(Math.cos(a) * 0.86, 0, Math.sin(a) * 0.86); piece.rotation.y = -a; }
        shell.add(piece);
      }
      group.add(shell);
    }
    const barrels = [];
    for (const spec of cls.barrels) {
      const holder = new THREE.Group();
      holder.rotation.y = -spec.angle;
      holder.position.y = 1.0;
      if (spec.kind === 'auto') {
        // A turret of its own on the hull, turned by the renderer to where it aims.
        holder.position.set(Math.cos(spec.angle) * spec.mount, spec.mount ? 1.05 : 1.25, Math.sin(spec.angle) * spec.mount);
        holder.add(new THREE.Mesh(autoBaseGeo, barrelMat));
      }
      const slide = new THREE.Group();
      slide.position.z = spec.offset;
      const tube = new THREE.Mesh(barrelGeo(spec.length, spec.width, spec.flare), spec.kind === 'drone' ? paint : barrelMat);
      const rim = new THREE.Mesh(rimGeo(spec.width, spec.flare), rimMat);
      rim.position.x = spec.length - 0.05;
      slide.add(tube, rim);
      let flash = null;
      if (spec.kind !== 'drone') {
        flash = new THREE.Mesh(flashGeo, flashMat);
        flash.position.x = spec.length + 0.16;
        flash.visible = false;
        slide.add(flash);
      }
      holder.add(slide);
      turret.add(holder);
      barrels.push({ holder, slide, flash, spec });
    }
    group.add(body, turret);
    group.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== flashMat; o.receiveShadow = true; } });
    return { group, body, turret, shell, barrels, paint, classId, color, bodyYaw: 0, dispose() { paint.dispose(); } };
  }

  return {
    makeTank,
    squareGeo: keep(squareGeometry()),
    triangleGeo: keep(triangleGeometry()),
    pentagonGeo: keep(pentagonGeometry()),
    droneGeo: keep(bevelledBlock(4, 4, 4, 31, { top: 1.05, side: 0.9, bottom: 0.7 })).scale(0.15, 0.15, 0.15),
    glow: keep(glowTexture()),
    energy: keep(energyTexture()),
    baseRadius: BASE_RADIUS,
    dispose() { for (const thing of owned) thing.dispose?.(); },
  };
}
