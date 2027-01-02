// "Iron Golem vs Warden": Deep Dark / Ancient City arena built from game blocks,
// glowing cyan soul lanterns & soul-fire braziers, sculk patches, and two breakable deepslate brick walls.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';
import { PIER_X, WALL_X } from './wardenGolemMoves.js';

export const GY = 3;
export const CHUNKS = 3;

const TEX_URL = n => `${import.meta.env?.BASE_URL ?? '/'}assets/packs/faithful_64x/${n}.png`;
async function loadTex(name) {
  const t = await new T.TextureLoader().loadAsync(TEX_URL(name));
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.NearestFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Crop frame 0 (top square W x W) from vertical animated Minecraft sprite strips (soul_lantern 64x192, soul_fire_0 64x2048). */
async function loadSpriteFrame0(name) {
  const img = await new Promise((res, rej) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = TEX_URL(name);
  });
  const sz = Math.min(img.naturalWidth, img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = sz; c.height = sz;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, sz, sz, 0, 0, sz, sz);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.NearestFilter;
  t.minFilter = T.NearestFilter;
  t.needsUpdate = true;
  return t;
}

export const PIER = { x: PIER_X - 0.85, z0: -1.45, z1: 1.05, height: 4.2, thick: 0.85 };
export const WALL = { x: WALL_X, z0: -3.2, z1: 3.2, height: 4.8, thick: 0.90 };

/** Build the Ancient City fighting corridor: keep z ∈ [-3.5, +9.0] clear of camera-blocking pillars! */
export function buildAncientCity(stage) {
  const { put, fill } = stage;
  const X0 = -12, X1 = 12, Z0 = -8, Z1 = 10, TOP = GY + 8;
  const soulSpots = [];
  const brazierSpots = [];

  for (let x = X0; x <= X1; x++) {
    for (let z = Z0; z <= Z1; z++) {
      fill(x, 0, z, x, 2, z, B.DEEPSLATE);
      const r = rand(x, z, 11);
      // Floor: polished deepslate fighting lane with sculk creeping across the outer edges & corners
      const inLane = Math.abs(z) <= 2 && x >= -6 && x <= 7;
      const sculkEdge = !inLane && ((z <= -3 && r < 0.58) || (z >= 4 && r < 0.36) || (Math.abs(x) >= 8 && r < 0.65));
      if (sculkEdge) {
        put(x, 2, z, r < 0.08 ? B.SCULK_CATALYST : B.SCULK);
        if (r > 0.42 && r < 0.50 && z <= -3 && Math.abs(x) % 3 === 1) put(x, GY, z, B.SCULK_SHRIEKER);
      } else if (inLane) {
        put(x, 2, z, z === 0 ? B.POLISHED_DEEPSLATE : r < 0.14 ? B.CRACKED_DEEPSLATE_TILES : B.DEEPSLATE_TILES);
      } else {
        put(x, 2, z, r < 0.16 ? B.CRACKED_DEEPSLATE_BRICKS : r < 0.36 ? B.COBBLED_DEEPSLATE : B.DEEPSLATE_BRICKS);
      }

      // Dramatic back colonnade walls at z = Z0 (-8) and z = Z1 (+10) so reverse-angle shots never see empty fog!
      if (z === Z0 || z === Z1) {
        for (let y = GY; y < TOP; y++) {
          const arch = ((x + 12) % 6 + 6) % 6;
          const isCol = arch === 0 || arch === 1;
          const rim = y === GY || y === TOP - 1;
          if (isCol) {
            put(x, y, z, rim ? B.CHISELED_DEEPSLATE : y === GY + 3 ? B.REINFORCED_DEEPSLATE : B.DEEPSLATE_BRICKS);
          } else if (y >= GY + 6) {
            put(x, y, z, B.DEEPSLATE_TILES);
          } else {
            put(x, y, z, rand(x, y, 17 + (z === Z1 ? 3 : 0)) < 0.18 ? B.CRACKED_DEEPSLATE_BRICKS : B.DEEPSLATE_BRICKS);
          }
        }
        // Standing alcove pillars projecting slightly inward
        if ((((x + 12) % 6) + 6) % 6 === 0) {
          const pz = z === Z0 ? -7 : 9;
          for (let y = GY; y < TOP; y++) put(x, y, pz, y === GY + 1 ? B.CHISELED_DEEPSLATE : B.DEEPSLATE_BRICKS);
        }
      }

      // Raised Ancient City Soul-Fire Braziers along the back edge (z = -6), framing the arena in cyan glow!
      if (z === -6 && (x === -8 || x === -3 || x === 2 || x === 6)) {
        put(x, GY, z, B.POLISHED_DEEPSLATE);
        put(x, GY + 1, z, B.SOUL_SAND);
        brazierSpots.push([x + 0.5, GY + 2.0, z + 0.5]);
      }

      // Hanging soul lanterns along back colonnade archways (pulled slightly forward off the pillars)
      if (z === -5 && (x === -6 || x === 0 || x === 4 || x === 9)) {
        soulSpots.push([x + 0.5, GY + 5.1, z + 0.4]);
      }
      // Opposite colonnade soul lanterns so reverse-angle Shot 5 has matching cyan mood lighting
      if (z === 8 && (x === -5 || x === -1)) {
        soulSpots.push([x + 0.5, GY + 5.1, z + 0.4]);
      }

      // High distant end walls at x = X0 / X1 so deep cavern never shows an empty horizon gap
      if (x === X0 || x === X1) {
        for (let y = GY; y < TOP; y++) {
          put(x, y, z, rand(z, y, 23) < 0.2 ? B.CRACKED_DEEPSLATE_BRICKS : B.DEEPSLATE_BRICKS);
        }
      }

      // Subtle back-wall chiseled ancient city frame behind x = +7.5..+10 (visible behind the breakable wall!)
      if (x === 9 && z >= -3 && z <= 3) {
        put(x, GY, z, B.REINFORCED_DEEPSLATE);
        put(x, GY + 1, z, Math.abs(z) === 3 ? B.REINFORCED_DEEPSLATE : B.DEEPSLATE_BRICKS);
      }

      // Towering side ruin wall behind the +z cameras only? No — keep open behind camera for clean skylight fill!
      if (z === -7 && x >= -10 && x <= 10 && rand(x, z, 31) < 0.14) {
        put(x, GY, z, B.SCULK_SENSOR);
      }
    }
  }

  return { soulSpots, brazierSpots, top: TOP };
}

/** Add glowing cyan soul-fire flames, hanging soul lanterns & dramatic point lights in the Ancient City. */
export async function lightAncientCity(scene, { soulSpots, brazierSpots }) {
  const g = new T.Group();
  g.name = 'ancient city lights';
  scene.add(g);

  const [lanternTex, fireTex] = await Promise.all([loadSpriteFrame0('soul_lantern'), loadSpriteFrame0('soul_fire_0')]);
  const lanternMat = new T.MeshBasicMaterial({ map: lanternTex, alphaTest: 0.4, side: T.DoubleSide, color: new T.Color('#8bf5ff').multiplyScalar(1.35) });
  const chainMat = new T.MeshStandardMaterial({ color: '#2b313a', roughness: 0.6, metalness: 0.6 });
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: 0.35, transparent: true, side: T.DoubleSide, color: new T.Color('#6ef2ff').multiplyScalar(1.5) });

  const lights = [];
  for (const [lx, ly, lz] of soulSpots) {
    // Hanging chain down from high arch beam
    const chain = new T.Mesh(new T.BoxGeometry(0.08, 3.0, 0.08), chainMat);
    chain.position.set(lx, ly + 1.85, lz);
    g.add(chain);
    // Crossed billboard soul lantern sprite
    for (const ry of [0, Math.PI / 2]) {
      const m = new T.Mesh(new T.PlaneGeometry(0.75, 0.85), lanternMat);
      m.position.set(lx, ly, lz);
      m.rotation.y = ry;
      g.add(m);
    }
    const p = new T.PointLight(0x3ce6ff, 12, 14, 1.5);
    p.position.set(lx, ly - 0.1, lz + 0.6);
    scene.add(p);
    lights.push(p);
  }

  for (const [bx, by, bz] of brazierSpots) {
    for (const ry of [Math.PI / 4, -Math.PI / 4]) {
      const f = new T.Mesh(new T.PlaneGeometry(1.05, 1.15), fireMat);
      f.position.set(bx, by + 0.42, bz);
      f.rotation.y = ry;
      g.add(f);
    }
    const p = new T.PointLight(0x2cd8ff, 16, 15, 1.45);
    p.position.set(bx, by + 0.9, bz + 0.8);
    scene.add(p);
    lights.push(p);
  }

  // Warm subtle torch rim fill on the left/front so Iron Golem's bright silver body pops sharply against cool cyan!
  const warmFill = new T.PointLight(0xffcf8f, 18, 22, 1.4);
  warmFill.position.set(-4.5, GY + 3.8, 5.2);
  scene.add(warmFill);
  lights.push(warmFill);

  const warmRight = new T.PointLight(0xffd7a4, 14, 22, 1.4);
  warmRight.position.set(4.5, GY + 3.6, 5.5);
  scene.add(warmRight);
  lights.push(warmRight);

  return { group: g, lights };
}

// ------------------------------------------------------------------ Breakable deepslate brick walls (quarter-block states)
const CELL = 0.25;
export async function createDeepslateWall({ scene, x, z0, z1, height, layers, states, tint = '#8a919c', name = 'deepslate wall' }) {
  const [tile, core] = await Promise.all([loadTex('deepslate_bricks'), loadTex('cobbled_deepslate')]);
  const cracks = await Promise.all([1, 3, 5, 7, 9].map(i => loadTex('destroy_stage_' + i)));
  const mats = {
    tile: new T.MeshStandardMaterial({ map: tile, color: tint, roughness: 0.72 }),
    core: new T.MeshStandardMaterial({ map: core, color: '#5c626c', roughness: 0.92 }),
  };
  const crackMats = cracks.map(map => new T.MeshBasicMaterial({
    map, color: '#0b0f14', transparent: true, opacity: 0.86, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  const cols = Math.round((z1 - z0) / CELL);
  const rows = Math.round(height / CELL);
  const dz = (z1 - z0) / cols;
  const group = new T.Group();
  group.name = name;
  group.position.y = GY;
  scene.add(group);

  const build = s => {
    const g = new T.Group();
    const geo = { tile: soup(), core: soup() };
    const crk = crackMats.map(() => soup());
    let x0 = x;
    layers.forEach((L, layer) => {
      const lx = x0 + L.thick / 2;
      x0 += L.thick;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cell = { r, c, layer, y: (r + 0.5) * CELL, z: z0 + (c + 0.5) * dz };
        if (s.gone?.(cell)) continue;
        const p = s.push?.(cell) ?? null;
        const hw = L.thick / 2, hh = CELL / 2, hz = dz / 2;
        const u0 = (c % 4) / 4, v0 = (r % 4) / 4;
        geo[L.kind].box([lx + (p?.x ?? 0), cell.y, cell.z], [hw, hh, hz], [u0, v0, 0.25], p?.turn ?? 0);
        const stage = L.face ? s.crack?.(cell) ?? -1 : -1;
        if (stage >= 0) crk[Math.min(4, stage)].quad(
          L.face < 0 ? lx - hw - 0.005 + (p?.x ?? 0) : lx + hw + 0.005 + (p?.x ?? 0),
          cell.y, cell.z, hh, hz, [u0, v0, 0.25], L.face
        );
      }
    });
    for (const k of ['tile', 'core']) {
      const m = new T.Mesh(geo[k].done(), mats[k]);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    crk.forEach((q, i) => {
      if (q.n) {
        const m = new T.Mesh(q.done(), crackMats[i]);
        m.renderOrder = 1;
        g.add(m);
      }
    });
    g.visible = false;
    group.add(g);
    return { from: s.from, g };
  };

  const built = states.map(build);
  return {
    group,
    update(t) {
      const now = built.findLast(s => t >= s.from - 1e-6) ?? built[0];
      for (const s of built) s.g.visible = s === now;
    },
    states: built,
  };
}

function soup() {
  const P = [], N = [], U = [], I = [];
  let n = 0;
  const face = (o, a, b, nn, uv) => {
    const k = P.length / 3;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      P.push(o[0] + a[0] * i + b[0] * j, o[1] + a[1] * i + b[1] * j, o[2] + a[2] * i + b[2] * j);
      N.push(...nn);
      U.push(uv[0] + (i + 1) / 2 * uv[2], uv[1] + (j + 1) / 2 * uv[2]);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    n++;
  };
  return {
    get n() { return n; },
    box([x, y, z], [w, h, d], uv, turn = 0) {
      const cs = Math.cos(turn), sn = Math.sin(turn), X = [cs, 0, -sn], Z = [sn, 0, cs];
      const k = (v, m) => [v[0] * m, 0, v[2] * m], o = (v, m) => [x + v[0] * m, y, z + v[2] * m];
      face(o(X, w), k(Z, -d), [0, h, 0], X, uv);
      face(o(X, -w), k(Z, d), [0, h, 0], [-X[0], 0, -X[2]], uv);
      face(o(Z, d), k(X, w), [0, h, 0], Z, uv);
      face(o(Z, -d), k(X, -w), [0, h, 0], [-Z[0], 0, -Z[2]], uv);
      face([x, y + h, z], k(X, w), k(Z, -d), [0, 1, 0], uv);
      face([x, y - h, z], k(X, w), k(Z, d), [0, -1, 0], uv);
    },
    quad(x, y, z, h, d, uv, side) {
      face([x, y, z], [0, 0, side < 0 ? d : -d], [0, h, 0], [side < 0 ? -1 : 1, 0, 0], uv);
    },
    done() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeBoundingSphere();
      return g;
    },
  };
}

export const noise2 = (a, b, s = 1) => rand(Math.round(a * 97), Math.round(b * 89), s);
