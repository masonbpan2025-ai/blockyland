// The picture of a game: its blocks, balls, paddle, power-ups, the walls round it and the world behind it. It is drawn
// from the rules' state each frame, so any state can be shown at any time (the menu's demo, then the player's game).
// It knows nothing of WebGL or the page (renderer.js does), so the tests can build it.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { KINDS, POWERS } from '../logic/blocks.js';
import { FIELD, STAGES } from '../logic/stages.js';
import { BALL_RADIUS, PADDLE, MAX_BALLS } from '../logic/world.js';
import { blockTextures, stoneBrickTexture, plateTexture, cloudTexture, crackTexture, powerTexture, skyTexture } from './textures.js';

const { width: W, height: H } = FIELD;
const MAX_BRICKS = 180, MAX_PARTICLES = 900, TRAIL = 16;
const THEMES = {
  meadow: { sky: [0x0b1740, 0x2b5a86], glow: 0x4ff0ff, grid: 0x2f7f8f, float: ['grass', 'dirt'] },
  cave: { sky: [0x070b1c, 0x21405c], glow: 0x5fd4ff, grid: 0x2c5f92, float: ['stone', 'diamond_ore'] },
  ember: { sky: [0x14081c, 0x6a2430], glow: 0xffa040, grid: 0x8f3a30, float: ['magma', 'bricks'] },
  violet: { sky: [0x0c0a30, 0x4a2a7c], glow: 0xc07cff, grid: 0x5a4ab0, float: ['obsidian', 'emerald'] },
  castle: { sky: [0x081028, 0x24466e], glow: 0x5fe6ff, grid: 0x2c4a70, float: ['cobble', 'grass'] },
};
const PADDLE_LOOKS = {
  diamond: { main: 0x2f8fa8, trim: 0x7deff5, dark: 0x1c3e55, glow: 0x6ff6ff },
  lapis: { main: 0xe4e9f2, trim: 0x2f62d0, dark: 0x8d97a8, glow: 0x5c9bff },
  redstone: { main: 0xeceaea, trim: 0xd02a20, dark: 0x3c3c42, glow: 0xff5a48 },
  gold: { main: 0xf3c233, trim: 0xd83a26, dark: 0x3c3c42, glow: 0xffe066 },
};
/** Blocks that give their own light, and how much. */
const EMISSIVE = { magma: 0.9, eye: 2.6, redstone: 0.35, diamond: 0.25, emerald: 0.2, gold: 0.15 };

const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

/** Put the camera where the whole field fits between the HUD's margins, given in pixels. */
export function fitCamera(camera, width, height, margin = { top: 70, bottom: 24, side: 10 }) {
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  const corners = [[-1.1, -0.2], [W + 1.1, -0.2], [-1.1, H + 0.9], [W + 1.1, H + 0.9]].flatMap(([x, y]) => [-0.7, 0.7].map(z => [x, y, z]));
  const point = new THREE.Vector3(), limitX = 1 - 2 * margin.side / width, high = 1 - 2 * margin.top / height, low = -1 + 2 * margin.bottom / height;
  // Slide the view up or down so the field sits in the middle of the free part, then stand as near as fits.
  const place = distance => {
    const shift = (high + low) / 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(W / 2, H / 2 - shift - distance * 0.1, distance);
    camera.lookAt(W / 2, H / 2 - shift, 0);
    camera.updateMatrixWorld();
  };
  const fits = () => corners.every(c => { point.set(...c).project(camera); return Math.abs(point.x) <= limitX && point.y <= high && point.y >= low; });
  let near = 8, far = 200;
  for (let i = 0; i < 24; i++) { const mid = (near + far) / 2; place(mid); if (fits()) far = mid; else near = mid; }
  place(far);
  return far;
}

/** A ball made of little cubes. */
function voxelBall() {
  const cell = BALL_RADIUS * 2 / 5, cubes = [];
  for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) {
    const d = Math.hypot(x, y, z);
    if (d <= 2.5 && d > 1.3) cubes.push(new THREE.BoxGeometry(cell * 0.92, cell * 0.92, cell * 0.92).translate(x * cell, y * cell, z * cell));
  }
  const merged = mergeGeometries(cubes);
  for (const cube of cubes) cube.dispose();
  return merged;
}

export function createBreakerScene({ calm = false } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.5, 260);
  const owned = new Set(), own = thing => { owned.add(thing); return thing; };
  const cube = own(new THREE.BoxGeometry(1, 1, 1));
  const dummy = new THREE.Object3D(), tint = new THREE.Color(), vector = new THREE.Vector3();

  function instanced(geometry, material, count) {
    const mesh = own(new THREE.InstancedMesh(geometry, material, count));
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.setColorAt(0, tint.set(0xffffff));
    scene.add(mesh);
    return mesh;
  }
  function put(mesh, index, color) {
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    if (color) mesh.setColorAt(index, color);
  }
  function flush(mesh, count) {
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  // --- light ---
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x4a4060, 2.1));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sun.position.set(-5, 12, 16);
  const ballLight = new THREE.PointLight(0x7df4ff, 14, 7, 1.6), blastLight = new THREE.PointLight(0xffa040, 0, 14, 1.4);
  scene.add(sun, ballLight, blastLight);

  // --- blocks: one instanced mesh for each kind ---
  const textures = blockTextures(), brickMeshes = {}, brickMaterials = {};
  for (const [kind, art] of Object.entries(textures)) {
    const clear = Boolean(KINDS[kind].pass);
    const material = map => own(new THREE.MeshLambertMaterial({
      map: own(map), transparent: clear, depthWrite: !clear,
      ...(EMISSIVE[kind] ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: EMISSIVE[kind] } : {}),
    }));
    if (art.side) {
      const side = material(art.side), top = material(art.top), bottom = art.bottom ? material(art.bottom) : top;
      brickMaterials[kind] = [side, side, top, bottom, side, side];
    } else brickMaterials[kind] = material(art);
    brickMeshes[kind] = instanced(cube, brickMaterials[kind], MAX_BRICKS);
  }
  const cracks = [false, true].map(heavy => instanced(cube, own(new THREE.MeshBasicMaterial({ map: own(crackTexture(heavy)), transparent: true, depthWrite: false })), MAX_BRICKS));

  // --- walls ---
  const plate = own(plateTexture()), glow = own(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const steel = own(new THREE.MeshLambertMaterial({ map: plate, color: 0x59626f }));
  const wallMaterial = height => {
    const map = own(stoneBrickTexture());
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1, height);
    return own(new THREE.MeshLambertMaterial({ map }));
  };
  function box(parent, material, w, h, d, x, y, z) {
    const mesh = new THREE.Mesh(cube, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const sideWall = wallMaterial(H + 1);
  for (const [x, inner] of [[-0.55, 0.52], [W + 0.55, -0.52]]) {
    box(scene, sideWall, 1, H + 1, 1.3, x, H / 2, 0);
    box(scene, glow, 0.08, H, 0.14, x + inner, H / 2, 0.55);
    box(scene, glow, 0.12, H, 0.06, x, H / 2, 0.67);
    for (let y = 0; y <= H; y += H / 4) box(scene, steel, 1.2, 0.7, 1.5, x, y, 0);
  }
  box(scene, sideWall, W, 0.6, 1.3, W / 2, H + 0.35, 0);
  box(scene, glow, W, 0.08, 0.14, W / 2, H + 0.04, 0.55);
  const panel = own(new THREE.MeshBasicMaterial({ color: 0x050812, transparent: true, opacity: 0.5, depthWrite: false }));
  box(scene, panel, W, H + 1, 0.02, W / 2, H / 2, -1.2);

  // --- the world behind ---
  const skies = {}, world = new THREE.Group();
  scene.add(world);
  const random = (() => { let a = 77; return () => { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x7fffffff; }; })();
  const starPlaces = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) starPlaces.set([W / 2 + (random() - 0.5) * 190, H / 2 + (random() - 0.35) * 110, -70 - random() * 20], i * 3);
  const starShape = own(new THREE.BufferGeometry());
  starShape.setAttribute('position', new THREE.BufferAttribute(starPlaces, 3));
  world.add(new THREE.Points(starShape, own(new THREE.PointsMaterial({ color: 0xdcecff, size: 0.45 }))));
  const grid = new THREE.GridHelper(200, 66, 0xffffff, 0xffffff);
  own(grid.geometry); own(grid.material);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.position.set(W / 2, -5, -60);
  world.add(grid);
  const cloudMaterial = own(new THREE.MeshBasicMaterial({ map: own(cloudTexture()), color: 0x8fa6cc, transparent: true, opacity: 0.28, depthWrite: false }));
  const clouds = Array.from({ length: 7 }, (_, i) => {
    const cloud = new THREE.Group();
    for (let k = 0; k < 4; k++) box(cloud, cloudMaterial, 5 + random() * 5, 1.2, 3, k * 3 - 4, Math.floor(random() * 2) * 1.2, 0);
    cloud.position.set((i - 3) * 22, 12 + random() * 18, -48);
    world.add(cloud);
    return cloud;
  });
  // The Goliath's night: a moon, hills and two towers.
  const castle = new THREE.Group();
  world.add(castle);
  const moon = own(new THREE.MeshBasicMaterial({ color: 0xdfeeff })), hill = own(new THREE.MeshBasicMaterial({ color: 0x14233f }));
  const tower = own(new THREE.MeshBasicMaterial({ color: 0x223450 })), lamp = own(new THREE.MeshBasicMaterial({ color: 0xffb34a }));
  for (const [x, y, w, h] of [[0, 0, 5, 7], [0, 0, 7, 5]]) box(castle, moon, w, h, 1, 27 + x, 32 + y, -60);
  for (let i = -9; i <= 9; i++) box(castle, hill, 9, 10 + Math.abs(Math.sin(i * 2.1)) * 12, 4, W / 2 + i * 8, 0, -58);
  for (const side of [-1, 1]) {
    const x = W / 2 + side * 21;
    box(castle, tower, 6, 28, 6, x, 6, -42);
    for (const k of [-1, 0, 1]) box(castle, tower, 1.6, 2, 7, x + k * 2.7, 21, -42);
    box(castle, lamp, 1, 2, 0.2, x, 13, -38.9);
  }
  const FLOATERS = Array.from({ length: 22 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (10 + random() * 22) + W / 2, y: random() * 26 - 4, z: -4 - random() * 20, size: 0.7 + random() * 1.8, turn: random() * 6, speed: 0.15 + random() * 0.35,
  }));
  const floatMeshes = {};
  for (const kind of new Set(Object.values(THEMES).flatMap(t => t.float))) floatMeshes[kind] = instanced(cube, brickMaterials[kind], FLOATERS.length);

  // --- balls and their trails ---
  const ballShape = own(voxelBall());
  const iceBall = own(new THREE.MeshLambertMaterial({ color: 0xbffcff, emissive: 0x4fe8ff, emissiveIntensity: 1.5 }));
  const balls = Array.from({ length: MAX_BALLS }, () => { const mesh = new THREE.Mesh(ballShape, iceBall); scene.add(mesh); return mesh; });
  const additive = () => own(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  const trailMesh = instanced(cube, additive(), MAX_BALLS * TRAIL), trails = new Map();

  // --- the paddle: a middle that stretches between two ends that do not ---
  const paddle = new THREE.Group();
  scene.add(paddle);
  const skin = Object.fromEntries(['main', 'trim', 'dark'].map(part => [part, own(new THREE.MeshLambertMaterial({ map: plate }))]));
  const paddleGlow = own(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const depth = 1.1, tall = PADDLE.height;
  const middle = new THREE.Group();
  paddle.add(middle);
  box(middle, skin.main, 1, tall * 0.8, depth * 0.86, 0, 0, 0);
  box(middle, skin.dark, 0.72, tall * 0.5, depth, 0, -0.02, 0);
  box(middle, paddleGlow, 0.6, tall * 0.14, depth + 0.04, 0, -0.02, 0);
  box(middle, skin.trim, 0.42, tall * 0.94, depth * 0.6, 0, 0, 0);
  const ends = [-1, 1].map(side => {
    const end = new THREE.Group();
    box(end, skin.trim, 0.34, tall, depth, side * 0.1, 0, 0);
    box(end, skin.dark, 0.14, tall * 0.92, depth * 0.94, side * -0.14, 0, 0);
    box(end, paddleGlow, 0.08, tall * 0.96, depth * 0.98, side * -0.24, 0, 0);
    box(end, skin.main, 0.1, tall * 0.7, depth * 0.7, side * 0.3, 0, 0);
    paddle.add(end);
    return end;
  });
  let shownSkin = null, squash = 0;

  // --- falling things ---
  const capsuleMeshes = Object.fromEntries(Object.entries(POWERS).map(([name, { color }]) => {
    const map = own(powerTexture(name, color));
    return [name, instanced(cube, own(new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.9 })), 8)];
  }));
  const boulderMesh = instanced(cube, brickMaterials.cobble, 16);
  const maw = own(new THREE.MeshBasicMaterial({ color: 0x2a0508 }));
  const mouth = box(scene, maw, 3.9, 2.6, 0.2, W / 2, 12.6, -0.45);

  // --- pieces, flashes and lightning ---
  const particles = [], solid = instanced(cube, own(new THREE.MeshLambertMaterial({ color: 0xffffff })), MAX_PARTICLES);
  const sparks = instanced(cube, additive(), MAX_PARTICLES);
  function emit(x, y, { count, color, speed = 5, size = 0.16, life = 0.8, gravity = 14, glowing = false, up = 0 }) {
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const angle = Math.random() * Math.PI * 2, push = speed * (0.3 + Math.random() * 0.7);
      particles.push({
        x: x + (Math.random() - 0.5) * 0.5, y: y + (Math.random() - 0.5) * 0.5, z: (Math.random() - 0.5) * 0.8,
        vx: Math.cos(angle) * push, vy: Math.sin(angle) * push + up, vz: Math.random() * push * 0.9,
        spin: (Math.random() - 0.5) * 14, size: size * (0.6 + Math.random() * 0.8), age: 0, life: life * (0.6 + Math.random() * 0.6), gravity, glowing, color,
      });
    }
  }
  const flashes = [], flashMesh = instanced(cube, additive(), 40);
  let shake = 0;

  function onEvent(event) {
    const { x, y } = event;
    switch (event.type) {
      case 'break': case 'shatter': {
        const { color } = KINDS[event.kind];
        emit(x, y, { count: event.type === 'shatter' ? 5 : 11, color, size: 0.2 * (event.size ?? 1), speed: 5.5, life: 0.9 });
        emit(x, y, { count: 4, color, glowing: true, size: 0.1, speed: 8, life: 0.4, gravity: 4 });
        break;
      }
      case 'hit': emit(x, y - 0.4, { count: 5, color: KINDS[event.kind].color, size: 0.12 }); break;
      case 'clang': emit(x, y, { count: 5, color: 0xa88cff, glowing: true, size: 0.08, speed: 7, life: 0.3 }); break;
      case 'paddle': squash = 1; emit(x, y, { count: 9, color: 0xffc060, glowing: true, size: 0.09, speed: 6, life: 0.35, up: 3 }); break;
      case 'explode':
        flashes.push({ x, y, age: 0, life: 0.32, size: 3.4, color: 0xffa030 });
        emit(x, y, { count: 26, color: 0xff8a20, glowing: true, size: 0.24, speed: 11, life: 0.5, gravity: 2 });
        emit(x, y, { count: 12, color: 0x9a9a9a, size: 0.26, speed: 4, life: 0.9, gravity: -2 });
        blastLight.position.set(x, y, 2.5); blastLight.intensity = 90;
        shake = Math.max(shake, 0.32);
        break;
      case 'bolt':
        flashes.push({ x, y, age: 0, life: 0.25, size: 0.35, color: 0xffee80, bolt: true });
        emit(x, y, { count: 10, color: 0xffee80, glowing: true, size: 0.12, speed: 8, life: 0.35 });
        shake = Math.max(shake, 0.12);
        break;
      case 'power': emit(x, y, { count: 22, color: POWERS[event.power].color, glowing: true, size: 0.13, speed: 7, life: 0.6, up: 5, gravity: 8 }); break;
      case 'stun': emit(x, y, { count: 24, color: 0x747a7a, size: 0.24, speed: 7 }); shake = Math.max(shake, 0.45); break;
      case 'roar': shake = 0.7; break;
      case 'lost': shake = Math.max(shake, 0.3); break;
      case 'won': flashes.push({ x: W / 2, y: 12, age: 0, life: 0.7, size: 9, color: 0xffc060 }); shake = 1; break;
      default: break;
    }
  }

  // --- drawing a state ---------------------------------------------------------------------------------------

  function drawBricks(state) {
    const counts = {}, cracked = [0, 0];
    for (const kind of Object.keys(brickMeshes)) counts[kind] = 0;
    for (const brick of state.bricks) {
      if (brick.hp <= 0 || counts[brick.kind] >= MAX_BRICKS) continue;
      // At the start of a stage the blocks pop in, from the top row down.
      const grown = Math.min(1, Math.max(0, (state.stageTime - (H - brick.y) * 0.05 - brick.x * 0.015) * 5 + 0.02));
      const since = state.time - brick.hitAt, hit = since >= 0 && since < 0.3 ? 1 - since / 0.3 : 0;
      dummy.position.set(brick.x, brick.y + hit * 0.08, -hit * 0.25);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(brick.size * 0.97 * grown);
      put(brickMeshes[brick.kind], counts[brick.kind]++, tint.setScalar(1 + hit * 1.6));
      const full = KINDS[brick.kind].hp;
      if (brick.hp < full && full !== Infinity) {
        const heavy = brick.hp / full < 0.5 ? 1 : 0;
        dummy.scale.multiplyScalar(1.015);
        put(cracks[heavy], cracked[heavy]++);
      }
    }
    for (const [kind, mesh] of Object.entries(brickMeshes)) flush(mesh, counts[kind]);
    cracks.forEach((mesh, i) => flush(mesh, cracked[i]));
  }

  function drawBalls(state, dt, time) {
    const fire = state.effects.fire > 0, seen = new Set();
    let count = 0;
    balls.forEach((mesh, i) => {
      const ball = state.balls[i];
      mesh.visible = Boolean(ball);
      if (!ball) return;
      mesh.geometry = fire ? cube : ballShape;
      mesh.material = fire ? brickMaterials.magma : iceBall;
      mesh.scale.setScalar(fire ? BALL_RADIUS * 2.1 : 1);
      mesh.position.set(ball.x, ball.y, 0);
      mesh.rotation.x += dt * 5;
      mesh.rotation.y += dt * 3.4;
      seen.add(ball.id);
      let trail = trails.get(ball.id);
      if (!trail) trails.set(ball.id, trail = []);
      if (dt > 0) trail.unshift([ball.x, ball.y]);
      trail.length = Math.min(trail.length, TRAIL);
      trail.forEach(([x, y], k) => {
        const left = 1 - k / TRAIL;
        dummy.position.set(x, y, -0.05);
        dummy.rotation.set(0, 0, time * 3 + k);
        dummy.scale.setScalar(BALL_RADIUS * 1.5 * left);
        put(trailMesh, count++, tint.set(fire ? 0xff7a18 : 0x38cfee).multiplyScalar(left * 0.6));
      });
      if (fire && dt > 0 && Math.random() < 0.5) emit(ball.x, ball.y, { count: 1, color: 0xffa030, glowing: true, size: 0.14, speed: 2, life: 0.4, gravity: -3 });
    });
    for (const id of trails.keys()) if (!seen.has(id)) trails.delete(id);
    flush(trailMesh, count);
    const first = state.balls[0];
    // Dimmed, not hidden: a change in the number of lights would rebuild every material.
    ballLight.intensity = first ? 14 : 0;
    if (first) ballLight.position.set(first.x, first.y, 1.2);
    ballLight.color.set(fire ? 0xff8a30 : 0x7df4ff);
  }

  function drawPaddle(state, dt, time) {
    const p = state.paddle;
    if (p.skin !== shownSkin) {
      shownSkin = p.skin;
      const look = PADDLE_LOOKS[p.skin];
      for (const part of ['main', 'trim', 'dark']) skin[part].color.set(look[part]);
    }
    const stunned = state.effects.stun > 0;
    paddleGlow.color.set(stunned ? 0xff3020 : PADDLE_LOOKS[p.skin].glow).multiplyScalar(stunned ? 1 + Math.sin(time * 30) * 0.6 : 1.5);
    squash = Math.max(0, squash - dt * 7);
    paddle.position.set(p.x + (stunned ? Math.sin(time * 60) * 0.04 : 0), PADDLE.y - squash * 0.12, 0);
    paddle.rotation.z = THREE.MathUtils.clamp(-p.vx * 0.004, -0.1, 0.1);
    paddle.visible = state.phase !== 'over';
    middle.scale.x = Math.max(0.1, p.width - 0.6);
    ends.forEach((end, i) => { end.position.x = (i ? 1 : -1) * (p.width / 2 - 0.35); });
    if (dt > 0 && Math.abs(p.vx) > 6 && paddle.visible) {
      emit(p.x - Math.sign(p.vx) * p.width / 2, PADDLE.y, { count: 1, color: PADDLE_LOOKS[p.skin].glow, glowing: true, size: 0.1, speed: 2, life: 0.35, gravity: 0 });
    }
  }

  function drawFalling(state, time) {
    const counts = {};
    for (const name of Object.keys(capsuleMeshes)) counts[name] = 0;
    for (const c of state.capsules) {
      if (counts[c.power] >= 8) continue;
      dummy.position.set(c.x, c.y, 0.2);
      dummy.rotation.set(0.25, Math.sin(time * 2.5 + c.id) * 0.7, 0);
      dummy.scale.setScalar(0.74);
      put(capsuleMeshes[c.power], counts[c.power]++);
    }
    for (const [name, mesh] of Object.entries(capsuleMeshes)) flush(mesh, counts[name]);
    const boulders = state.boulders.slice(0, 16);
    boulders.forEach((b, i) => {
      dummy.position.set(b.x, b.y, 0);
      dummy.rotation.set(time * 4, time * 3 + b.id, 0);
      dummy.scale.setScalar(b.size);
      put(boulderMesh, i, tint.setScalar(1));
    });
    flush(boulderMesh, boulders.length);
    mouth.visible = Boolean(state.boss && state.boss.hp > 0 && state.bricks.length && state.stageTime > 0.6);
    if (mouth.visible) mouth.position.x = W / 2 + state.boss.offset;
  }

  function drawPieces(dt) {
    let solids = 0, lights = 0;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const left = 1 - p.age / p.life;
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.age * p.spin, p.age * p.spin * 0.7, 0);
      dummy.scale.setScalar(p.size * (p.glowing ? left : Math.min(1, left * 3)));
      tint.set(p.color);
      if (p.glowing) put(sparks, lights++, tint.multiplyScalar(1.6)); else put(solid, solids++, tint);
    }
    flush(solid, solids);
    flush(sparks, lights);

    let count = 0;
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.age += dt;
      if (f.age >= f.life) { flashes.splice(i, 1); continue; }
      const t = f.age / f.life;
      dummy.rotation.set(0, 0, f.bolt ? 0 : t * 1.2);
      tint.set(f.color).multiplyScalar(1.8 * (1 - t));
      if (f.bolt) {
        // A stroke from the top of the field, in steps from side to side.
        const parts = 6, bottom = f.y, span = Math.max(0.5, H - bottom);
        for (let k = 0; k < parts && count < 40; k++) {
          dummy.position.set(f.x + (k % 2 ? 0.22 : -0.22) * (k ? 1 : 0), bottom + (k + 0.5) * span / parts, 0.6);
          dummy.scale.set(0.16, span / parts * 1.05, 0.16);
          put(flashMesh, count++, tint);
        }
      } else if (count < 40) {
        dummy.position.set(f.x, f.y, 0.3);
        dummy.scale.setScalar(f.size * (0.3 + 0.7 * Math.sqrt(t)));
        put(flashMesh, count++, tint);
      }
    }
    flush(flashMesh, count);
  }

  let shownTheme = null;
  function drawWorld(state, time) {
    const name = STAGES[state.stage].theme, theme = THEMES[name];
    if (name !== shownTheme) {
      shownTheme = name;
      scene.background = skies[name] ??= own(skyTexture(...theme.sky));
      grid.material.color.set(theme.grid);
      castle.visible = name === 'castle';
      glow.color.set(theme.glow).multiplyScalar(1.5);
    }
    const drift = calm ? 0 : time;
    clouds.forEach((cloud, i) => { cloud.position.x = ((i * 22 + drift * 0.6) % 154) - 77 + W / 2; });
    grid.position.z = -60 + (drift * 1.2) % (200 / 66);
    const counts = {};
    for (const kind of Object.keys(floatMeshes)) counts[kind] = 0;
    FLOATERS.forEach((f, i) => {
      const kind = theme.float[i % theme.float.length];
      dummy.position.set(f.x, f.y + Math.sin(drift * f.speed + f.turn) * 0.8, f.z);
      dummy.rotation.set(f.turn + drift * f.speed * 0.5, f.turn + drift * f.speed, 0);
      dummy.scale.setScalar(f.size);
      put(floatMeshes[kind], counts[kind]++, tint.setScalar(0.7));
    });
    for (const [kind, mesh] of Object.entries(floatMeshes)) flush(mesh, counts[kind]);
  }

  // --- the camera ---
  let size = { width: 1, height: 1 };
  const rest = new THREE.Vector3();
  function resize(width, height, margin) {
    size = { width: Math.max(1, width), height: Math.max(1, height) };
    fitCamera(camera, size.width, size.height, margin);
    rest.copy(camera.position);
  }

  /** Draw `state`. `dt` is 0 while the game is held, which holds the pieces in the air too. */
  function update(state, dt, time) {
    drawWorld(state, time);
    drawBricks(state);
    drawBalls(state, dt, time);
    drawPaddle(state, dt, time);
    drawFalling(state, time);
    drawPieces(dt);
    blastLight.intensity *= 1 - damp(9, dt);
    shake = Math.max(0, shake - dt * 1.6);
    const wobble = calm ? 0 : shake * shake * 1.2;
    camera.position.set(rest.x + Math.sin(time * 71) * wobble, rest.y + Math.cos(time * 83) * wobble, rest.z);
    camera.updateMatrixWorld();
  }

  return {
    scene, camera, resize, update, onEvent,
    /** Forget everything in flight, when another game is to be shown. */
    reset() { particles.length = 0; flashes.length = 0; trails.clear(); shake = 0; blastLight.intensity = 0; },
    /** The field's x under a point of the page. */
    fieldX(px, py) {
      vector.set(px / size.width * 2 - 1, 1 - py / size.height * 2, 0.5).unproject(camera).sub(camera.position);
      return camera.position.x + vector.x * (-camera.position.z / vector.z);
    },
    /** Where a place in the field is on the page, in pixels. */
    toPage(x, y) {
      vector.set(x, y, 0.5).project(camera);
      return { x: (vector.x + 1) / 2 * size.width, y: (1 - vector.y) / 2 * size.height };
    },
    get pieces() { return particles.length; },
    dispose() { for (const thing of owned) thing.dispose(); owned.clear(); scene.clear(); },
  };
}
