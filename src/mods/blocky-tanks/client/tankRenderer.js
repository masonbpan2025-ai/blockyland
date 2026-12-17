// Blocky Tanks' picture, drawn by the engine.
//
// The arena is real Blockyland terrain: a smooth-stone floor (its tiles lightened in the chunk mesh's vertex
// colours) and the maze's walls, 2 or 3 blocks of stone bricks, chiselled and cracked bricks and cobblestone, written
// into the engine's authored chunks and meshed by its own mesher, so they carry the game's textures, ambient
// occlusion and shadows. The tanks are voxel models (models.js); shapes, bullets, drones and particles are instanced,
// one draw each, from pools that never grow. An orthographic camera looks down at the player from the south at a
// 3/4 angle, and the sun's shadow box travels with it.
//
// Everything this module changes on the shared engine (lights, fog, background, shadow settings, the visibility of
// the base game's objects, the chunk meshes) is put back by dispose().

import * as THREE from 'three';
import { BLOCKS } from '../../../blocks.js';
import { CELL } from '../logic/maze.js';
import { BASE_RADIUS } from '../logic/tanks.js';
import { TANK_COLORS } from '../logic/world.js';
import { createModelKit } from './models.js';

export const FLOOR_Y = 20;
export const SURFACE_Y = FLOOR_Y + 1;
/** Floor blocks drawn round the arena, and the thickness of the outer wall. */
export const BORDER = 16;
export const RING = 2;
/** The height of the world the camera shows, in blocks, for a level-1 tank at the default zoom. */
export const VIEW_HEIGHT = 19;
const PITCH = THREE.MathUtils.degToRad(54);
const DISTANCE = 90;
const CHUNK_SLOTS = ['opaqueMesh', 'transparentMesh', 'waterMesh', 'lightMesh'];
/** The floor's tiles, lightened inside the arena and darkened outside it. */
const FLOOR_TINT = { inside: 1.34, outside: 0.86 };
const SHAPE_GLOW = { square: 0xffd84a, triangle: 0xff5a4a, pentagon: 0x4aa0ff };
const SHAPE_BITS = {
  square: [0xffde4d, 0xf3c935, 0xfff08a, 0xd9a827],
  triangle: [0xe2403a, 0xff6a5a, 0xb82a26, 0xff8a73],
  pentagon: [0x2f7fe0, 0x5aa6ff, 0x1d5fb5, 0x9ccaff],
};
const TREAD_BITS = [0x26292e, 0x41464d, 0x7a8089];

function hash3(x, y, z) {
  let n = Math.imul(x + 374761393, 2246822519) ^ Math.imul(z - 1013904223, 3266489917) ^ Math.imul(y + 668265263, 2654435761);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** The block for a wall voxel: mostly stone bricks, with chiselled and cracked bricks, cobblestone and smooth stone. */
export function wallBlockAt(x, y, z) {
  const B = BLOCKS, bricks = B.STONE_BRICKS ?? B.STONE;
  const r = hash3(x, y, z);
  if (r < 0.46) return bricks;
  if (r < 0.64) return B.COBBLESTONE ?? bricks;
  if (r < 0.78) return B.CHISELED_STONE_BRICKS ?? bricks;
  if (r < 0.9) return B.CRACKED_STONE_BRICKS ?? bricks;
  return B.SMOOTH_STONE ?? bricks;
}

/**
 * The arena's blocks as [x, y, z, blockId]: the floor (and a stone layer under it) out to BORDER blocks round the
 * arena, the outer wall, and every wall cell of the maze at its piece's height. Pure, for the tests.
 */
export function arenaBlocks(maze) {
  const out = [];
  const STONE = BLOCKS.STONE, FLOOR = BLOCKS.SMOOTH_STONE ?? STONE;
  const W = maze.width, D = maze.depth;
  for (let x = -BORDER; x < W + BORDER; x++) for (let z = -BORDER; z < D + BORDER; z++) {
    out.push([x, FLOOR_Y - 1, z, STONE], [x, FLOOR_Y, z, FLOOR]);
    const outside = x < 0 || z < 0 || x >= W || z >= D;
    const ring = outside && x >= -RING && z >= -RING && x < W + RING && z < D + RING;
    if (ring) for (let y = 1; y <= 3; y++) out.push([x, FLOOR_Y + y, z, wallBlockAt(x, y, z)]);
  }
  for (let cy = 0; cy < maze.rows; cy++) for (let cx = 0; cx < maze.cols; cx++) {
    const i = cy * maze.cols + cx;
    if (!maze.solid[i]) continue;
    const height = maze.heights[i] || 2;
    for (let bx = 0; bx < CELL; bx++) for (let bz = 0; bz < CELL; bz++) {
      const x = cx * CELL + bx, z = cy * CELL + bz;
      for (let y = 1; y <= height; y++) out.push([x, FLOOR_Y + y, z, wallBlockAt(x, y, z)]);
    }
  }
  return out.filter(([, , , id]) => Number.isInteger(id));
}

export const lighten = (hex, amount) => new THREE.Color(hex).lerp(new THREE.Color(0xffffff), amount).getHex();
const lerp = (a, b, t) => a + (b - a) * t;
function angleLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

/** A pool of short-lived cubes in one instanced draw: debris that falls and bounces, or sparks that float and fade. */
function createParticles(parent, geometry, material, capacity, { shadow = false } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = shadow;
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
  parent.add(mesh);
  const F = () => new Float32Array(capacity);
  const px = F(), py = F(), pz = F(), vx = F(), vy = F(), vz = F(), life = F(), max = F(), size = F(), spin = F(), grav = F(), cr = F(), cg = F(), cb = F();
  const color = new THREE.Color(), dummy = new THREE.Object3D();
  let n = 0;
  function spawn(x, y, z, svx, svy, svz, slife, ssize, hex, gravity = 0) {
    const i = n < capacity ? n++ : Math.floor(Math.random() * capacity);
    px[i] = x; py[i] = y; pz[i] = z; vx[i] = svx; vy[i] = svy; vz[i] = svz;
    life[i] = max[i] = slife; size[i] = ssize; spin[i] = Math.random() * 6; grav[i] = gravity;
    color.set(hex); cr[i] = color.r; cg[i] = color.g; cb[i] = color.b;
  }
  function update(dt) {
    for (let i = 0; i < n;) {
      life[i] -= dt;
      if (life[i] <= 0) {
        n--;
        px[i] = px[n]; py[i] = py[n]; pz[i] = pz[n]; vx[i] = vx[n]; vy[i] = vy[n]; vz[i] = vz[n]; life[i] = life[n]; max[i] = max[n];
        size[i] = size[n]; spin[i] = spin[n]; grav[i] = grav[n]; cr[i] = cr[n]; cg[i] = cg[n]; cb[i] = cb[n];
        continue;
      }
      vy[i] -= grav[i] * dt;
      px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt;
      if (grav[i] > 0 && py[i] < SURFACE_Y + size[i] / 2) { py[i] = SURFACE_Y + size[i] / 2; vy[i] *= -0.3; vx[i] *= 0.6; vz[i] *= 0.6; }
      else { const drag = Math.exp(-dt * (grav[i] > 0 ? 0.4 : 3)); vx[i] *= drag; vz[i] *= drag; if (grav[i] === 0) vy[i] *= drag; }
      spin[i] += dt * 7;
      i++;
    }
    for (let i = 0; i < n; i++) {
      const k = life[i] / max[i], s = size[i] * (k < 0.35 ? k / 0.35 : 1);
      dummy.position.set(px[i], py[i], pz[i]);
      dummy.rotation.set(spin[i], spin[i] * 0.7, 0);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.instanceColor.setXYZ(i, cr[i], cg[i], cb[i]);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }
  return { spawn, update, mesh, clear() { n = 0; mesh.count = 0; }, get count() { return n; } };
}

export function createTankRenderer(game) {
  const renderer = game.renderer, scene = game.scene;
  const owned = [];
  const keep = thing => { owned.push(thing); return thing; };

  // --- the engine's state, saved to put back --------------------------------------------------------------
  const saved = {
    background: scene.background?.isColor ? scene.background.clone() : scene.background,
    fog: scene.fog, shadows: renderer.shadowMap.enabled, shadowType: renderer.shadowMap.type, hidden: [],
  };
  for (const child of [...scene.children]) {
    if (!child.visible) continue;
    child.visible = false;
    saved.hidden.push(child);
  }
  const OUTSIDE = new THREE.Color(0xa9aeb4);
  scene.background = OUTSIDE.clone();
  scene.fog = null;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.needsUpdate = true;

  const root = new THREE.Group();
  root.name = 'blocky-tanks';
  scene.add(root);

  // --- light: a sun from the east and north, its shadows falling down and to the left on the screen --------------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8d949c, 1.55);
  const sun = new THREE.DirectionalLight(0xfff4e4, 2.35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  root.add(hemi, sun, sun.target);
  const SUN_OFFSET = new THREE.Vector3(24, 46, -20);

  const kit = createModelKit();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // --- instanced things ------------------------------------------------------------------------------------
  function instanced(geometry, material, capacity, { shadow = true } = {}) {
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = shadow;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
    root.add(mesh);
    return mesh;
  }
  const shapeMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const shapeMeshes = {
    square: instanced(kit.squareGeo, shapeMat, 200),
    triangle: instanced(kit.triangleGeo, shapeMat, 100),
    pentagon: instanced(kit.pentagonGeo, shapeMat, 60),
  };
  const haloGeo = keep(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const haloMat = keep(new THREE.MeshBasicMaterial({ map: kit.glow, transparent: true, depthWrite: false, opacity: 0.6 }));
  const halos = instanced(haloGeo, haloMat, 520, { shadow: false });
  halos.renderOrder = 1;
  const cube = keep(new THREE.BoxGeometry(1, 1, 1));
  const shellMat = keep(new THREE.MeshBasicMaterial({ map: kit.energy, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  const shells = instanced(cube, shellMat, 900, { shadow: false });
  shells.renderOrder = 3;
  const coreMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const cores = instanced(cube, coreMat, 900, { shadow: false });
  const droneMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const drones = instanced(kit.droneGeo, droneMat, 220);
  const debrisMat = keep(new THREE.MeshLambertMaterial({ color: 0xffffff }));
  const debris = createParticles(root, cube, debrisMat, 1500, { shadow: true });
  const sparkMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, depthWrite: false }));
  const sparks = createParticles(root, cube, sparkMat, 2600);
  sparks.mesh.renderOrder = 2;

  // --- the camera ------------------------------------------------------------------------------------------
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 400);
  const focus = new THREE.Vector3(0, SURFACE_Y, 0);
  let viewHeight = VIEW_HEIGHT, zoom = 1, shake = 0, aspect = 1, framed = false;
  const size = new THREE.Vector2();

  function placeCamera() {
    renderer.getSize(size);
    aspect = size.x / Math.max(1, size.y);
    const sx = shake ? (Math.random() - 0.5) * shake : 0, sz = shake ? (Math.random() - 0.5) * shake : 0;
    camera.left = (-viewHeight * aspect) / 2; camera.right = (viewHeight * aspect) / 2;
    camera.top = viewHeight / 2; camera.bottom = -viewHeight / 2;
    camera.position.set(focus.x + sx, focus.y + DISTANCE * Math.sin(PITCH), focus.z + sz + DISTANCE * Math.cos(PITCH));
    camera.lookAt(focus.x + sx, focus.y, focus.z + sz);
    camera.near = 1; camera.far = DISTANCE * 2 + 40;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The sun's shadow box: round the part of the floor in view, snapped to its texels so shadows do not crawl.
    const halfW = (viewHeight * aspect) / 2, halfD = viewHeight / Math.sin(PITCH) / 2;
    const span = Math.max(halfW, halfD) * 1.15 + 5;
    const texel = (2 * span) / sun.shadow.mapSize.x;
    const tx = Math.round(focus.x / texel) * texel, tz = Math.round(focus.z / texel) * texel;
    const cam = sun.shadow.camera;
    if (cam.right !== span) { Object.assign(cam, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 140 }); cam.updateProjectionMatrix(); }
    sun.position.set(tx + SUN_OFFSET.x, SURFACE_Y + SUN_OFFSET.y, tz + SUN_OFFSET.z);
    sun.target.position.set(tx, SURFACE_Y, tz);
    sun.target.updateMatrixWorld();
  }

  /** Follow a point (the player, or whatever the menu watches) with a soft lag; `fov` widens the view. */
  function follow(x, z, fov, dt, snap = false) {
    const k = snap || !framed ? 1 : 1 - Math.exp(-dt * 7);
    focus.x = lerp(focus.x, x, k); focus.z = lerp(focus.z, z, k);
    const wanted = VIEW_HEIGHT * fov * zoom;
    viewHeight = snap || !framed ? wanted : lerp(viewHeight, wanted, 1 - Math.exp(-dt * 3));
    framed = true;
    shake = Math.max(0, shake - dt * 1.6);
  }

  const raycaster = new THREE.Raycaster(), aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(SURFACE_Y + 1)), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  /** The point on the barrels' plane under a mouse position (client pixels). */
  function floorPoint(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(aimPlane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  const projected = new THREE.Vector3();
  /** Where a world point lands on the screen, in CSS pixels of the canvas. */
  function project(x, y, z, out = {}) {
    projected.set(x, y, z).project(camera);
    out.x = (projected.x + 1) * 0.5 * size.x;
    out.y = (1 - projected.y) * 0.5 * size.y;
    return out;
  }

  // --- the arena, written into the engine's chunks ---------------------------------------------------------
  let arena = null;
  function removeChunkMeshes() {
    for (const chunk of game.world.chunks.values()) for (const slot of CHUNK_SLOTS) {
      if (!chunk[slot]) continue;
      scene.remove(chunk[slot]);
      chunk[slot].geometry?.dispose();
      chunk[slot] = null;
    }
  }

  /** Lighten the floor tiles of the arena and darken those outside it, keeping the mesher's ambient occlusion. */
  function tintFloor(maze) {
    for (const chunk of game.world.chunks.values()) {
      for (const slot of ['opaqueMesh']) {
        const mesh = chunk[slot];
        if (!mesh) continue;
        const positions = mesh.geometry.getAttribute('position'), normals = mesh.geometry.getAttribute('normal'), colors = mesh.geometry.getAttribute('color');
        if (!positions || !normals || !colors) continue;
        for (let i = 0; i + 3 < positions.count; i += 4) {
          if (normals.getY(i) < 0.9 || Math.abs(positions.getY(i) - SURFACE_Y) > 0.01) continue;
          let cx = 0, cz = 0;
          for (let j = i; j < i + 4; j++) { cx += positions.getX(j); cz += positions.getZ(j); }
          cx /= 4; cz /= 4;
          const inside = cx >= 0 && cz >= 0 && cx < maze.width && cz < maze.depth;
          const k = inside ? FLOOR_TINT.inside : FLOOR_TINT.outside;
          for (let j = i; j < i + 4; j++) colors.setXYZ(j, colors.getX(j) * k, colors.getY(j) * k, colors.getZ(j) * k);
        }
        colors.needsUpdate = true;
      }
    }
  }

  function buildArena(maze) {
    removeChunkMeshes();
    game.chunkBatches?.clear?.();
    game.streamer?.reset?.();
    game.world.reseed(maze.seed ?? 1, 'all');
    game.world.generationMode = 'authored';
    for (const [x, y, z, id] of arenaBlocks(maze)) {
      const chunk = game.world.getOrCreateChunk(Math.floor(x / 16), Math.floor(z / 16));
      chunk.setVoxel(x & 15, y, z & 15, id);
    }
    game.world.invalidateChunkCache?.();
    for (const chunk of game.world.chunks.values()) game.rebuildChunkMesh(chunk);
    tintFloor(maze);
    for (const chunk of game.world.chunks.values()) for (const slot of CHUNK_SLOTS) {
      if (chunk[slot]) { chunk[slot].castShadow = true; chunk[slot].receiveShadow = true; }
    }
    arena = maze;
    focus.set(maze.width / 2, SURFACE_Y, maze.depth / 2);
    renderer.shadowMap.needsUpdate = true;
  }

  // --- tanks -----------------------------------------------------------------------------------------------
  const models = new Map();
  function modelFor(tank) {
    let model = models.get(tank.id);
    if (model && model.classId === tank.classId && model.colorKey === tank.color) return model;
    if (model) { root.remove(model.group); model.dispose(); }
    model = kit.makeTank(tank.classId, TANK_COLORS[tank.color] ?? 0x888888);
    model.colorKey = tank.color;
    root.add(model.group);
    models.set(tank.id, model);
    return model;
  }

  function drawTank(tank, alpha, time, dt) {
    const model = modelFor(tank);
    if (!tank.alive) { model.group.visible = false; return; }
    const x = lerp(tank.px, tank.x, alpha), z = lerp(tank.pz, tank.z, alpha);
    const shielded = tank.invulnUntil > time;
    model.group.visible = !shielded || Math.floor(time * 9) % 3 !== 0;
    model.group.position.set(x, SURFACE_Y, z);
    model.group.scale.setScalar(tank.r / BASE_RADIUS);
    model.turret.rotation.y = -tank.aim;
    // The treads face the way the tank moves (either end can lead: they never swing round by half a turn).
    const speed = Math.hypot(tank.vx, tank.vz);
    if (speed > 0.6) {
      let target = Math.atan2(tank.vz, tank.vx), diff = target - model.bodyYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > Math.PI / 2) target += Math.PI;
      model.bodyYaw = angleLerp(model.bodyYaw, target, 1 - Math.exp(-dt * 10));
    }
    model.body.rotation.y = -model.bodyYaw;
    if (model.shell) model.shell.rotation.y = -time * 1.6;
    model.barrels.forEach((barrel, i) => {
      // An auto turret turns on its own: its angle is from the world, the turret it sits on already turns by the aim.
      if (barrel.spec.kind === 'auto') barrel.holder.rotation.y = -((tank.autoAim[i] ?? tank.aim + barrel.spec.angle) - tank.aim);
      const since = time - (tank.firedAt[i] ?? -10);
      barrel.slide.position.x = -0.16 * Math.max(0, 1 - since / 0.12);
      if (barrel.flash) {
        barrel.flash.visible = since < 0.06;
        if (barrel.flash.visible) barrel.flash.scale.setScalar(1.6 * barrel.spec.width / 0.42 * (1 - since / 0.06) + 0.4);
      }
    });
    const flash = Math.max(0, 1 - (time - tank.flashAt) / 0.14);
    model.paint.emissive.setRGB(flash * 0.6, flash * 0.18, flash * 0.18);
    // A dash leaves a trail of sparks behind the treads.
    if (tank.dashUntil > time && Math.random() < 0.8) {
      sparks.spawn(x + (Math.random() - 0.5) * 0.8, SURFACE_Y + 0.25, z + (Math.random() - 0.5) * 0.8, 0, 0.6, 0, 0.35, 0.22, lighten(TANK_COLORS[tank.color], 0.45));
    }
  }

  // --- one frame -------------------------------------------------------------------------------------------
  function update(world, alpha, dt) {
    const time = world.time;
    const seen = new Set();
    for (const tank of world.tanks) { seen.add(tank.id); drawTank(tank, alpha, time, dt); }
    for (const [id, model] of models) if (!seen.has(id)) { root.remove(model.group); model.dispose(); models.delete(id); }

    // Shapes, each with a soft glow of its colour on the floor.
    const counts = { square: 0, triangle: 0, pentagon: 0 };
    let haloCount = 0;
    for (const s of world.shapes) {
      const mesh = shapeMeshes[s.type], i = counts[s.type]++;
      if (i >= mesh.instanceMatrix.count) continue;
      const x = lerp(s.px, s.x, alpha), z = lerp(s.pz, s.z, alpha);
      const grow = Math.min(1, (time - s.bornAt) / 0.35);
      dummy.position.set(x, SURFACE_Y + 0.1 + Math.sin(time * 2.2 + s.id) * 0.06, z);
      dummy.rotation.set(0, -s.angle, 0);
      dummy.scale.setScalar(Math.max(0.001, grow));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const flash = time - s.flashAt < 0.1 ? 1.9 : 1;
      mesh.instanceColor.setXYZ(i, flash, flash, flash);
      if (haloCount < halos.instanceMatrix.count) {
        dummy.position.set(x, SURFACE_Y + 0.03, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s.r * 3.4 * grow + 0.001);
        dummy.updateMatrix();
        halos.setMatrixAt(haloCount, dummy.matrix);
        color.set(SHAPE_GLOW[s.type]);
        halos.instanceColor.setXYZ(haloCount++, color.r, color.g, color.b);
      }
    }
    for (const type of Object.keys(shapeMeshes)) {
      const mesh = shapeMeshes[type];
      mesh.count = Math.min(counts[type], mesh.instanceMatrix.count);
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    }

    // Energy bullets: a translucent shell with a bright core, and a trail.
    let b = 0;
    for (const bullet of world.bullets) {
      if (b >= shells.instanceMatrix.count) break;
      const x = lerp(bullet.px, bullet.x, alpha), z = lerp(bullet.pz, bullet.z, alpha), y = SURFACE_Y + 1;
      const fade = Math.min(1, bullet.life / 0.12, (time - bullet.bornAt) / 0.03 + 0.4);
      const side = bullet.r * 2 * fade, spin = (time - bullet.bornAt) * 5;
      dummy.position.set(x, y, z);
      dummy.rotation.set(spin * 0.6, spin, 0);
      dummy.scale.setScalar(Math.max(0.001, side));
      dummy.updateMatrix();
      shells.setMatrixAt(b, dummy.matrix);
      dummy.scale.setScalar(Math.max(0.001, side * 0.42));
      dummy.updateMatrix();
      cores.setMatrixAt(b, dummy.matrix);
      const hex = TANK_COLORS[bullet.color] ?? 0xffffff;
      color.set(lighten(hex, 0.2)); shells.instanceColor.setXYZ(b, color.r, color.g, color.b);
      color.set(lighten(hex, 0.65)); cores.instanceColor.setXYZ(b, color.r, color.g, color.b);
      b++;
      if (Math.random() < dt * 30) {
        sparks.spawn(x + (Math.random() - 0.5) * bullet.r, y + (Math.random() - 0.5) * bullet.r, z + (Math.random() - 0.5) * bullet.r,
          -bullet.vx * 0.04, 0.2, -bullet.vz * 0.04, 0.3, bullet.r * 0.8, lighten(hex, 0.35));
      }
    }
    for (const mesh of [shells, cores]) { mesh.count = b; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }

    // Drones: small cubes of their owner's colour.
    let d = 0;
    for (const drone of world.drones) {
      if (d >= drones.instanceMatrix.count) break;
      dummy.position.set(lerp(drone.px, drone.x, alpha), SURFACE_Y + 0.35 + Math.sin(time * 6 + drone.id) * 0.05, lerp(drone.pz, drone.z, alpha));
      dummy.rotation.set(0, time * 2 + drone.slot, 0);
      dummy.scale.setScalar(drone.r / 0.3);
      dummy.updateMatrix();
      drones.setMatrixAt(d, dummy.matrix);
      const flash = time - drone.flashAt < 0.1 ? 1.6 : 1;
      color.set(lighten(TANK_COLORS[drone.color] ?? 0xffffff, 0.1)).multiplyScalar(flash);
      drones.instanceColor.setXYZ(d++, color.r, color.g, color.b);
    }
    drones.count = d; drones.instanceMatrix.needsUpdate = true; drones.instanceColor.needsUpdate = true;

    debris.update(dt);
    sparks.update(dt);
  }

  // --- effects for the rules' events ------------------------------------------------------------------------
  function burst(x, y, z, palette, { count = 12, speed = 4, up = 4, size = 0.16, life = 0.9, gravity = 14, glow = 0 } = {}) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.75);
      debris.spawn(x, y, z, Math.cos(a) * v, up * (0.5 + Math.random() * 0.7), Math.sin(a) * v, life * (0.7 + Math.random() * 0.6),
        size * (0.6 + Math.random() * 0.8), palette[i % palette.length], gravity);
    }
    for (let i = 0; i < glow; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * 0.6 * Math.random();
      sparks.spawn(x, y, z, Math.cos(a) * v, 0.6 + Math.random(), Math.sin(a) * v, 0.45 + Math.random() * 0.3, size * 2.2, lighten(palette[0], 0.5));
    }
  }

  function onEvent(event, playerId) {
    const tint = TANK_COLORS[event.color] ?? 0xffffff;
    switch (event.type) {
      case 'shoot': {
        const n = event.charged ? 10 : 3, c = Math.cos(event.angle), s = Math.sin(event.angle);
        for (let i = 0; i < n; i++) {
          sparks.spawn(event.x, SURFACE_Y + 1, event.z, c * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2, Math.random(), s * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2,
            0.18 + Math.random() * 0.12, event.r * (event.charged ? 1.6 : 1.1), i % 2 ? 0xfff1b8 : lighten(tint, 0.5));
        }
        break;
      }
      case 'hit':
        for (let i = 0; i < 4; i++) {
          const a = Math.random() * Math.PI * 2;
          sparks.spawn(event.x, SURFACE_Y + 0.9, event.z, Math.cos(a) * 3, 1 + Math.random() * 2, Math.sin(a) * 3, 0.25, 0.13, lighten(tint, 0.4));
        }
        if (event.player) shake = Math.max(shake, 0.25);
        break;
      case 'wall':
        burst(event.x, SURFACE_Y + 1, event.z, [0x9a9da2, 0x7d8085, lighten(tint, 0.3)], { count: 3, speed: 2, up: 2, size: 0.1, life: 0.5, glow: 2 });
        break;
      case 'shapeDie':
        burst(event.x, SURFACE_Y + 0.4, event.z, SHAPE_BITS[event.shape] ?? SHAPE_BITS.square,
          { count: event.shape === 'pentagon' ? 26 : 14, speed: event.shape === 'pentagon' ? 5 : 3.6, up: 5, size: event.shape === 'pentagon' ? 0.24 : 0.17, life: 1.1, glow: 6 });
        break;
      case 'tankDie': {
        const palette = [tint, lighten(tint, 0.3), new THREE.Color(tint).multiplyScalar(0.7).getHex(), ...TREAD_BITS];
        burst(event.x, SURFACE_Y + 0.7, event.z, palette, { count: 46, speed: 6.5, up: 7, size: 0.26, life: 1.6, glow: 14 });
        if (Math.hypot(event.x - focus.x, event.z - focus.z) < 14) shake = Math.max(shake, event.player ? 0.9 : 0.4);
        break;
      }
      case 'droneDie':
        burst(event.x, SURFACE_Y + 0.4, event.z, [tint, lighten(tint, 0.4)], { count: 6, speed: 2.5, up: 3, size: 0.12, life: 0.7, glow: 2 });
        break;
      case 'spawn': case 'upgrade': case 'levelUp': {
        const at = event.type === 'levelUp' ? null : event;
        const x = at ? at.x : focus.x, z = at ? at.z : focus.z, hex = event.type === 'levelUp' ? 0xffd84a : tint;
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          sparks.spawn(x + Math.cos(a) * 0.9, SURFACE_Y + 0.3, z + Math.sin(a) * 0.9, Math.cos(a) * 4.5, 1.2, Math.sin(a) * 4.5, 0.5, 0.2, i % 2 ? lighten(hex, 0.5) : hex);
        }
        break;
      }
      case 'ability':
        if (event.ability === 'overdrive' || event.ability === 'swarm') {
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            sparks.spawn(event.x, SURFACE_Y + 0.5, event.z, Math.cos(a) * 3, 2.5, Math.sin(a) * 3, 0.5, 0.18, lighten(tint, 0.5));
          }
        }
        break;
      default: break;
    }
  }

  function setZoom(value) { zoom = Math.max(0.75, Math.min(1.45, value)); return zoom; }
  function setShadows(on) {
    sun.castShadow = Boolean(on);
    renderer.shadowMap.needsUpdate = true;
  }

  function render() {
    placeCamera();
    renderer.getSize(size);
    renderer.setViewport(0, 0, size.x, size.y);
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.render(scene, camera);
  }

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    removeChunkMeshes();
    for (const model of models.values()) model.dispose();
    models.clear();
    root.removeFromParent();
    root.traverse(object => { if (object.isInstancedMesh) object.dispose(); });
    kit.dispose();
    sun.shadow.map?.dispose();
    for (const thing of owned) thing.dispose?.();
    for (const child of saved.hidden) child.visible = true;
    scene.background = saved.background;
    scene.fog = saved.fog;
    renderer.shadowMap.enabled = saved.shadows;
    renderer.shadowMap.type = saved.shadowType;
    renderer.shadowMap.needsUpdate = true;
  }

  return {
    camera, buildArena, update, render, follow, floorPoint, project, onEvent, setZoom, setShadows, dispose,
    get zoom() { return zoom; }, get focus() { return focus; }, get size() { return size; }, get arena() { return arena; },
    /** Screen pixels per block. */
    get ppu() { return size.y / Math.max(1, viewHeight); },
  };
}
