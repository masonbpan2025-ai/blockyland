// Authentic Minecraft-style 3D extruded swords & pixel-art held items built directly from
// public/assets/items/*.png (16x16 sprites -> merged vertex-colored voxel geometry, zero internal faces).
import * as T from 'three';

const BASE = import.meta.env?.BASE_URL ?? '/';
const imgCache = new Map();

async function loadPixels(url) {
  if (imgCache.has(url)) return imgCache.get(url);
  const promise = (async () => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      // Minimal 16x16 stepped fallback for headless Node unit tests with no DOM
      const data = new Uint8ClampedArray(16 * 16 * 4);
      const isGold = /gold/i.test(url);
      const c = isGold ? [238, 200, 52, 255] : [64, 224, 212, 255];
      for (let i = 2; i < 15; i++) {
        const idx = ((15 - i) * 16 + i) * 4;
        data[idx] = c[0]; data[idx + 1] = c[1]; data[idx + 2] = c[2]; data[idx + 3] = 255;
      }
      return { width: 16, height: 16, data };
    }
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error(`Failed to load item sprite: ${url}`));
      im.src = url;
    });
    const w = img.naturalWidth || 16, h = img.naturalHeight || 16;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return { width: w, height: h, data: ctx.getImageData(0, 0, w, h).data };
  })();
  imgCache.set(url, promise);
  return promise;
}

/**
 * Build a merged vertex-colored 3D pixel-extruded geometry from a 16x16 item sprite.
 * Maps classic bottom-left grip (col=2, row=h-2.5) to local [0, 0, 0] and rotates -45 deg
 * so the blade extends cleanly along +Y with edge profile in Y-Z (matching sword() pose signs).
 */
export function buildExtrudedSwordGeometry({ width: w, height: h, data }, { length = 1.02, depth = 0.062 } = {}) {
  const opaque = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return false;
    return data[(y * w + x) * 4 + 3] > 128;
  };
  // Rotate square pixel coords 45 deg so tip (w-1, 0) lands on +Y (~19*sqrt(2) steps from grip)
  const scaleSpan = (w - 2.5) * Math.SQRT2;
  const px = length / Math.max(1, scaleSpan);
  const hx = depth * 0.5;
  const gx = 2.0, gy = 1.5; // grip anchor from bottom-left (col=2, bottomUpY=1.5 -> row=14.5)
  const rot45 = (u, v) => [((u + v) * Math.SQRT1_2) * px, ((v - u) * Math.SQRT1_2) * px]; // [+Y, +Z]

  const pos = [], norm = [], col = [], idx = [];
  const pushQuad = (a, b, c, d, n, rgb) => {
    const base = pos.length / 3;
    for (const p of [a, b, c, d]) {
      pos.push(p[0], p[1], p[2]);
      norm.push(n[0], n[1], n[2]);
      col.push(rgb[0], rgb[1], rgb[2]);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let row = 0; row < h; row++) {
    for (let cx = 0; cx < w; cx++) {
      if (!opaque(cx, row)) continue;
      const off = (row * w + cx) * 4;
      // Convert sRGB bytes -> linear vertex colors so PBR renderer preserves vibrant Minecraft hues
      const cTmp = new T.Color().setRGB(data[off] / 255, data[off + 1] / 255, data[off + 2] / 255, T.SRGBColorSpace);
      const rgb = [cTmp.r, cTmp.g, cTmp.b];
      const u0 = cx - gx, u1 = u0 + 1;
      const v0 = (h - 1 - row) - gy, v1 = v0 + 1;

      const [y00, z00] = rot45(u0, v0);
      const [y10, z10] = rot45(u1, v0);
      const [y11, z11] = rot45(u1, v1);
      const [y01, z01] = rot45(u0, v1);

      // Front (+X) & Back (-X) broad pixelated faces
      pushQuad([hx, y00, z00], [hx, y10, z10], [hx, y11, z11], [hx, y01, z01], [1, 0, 0], rgb);
      pushQuad([-hx, y00, z00], [-hx, y01, z01], [-hx, y11, z11], [-hx, y10, z10], [-1, 0, 0], rgb);

      // Exposed 4 rim edges (left/right/bottom/top in pixel space) for chunky 3D silhouette
      if (!opaque(cx - 1, row)) {
        const n = [0, -Math.SQRT1_2, Math.SQRT1_2];
        pushQuad([-hx, y00, z00], [hx, y00, z00], [hx, y01, z01], [-hx, y01, z01], n, rgb);
      }
      if (!opaque(cx + 1, row)) {
        const n = [0, Math.SQRT1_2, -Math.SQRT1_2];
        pushQuad([hx, y10, z10], [-hx, y10, z10], [-hx, y11, z11], [hx, y11, z11], n, rgb);
      }
      if (!opaque(cx, row + 1)) {
        const n = [0, -Math.SQRT1_2, -Math.SQRT1_2];
        pushQuad([hx, y00, z00], [-hx, y00, z00], [-hx, y10, z10], [hx, y10, z10], n, rgb);
      }
      if (!opaque(cx, row - 1)) {
        const n = [0, Math.SQRT1_2, Math.SQRT1_2];
        pushQuad([-hx, y01, z01], [hx, y01, z01], [hx, y11, z11], [-hx, y11, z11], n, rgb);
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

/**
 * Create and attach an authentic Minecraft 3D pixel-extruded sword onto `hand`.
 * `item`: `'diamond_sword'`, `'golden_sword'`, `'iron_sword'`, `'netherite_sword'`, `'stone_sword'`,
 * `'wooden_sword'`, `'copper_sword'`, or an explicit image URL.
 */
export async function createMinecraftSword(hand, item = 'diamond_sword', {
  length = 1.02,
  depth = 0.062,
  metalness = 0.32,
  roughness = 0.36,
} = {}) {
  const url = item.includes('/') || item.endsWith('.png') ? item : `${BASE}assets/items/${item}.png`;
  const pixels = await loadPixels(url);
  const geo = buildExtrudedSwordGeometry(pixels, { length, depth });
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness,
    roughness,
  });
  const mesh = new T.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = item;
  const g = new T.Group();
  g.add(mesh);
  if (hand) hand.add(g);
  return g;
}

/**
 * Create and attach an authentic Minecraft-style oak-and-iron plank shield onto `hand` (`fig.handL`).
 * Coordinates in `hand` local space:
 *  - `[0, 0, 0]` sits at the center of the clenched rear grip handle (inside `handL` fist).
 *  - The shield board sits strictly ahead along `-Y` (`y = -gripGap - thickness * 0.5`), completely
 *    clear of both the fist (`handL` ±0.07 along Y) and the forearm (`foreL` on `+Y >= +0.07`),
 *    so knuckles NEVER clip through the front shield face at any elbow or wrist angle.
 *  - Shield height runs along `Z` (`-Z` top rim, `+Z` bottom rim), width along `X`, outward face along `-Y`.
 */
export function createMinecraftShield(hand, {
  width = 0.62,
  height = 0.94,
  thickness = 0.06,
  gripGap = 0.125,
  plankColor = '#734827',
  plankDark = '#54331a',
  trimColor = '#cbd5e1',
  rimEdgeColor = '#475569',
  handleColor = '#3a2212',
} = {}) {
  const g = new T.Group();
  g.name = 'minecraft_shield';
  g.userData.hold = 'shield'; // carried at the side, board out, when the scene leaves the wrist free (ironFigure.js carryHeld)
  const boardY = -gripGap - thickness * 0.5;

  const plankMat = new T.MeshStandardMaterial({ color: plankColor, roughness: 0.78, metalness: 0.05 });
  const plankAltMat = new T.MeshStandardMaterial({ color: plankDark, roughness: 0.82, metalness: 0.04 });
  const trimMat = new T.MeshStandardMaterial({ color: trimColor, roughness: 0.36, metalness: 0.62 });
  const rimMat = new T.MeshStandardMaterial({ color: rimEdgeColor, roughness: 0.48, metalness: 0.45 });
  const handleMat = new T.MeshStandardMaterial({ color: handleColor, roughness: 0.75, metalness: 0.12 });

  // Vertical oak plank slats (6 planks across width)
  const nPlanks = 6;
  const innerW = width - 0.10;
  const innerH = height - 0.10;
  const pw = innerW / nPlanks;
  for (let i = 0; i < nPlanks; i++) {
    const slat = new T.Mesh(
      new T.BoxGeometry(pw * 0.96, thickness * 0.92, innerH),
      i % 2 === 0 ? plankMat : plankAltMat,
    );
    slat.position.set(-innerW * 0.5 + pw * (i + 0.5), boardY, 0);
    slat.castShadow = slat.receiveShadow = true;
    g.add(slat);
  }

  // Iron perimeter border frame (top, bottom, left, right rails)
  const rail = 0.055;
  const topRail = new T.Mesh(new T.BoxGeometry(width, thickness * 1.04, rail), trimMat);
  topRail.position.set(0, boardY, -height * 0.5 + rail * 0.5);
  const botRail = new T.Mesh(new T.BoxGeometry(width, thickness * 1.04, rail), trimMat);
  botRail.position.set(0, boardY, height * 0.5 - rail * 0.5);
  const leftRail = new T.Mesh(new T.BoxGeometry(rail, thickness * 1.04, height - rail * 2), trimMat);
  leftRail.position.set(-width * 0.5 + rail * 0.5, boardY, 0);
  const rightRail = new T.Mesh(new T.BoxGeometry(rail, thickness * 1.04, height - rail * 2), trimMat);
  rightRail.position.set(width * 0.5 - rail * 0.5, boardY, 0);
  for (const r of [topRail, botRail, leftRail, rightRail]) {
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }

  // Front raised iron boss / emblem (-Y face toward incoming blades)
  const bossBase = new T.Mesh(new T.BoxGeometry(0.18, 0.024, 0.20), rimMat);
  bossBase.position.set(0, boardY - thickness * 0.5 - 0.008, -0.02);
  const bossCap = new T.Mesh(new T.BoxGeometry(0.11, 0.026, 0.12), trimMat);
  bossCap.position.set(0, boardY - thickness * 0.5 - 0.022, -0.02);
  bossBase.castShadow = bossCap.castShadow = true;
  g.add(bossBase, bossCap);

  // Inner dark wooden cross-braces on back (+Y side toward bearer)
  for (const zOff of [-0.24, 0.24]) {
    const brace = new T.Mesh(new T.BoxGeometry(innerW * 0.86, 0.025, 0.055), handleMat);
    brace.position.set(0, boardY + thickness * 0.5 + 0.01, zOff);
    brace.castShadow = true;
    g.add(brace);
  }

  // U-shaped rear grip handle centered at [0, 0, 0] (fist grips bar; struts tie cleanly to plank back)
  const gripBar = new T.Mesh(new T.BoxGeometry(0.058, 0.058, 0.22), handleMat);
  gripBar.position.set(0, 0, 0);
  gripBar.castShadow = true;
  g.add(gripBar);
  const strutLen = gripGap;
  for (const zOff of [-0.085, 0.085]) {
    const strut = new T.Mesh(new T.BoxGeometry(0.052, strutLen, 0.048), rimMat);
    strut.position.set(0, -strutLen * 0.5, zOff);
    strut.castShadow = true;
    g.add(strut);
  }

  if (hand) hand.add(g);
  return g;
}
