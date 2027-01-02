// Original Minecraft main-game mobs for cinema-lab / Shorts (see src/cinema/shorts/README.md).
// Built strictly from vanilla entity sheets under public/assets/entity/ on the bendy ironFigure rig —
// ZERO imports from brokenCast*.js, broken-blocks/, cineFigureSurface human armor, or custom ogre rigs.
import * as T from 'three';
import { makeFigure } from '../ironFigure.js';

const PX = 1 / 16;
const SHEET_BASE = import.meta.env?.BASE_URL ?? '/';
const IMAGE_CACHE = new Map();

/** Load one PNG image from public/assets/... (cached across cast members). */
function loadImage(relPath) {
  if (!IMAGE_CACHE.has(relPath)) {
    IMAGE_CACHE.set(relPath, new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`originalMobs: missing texture at ${relPath}`));
      img.src = SHEET_BASE + relPath;
    }));
  }
  return IMAGE_CACHE.get(relPath);
}

/** Composite one or more vanilla entity PNG layers (e.g. villager base + type + profession) into an RGBA canvas. */
async function compositeSheet(layers) {
  const imgs = await Promise.all(layers.filter(Boolean).map(loadImage));
  const w = imgs[0].naturalWidth, h = imgs[0].naturalHeight;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (const im of imgs) ctx.drawImage(im, 0, 0, w, h);
  return { canvas: c, w, h, data: ctx.getImageData(0, 0, w, h).data };
}

// BoxGeometry group order: +x (right), -x (left), +y (top), -y (bottom), +z (back), -z (front).
// In ironFigure.js the figure faces -z, so group 5 is the front face.
const FACE_ORDER = ['right', 'left', 'top', 'bottom', 'back', 'front'];

function netRects([u, v, w, h, d]) {
  return {
    right:  [u,             v + d, d, h],
    front:  [u + d,         v + d, w, h],
    left:   [u + d + w,     v + d, d, h],
    back:   [u + 2 * d + w, v + d, w, h],
    top:    [u + d,         v,     w, d],
    bottom: [u + d + w,     v,     w, d],
  };
}

/** Build a crisp NearestFilter texture from one rectangle of a vanilla entity sheet. */
function rectTexture(sheet, [x0, y0, rw, rh], { flip = false, stretchY = null, alphaTest = false } = {}) {
  const scale = 8;
  const c = document.createElement('canvas');
  c.width = rw * scale;
  c.height = (stretchY ?? rh) * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (alphaTest) ctx.clearRect(0, 0, c.width, c.height);
  if (flip) {
    ctx.translate(0, c.height);
    ctx.scale(1, -1);
  }
  ctx.drawImage(sheet.canvas, x0, y0, rw, rh, 0, 0, c.width, c.height);
  const tex = new T.CanvasTexture(c);
  tex.magFilter = T.NearestFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Check if a net rectangle has any opaque pixel (used to skip empty hat/coat layers cleanly). */
function rectHasAlpha(sheet, [u, v, w, h, d]) {
  const x0 = u, y0 = v, x1 = Math.min(sheet.w, u + 2 * w + 2 * d), y1 = Math.min(sheet.h, v + d + h);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (sheet.data[(y * sheet.w + x) * 4 + 3] > 20) return true;
    }
  }
  return false;
}

/** Six MeshStandardMaterials mapped cleanly from one vanilla UV box. */
function uvMaterials(sheet, box, { alpha = false, flipTop = true, stretchH = null, sideRows = null } = {}) {
  const R = netRects(box);
  return FACE_ORDER.map(k => {
    let rect = R[k];
    if (sideRows && k !== 'top' && k !== 'bottom') {
      rect = [rect[0], rect[1] + sideRows[0], rect[2], sideRows[1] - sideRows[0]];
    }
    const map = rectTexture(sheet, rect, {
      flip: flipTop && k === 'top',
      stretchY: stretchH && k !== 'top' && k !== 'bottom' ? stretchH : null,
      alphaTest: alpha,
    });
    return new T.MeshStandardMaterial({
      map,
      roughness: 0.88,
      metalness: 0,
      alphaTest: alpha ? 0.5 : 0,
      side: alpha ? T.DoubleSide : T.FrontSide,
    });
  });
}

/** Paint a mesh (skinned or rigid) with a vanilla UV box. */
function paintMesh(obj, sheet, box, opts) {
  const mesh = obj?.isMesh ? obj : obj?.children?.find(c => c.isSkinnedMesh || c.isMesh);
  if (mesh) mesh.material = uvMaterials(sheet, box, opts);
}

/** Build a composite stretched-row arm texture for villagers (whose vanilla sheet arm is 8 px tall, mapped onto 12 px). */
function villagerArmMaterials(sheet, box) {
  const R = netRects(box);
  return FACE_ORDER.map(k => {
    const [x0, y0, rw, rh] = R[k];
    if (k === 'top' || k === 'bottom') {
      const map = rectTexture(sheet, [x0, y0, rw, rh], { flip: k === 'top' });
      return new T.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0 });
    }
    // Keep top 5 rows (sleeve) and bottom 3 rows (cuff/wrist) crisp, repeating middle sleeve row cleanly to 12 px.
    const scale = 8, c = document.createElement('canvas');
    c.width = rw * scale; c.height = 12 * scale;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet.canvas, x0, y0, rw, 4, 0, 0, c.width, 4 * scale);
    ctx.drawImage(sheet.canvas, x0, y0 + 3, rw, 1, 0, 4 * scale, c.width, 4 * scale);
    ctx.drawImage(sheet.canvas, x0, y0 + 4, rw, 4, 0, 8 * scale, c.width, 4 * scale);
    const map = new T.CanvasTexture(c);
    map.magFilter = T.NearestFilter; map.minFilter = T.LinearMipmapLinearFilter; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return new T.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0 });
  });
}

/** Paint the vanilla outer coat/robe overlay (rows 0..11) cleanly onto a skinned body texture so it bends smoothly with zero clipping. */
function bodyWithCoatMaterials(sheet, bodyBox, coatBox) {
  const B = netRects(bodyBox), C = netRects(coatBox);
  const hasCoat = rectHasAlpha(sheet, coatBox);
  return FACE_ORDER.map(k => {
    const [bx, by, bw, bh] = B[k];
    const scale = 8, c = document.createElement('canvas');
    c.width = bw * scale; c.height = bh * scale;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    if (k === 'top') { ctx.translate(0, c.height); ctx.scale(1, -1); }
    ctx.drawImage(sheet.canvas, bx, by, bw, bh, 0, 0, c.width, c.height);
    if (hasCoat && k !== 'bottom') {
      const [cx, cy, cw, ch] = C[k];
      const srcH = k === 'top' ? ch : Math.min(bh, ch);
      ctx.drawImage(sheet.canvas, cx, cy, cw, srcH, 0, 0, c.width, c.height);
    }
    const map = new T.CanvasTexture(c);
    map.magFilter = T.NearestFilter; map.minFilter = T.LinearMipmapLinearFilter; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return new T.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0 });
  });
}

/** Paint a vanilla leg with the lower coat skirt rows (12..17) composited directly onto the upper 6 px of the leg (zero stiff box flap). */
function legWithSkirtMaterials(sheet, legBox, coatBox, isRight) {
  const L = netRects(legBox), C = netRects(coatBox);
  const hasCoat = rectHasAlpha(sheet, coatBox);
  return FACE_ORDER.map(k => {
    const [lx, ly, lw, lh] = L[k];
    const scale = 8, c = document.createElement('canvas');
    c.width = lw * scale; c.height = lh * scale;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    if (k === 'top') { ctx.translate(0, c.height); ctx.scale(1, -1); }
    ctx.drawImage(sheet.canvas, lx, ly, lw, lh, 0, 0, c.width, c.height);
    if (hasCoat && k !== 'top' && k !== 'bottom') {
      const srcH = Math.min(6, lh); // lower 6 px of the 18-px coat cover the upper thighs
      if (k === 'front' || k === 'back') {
        const [cx, cy] = C[k];
        const sx = cx + (isRight ? 4 : 0);
        ctx.drawImage(sheet.canvas, sx, cy + 12, 4, srcH, 0, 0, c.width, srcH * scale);
      } else if ((k === 'right' && isRight) || (k === 'left' && !isRight)) {
        const [cx, cy, cw] = C[k];
        ctx.drawImage(sheet.canvas, cx + 1, cy + 12, Math.min(4, cw), srcH, 0, 0, c.width, srcH * scale);
      }
    }
    const map = new T.CanvasTexture(c);
    map.magFilter = T.NearestFilter; map.minFilter = T.LinearMipmapLinearFilter; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return new T.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0 });
  });
}

/** Add a skin-colored eyelid shutter right over a mob's vanilla eyes so it can blink without altering the vanilla face. */
function attachVanillaBlink(fig, sheet, headBox, { eyeRow = 6, eyeCols = [1, 2, 5, 6] } = {}) {
  const [hw, hh, hd] = fig.spec.head.size;
  const front = netRects(headBox).front; // [x0, y0, 8, 10]
  const sample = (col, row) => {
    const k = ((front[1] + row) * sheet.w + (front[0] + col)) * 4;
    return `rgb(${sheet.data[k]},${sheet.data[k + 1]},${sheet.data[k + 2]})`;
  };
  const lidColor = sample(1, Math.max(0, eyeRow - 2)); // forehead skin directly above the brow
  const browColor = sample(1, Math.max(0, eyeRow - 1));
  const pxW = hw / 8, pxH = hh / 10;
  const lids = new T.Group();
  lids.name = 'vanilla blink lids';
  lids.visible = false;
  const left = [eyeCols[0], eyeCols[1]], right = [eyeCols[2], eyeCols[3]];
  for (const [c0, c1] of [left, right]) {
    const w = (c1 - c0 + 1) * pxW;
    const x = -hw / 2 + (c0 + (c1 - c0 + 1) / 2) * pxW;
    const y = hh - (eyeRow + 0.5) * pxH;
    const skinLid = new T.Mesh(new T.PlaneGeometry(w * 1.04, pxH * 1.12), new T.MeshStandardMaterial({ color: lidColor, roughness: 0.9, side: T.DoubleSide }));
    skinLid.rotation.y = Math.PI; // face -z
    skinLid.position.set(x, y, -hd / 2 - 0.009);
    skinLid.renderOrder = 2;
    lids.add(skinLid);
    const line = new T.Mesh(new T.PlaneGeometry(w * 1.04, pxH * 0.34), new T.MeshStandardMaterial({ color: browColor, roughness: 0.9, side: T.DoubleSide }));
    line.rotation.y = Math.PI;
    line.position.set(x, y - pxH * 0.30, -hd / 2 - 0.011);
    line.renderOrder = 2;
    lids.add(line);
  }
  fig.head.add(lids);
  fig.props.blinkLids = lids;
  fig.props.setBlink = closed => { lids.visible = closed; };
}

/** Add an outer box layer (hat, coat, robe overlay) with alphaTest transparency directly from the vanilla sheet. */
function addOverlay(parent, sheet, box, [w, h, d], at, grow = 0.032) {
  if (!rectHasAlpha(sheet, box)) return null;
  const mesh = new T.Mesh(
    new T.BoxGeometry(w + grow, h + grow, d + grow),
    uvMaterials(sheet, box, { alpha: true })
  );
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Attach the exact vanilla 2 x 4 x 2 nose box to a mob's head (vanilla center: 1 px above chin, hanging 1 px below). */
function addVanillaNose(fig, sheet, noseBox, { yCenter = 1 * PX } = {}) {
  const [, , hd] = fig.spec.head.size;
  const nose = new T.Mesh(new T.BoxGeometry(2 * PX, 4 * PX, 2 * PX), uvMaterials(sheet, noseBox));
  nose.position.set(0, yCenter, -hd / 2 - 1 * PX);
  nose.castShadow = nose.receiveShadow = true;
  nose.name = 'game nose';
  fig.head.add(nose);
  fig.props.gameNose = nose;
  fig.props.nose = nose;
  return nose;
}

// ------------------------------------------------------------------ Vanilla UV layouts (64 x 64 villager & illager)
const HUMANOID_MOB = {
  head: [0, 0, 8, 10, 8],
  hat:  [32, 0, 8, 10, 8],
  nose: [24, 0, 2, 4, 2],
  body: [16, 20, 8, 12, 6],
  coat: [0, 38, 8, 18, 6],
  leg:  [0, 22, 4, 12, 4],
  armVillager: [44, 22, 4, 8, 4],
  armIllager:  [40, 46, 4, 12, 4],
};

/** Build a small crisp transparent pixel-art expression overlay on the front (-z) face of a mob/player head. */
function attachExpressionOverlay(fig, { widthPx, heightPx, zOffset, name, palettes }) {
  const [hw, hh] = fig.spec.head.size;
  const overlays = {};
  for (const [mode, { rows, colors }] of Object.entries(palettes)) {
    const c = document.createElement('canvas');
    c.width = widthPx; c.height = heightPx;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, widthPx, heightPx);
    for (let y = 0; y < heightPx; y++) {
      const row = rows[y] ?? '';
      for (let x = 0; x < widthPx; x++) {
        const col = colors[row[x]];
        if (col) { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); }
      }
    }
    const map = new T.CanvasTexture(c);
    map.magFilter = T.NearestFilter; map.minFilter = T.NearestFilter; map.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0, alphaTest: 0.5, side: T.FrontSide });
    const mesh = new T.Mesh(new T.PlaneGeometry(hw, hh), mat);
    mesh.position.set(0, hh / 2, zOffset);
    mesh.rotation.y = Math.PI; // face -z
    mesh.renderOrder = 2;
    mesh.visible = false;
    mesh.name = `${name} ${mode}`;
    fig.head.add(mesh);
    overlays[mode] = mesh;
  }
  fig.props.expressionOverlays = overlays;
  fig.props.setExpression = mode => {
    for (const [k, m] of Object.entries(overlays)) m.visible = (k === mode);
  };
}

// ------------------------------------------------------------------ Vanilla player UV layout (64 x 64 modern Steve)
const STEVE_UV = {
  head: [0, 0, 8, 8, 8],
  hat:  [32, 0, 8, 8, 8],
  body: [16, 16, 8, 12, 4],
  armR: [40, 16, 4, 12, 4],
  armL: [32, 48, 4, 12, 4],
  legR: [0, 16, 4, 12, 4],
  legL: [16, 48, 4, 12, 4],
};

/**
 * Original Minecraft Steve (public/assets/entity/player/wide/steve.png, 64 x 64).
 * Exact modern vanilla skin, teal shirt, indigo pants, grey boots, square 8x8x8 head,
 * plus crisp pixel-art 'determined' brow/eye overlay for intense standoff endings.
 */
export async function createVanillaSteve({ name = 'steve', scale = 1.10, wide = 0.54 } = {}) {
  const sheet = await compositeSheet(['assets/entity/player/wide/steve.png']);
  const S = STEVE_UV;
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [4 * PX, 12 * PX, 4 * PX], gap: Math.max(0.01, (wide - 0.5) * 0.5), faces: { all: '#555555' }, joint: 0.5 },
    torso: { size: [wide, 12 * PX, 4 * PX], waist: 0.35, faces: { all: '#555555' } },
    arm: { size: [4 * PX, 12 * PX, 4 * PX], shoulderY: 11 * PX, inset: 0, joint: 0.5, faces: { all: '#555555' } },
    head: { size: [8 * PX, 8 * PX, 8 * PX], neck: 0, faces: { all: '#555555' } },
  });
  paintMesh(fig.skull, sheet, S.head);
  // Keep Steve's face matte so direct afternoon sunlight never blooms out his white eye pixels
  const steveSkull = fig.skull.children.find(c => c.isSkinnedMesh || c.isMesh);
  if (steveSkull?.material) for (const m of [].concat(steveSkull.material)) m.roughness = 0.97;
  paintMesh(fig.torso, sheet, S.body);
  paintMesh(fig.legR, sheet, S.legR);
  paintMesh(fig.legL, sheet, S.legL);
  paintMesh(fig.armR, sheet, S.armR);
  paintMesh(fig.armL, sheet, S.armL);
  addOverlay(fig.head, sheet, S.hat, [8 * PX, 8 * PX, 8 * PX], [0, 4 * PX, 0], 0.032);
  attachExpressionOverlay(fig, {
    widthPx: 8, heightPx: 8, zOffset: -4 * PX - 0.0025, name: 'steve expr',
    palettes: {
      determined: {
        // Subtle furrowed dark-brown brow above Steve's blue-violet eyes (row 4 stays fully visible!)
        colors: { '.': null, 'b': '#2b1b10', 'm': '#5a321f', 'd': '#3f2214' },
        rows: [
          '........',
          '........',
          '.b....b.',
          '..b..b..',
          '........',
          '........',
          '...mm...',
          '........',
        ],
      },
      intense: {
        colors: { '.': null, 'b': '#24160c', 'm': '#4f2a19', 'd': '#361b0f' },
        rows: [
          '........',
          '........',
          '.bb..bb.',
          '..b..b..',
          '........',
          '........',
          '..dmm d.'.replace(' ', ''),
          '........',
        ],
      },
    },
  });
  fig.userData.vanillaMob = 'steve';
  fig.baseScale = scale;
  return fig;
}

// ------------------------------------------------------------------ Vanilla Zombie Villager UV layout (64 x 64)
// Vanilla zombie_villager.png places the 4x12x4 arms at [44,22,4,12,4] (top 48..51, bottom 52..55, sides 44..59 y=26..37).
const ZV_UV = {
  head: [0, 0, 8, 10, 8],
  hat:  [32, 0, 8, 10, 8],
  nose: [24, 0, 2, 4, 2],
  body: [16, 20, 8, 12, 6],
  coat: [0, 38, 8, 18, 6],
  leg:  [0, 22, 4, 12, 4],
  arm:  [44, 22, 4, 12, 4],
};

/**
 * Original Minecraft Zombie Villager (public/assets/entity/zombie_villager/zombie_villager.png + type/<biome>.png + optional profession).
 * Exact vanilla proportions matching https://minecraft.wiki/w/Zombie_Villager:
 * green zombie skin, red glowing eyes under heavy brow, villager nose, torn brown plains robe, blocky arms & legs.
 */
export async function createVanillaZombieVillager({ name = 'zombie_villager', scale = 0.98, wide = 0.46, type = 'plains', profession = null } = {}) {
  const layers = [
    'assets/entity/zombie_villager/zombie_villager.png',
    type ? `assets/entity/zombie_villager/type/${type}.png` : null,
    profession ? `assets/entity/zombie_villager/profession/${profession}.png` : null,
  ];
  const sheet = await compositeSheet(layers);
  const Z = ZV_UV;
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [4 * PX, 12 * PX, 4 * PX], gap: Math.max(0.01, (wide - 0.5) * 0.5), faces: { all: '#4c6632' }, joint: 0.5 },
    torso: { size: [wide, 12 * PX, 6 * PX], waist: 0.35, faces: { all: '#4c6632' } },
    arm: { size: [4 * PX, 12 * PX, 4 * PX], shoulderY: 11 * PX, inset: 0, joint: 0.5, faces: { all: '#4c6632' } },
    head: { size: [8 * PX, 10 * PX, 8 * PX], neck: 0, faces: { all: '#4c6632' } },
  });
  paintMesh(fig.skull, sheet, Z.head);
  const torsoMesh = fig.torso.children.find(c => c.isSkinnedMesh);
  if (torsoMesh) torsoMesh.material = bodyWithCoatMaterials(sheet, Z.body, Z.coat);
  for (const k of ['L', 'R']) {
    const legMesh = fig['leg' + k].children.find(c => c.isSkinnedMesh);
    if (legMesh) legMesh.material = legWithSkirtMaterials(sheet, Z.leg, Z.coat, k === 'R');
    paintMesh(fig['arm' + k], sheet, Z.arm);
  }
  addVanillaNose(fig, sheet, Z.nose);
  // Subtle emissive red glint on the Zombie Villager's front face eyes so they read sharply in bright daylight
  const skullMesh = fig.skull.children.find(c => c.isSkinnedMesh || c.isMesh);
  if (skullMesh?.material?.[5]) {
    const frontMat = skullMesh.material[5];
    const [fx, fy, fw, fh] = netRects(Z.head).front;
    const ec = document.createElement('canvas');
    ec.width = fw * 8; ec.height = fh * 8;
    const ectx = ec.getContext('2d'); ectx.imageSmoothingEnabled = false;
    const src = sheet.canvas.getContext('2d').getImageData(fx, fy, fw, fh).data;
    let hasRed = false;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const i = (y * fw + x) * 4, r = src[i], g = src[i + 1], b = src[i + 2], a = src[i + 3];
      if (a > 20 && r > 130 && r > g * 2.0 && r > b * 2.0) {
        hasRed = true;
        ectx.fillStyle = `rgb(${r},${Math.min(60, g)},${Math.min(50, b)})`;
        ectx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
    if (hasRed) {
      const emap = new T.CanvasTexture(ec);
      emap.magFilter = T.NearestFilter; emap.minFilter = T.NearestFilter; emap.colorSpace = T.SRGBColorSpace;
      frontMat.emissive.setHex(0xff2211);
      frontMat.emissiveMap = emap;
      frontMat.emissiveIntensity = 0.85;
      fig.props.eyeMat = frontMat;
    }
  }
  const hat = addOverlay(fig.head, sheet, Z.hat, [8 * PX, 10 * PX, 8 * PX], [0, 5 * PX, 0], 0.04);
  if (hat) hat.name = 'zombie villager hat';
  attachExpressionOverlay(fig, {
    widthPx: 8, heightPx: 10, zOffset: -4 * PX - 0.0025, name: 'zv expr',
    palettes: {
      determined: {
        // Slanted angry green brow strictly ABOVE row 6 so the glowing red Zombie Villager eyes stay fully uncovered!
        colors: { '.': null, 'g': '#283d18', 'd': '#1a2910' },
        rows: [
          '........',
          '........',
          '........',
          '........',
          '.gg..gg.',
          '..dg.gd.',
          '........',
          '........',
          '........',
          '........',
        ],
      },
      intense: {
        colors: { '.': null, 'g': '#1f3112', 'd': '#131f0b' },
        rows: [
          '........',
          '........',
          '........',
          '........',
          '.gg..gg.',
          '..dd.dd.',
          '........',
          '........',
          '........',
          '........',
        ],
      },
    },
  });
  fig.userData.vanillaMob = 'zombie_villager';
  fig.userData.type = type;
  fig.baseScale = scale;
  return fig;
}

/**
 * Original Minecraft Villager (villager.png + type/<type>.png + profession/<profession>.png).
 * Uses exact vanilla proportions, unibrow, green eyes, nose, hat, and robe coat.
 */
export async function createVanillaVillager({ name, type = 'plains', profession = null, tall = 0.96, baby = false, blink = false } = {}) {
  const layers = [
    'assets/entity/villager.png',
    type ? `assets/entity/villager/type/${type}.png` : null,
    profession ? `assets/entity/villager/profession/${profession}.png` : null,
  ];
  const sheet = await compositeSheet(layers);
  const M = HUMANOID_MOB;
  const scale = baby ? 0.54 : tall;
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [4 * PX, 12 * PX, 4 * PX], gap: 2 * PX, faces: { all: '#555555' }, joint: 0.5 },
    torso: { size: [8 * PX, 12 * PX, 6 * PX], waist: 0.35, faces: { all: '#555555' } },
    arm: { size: [4 * PX, 12 * PX, 4 * PX], shoulderY: 11 * PX, inset: 0, joint: 0.5, faces: { all: '#555555' } },
    head: { size: [8 * PX, 10 * PX, 8 * PX], neck: 0, faces: { all: '#555555' } },
  });
  paintMesh(fig.skull, sheet, M.head);
  const torsoMesh = fig.torso.children.find(c => c.isSkinnedMesh);
  if (torsoMesh) torsoMesh.material = bodyWithCoatMaterials(sheet, M.body, M.coat);
  for (const k of ['L', 'R']) {
    const legMesh = fig['leg' + k].children.find(c => c.isSkinnedMesh);
    if (legMesh) legMesh.material = legWithSkirtMaterials(sheet, M.leg, M.coat, k === 'R');
    const armMesh = fig['arm' + k].children.find(c => c.isSkinnedMesh);
    if (armMesh) armMesh.material = villagerArmMaterials(sheet, M.armVillager);
  }
  addVanillaNose(fig, sheet, M.nose);
  const hat = addOverlay(fig.head, sheet, M.hat, [8 * PX, 10 * PX, 8 * PX], [0, 5 * PX, 0], 0.04);
  if (hat) hat.name = 'vanilla hat';
  if (baby) fig.head.scale.setScalar(1.38); // classic Minecraft baby villager oversized head
  if (blink) attachVanillaBlink(fig, sheet, M.head, { eyeRow: 6, eyeCols: [1, 2, 5, 6] });
  fig.userData.vanillaMob = 'villager';
  fig.userData.profession = profession;
  fig.userData.type = type;
  fig.baseScale = scale;
  return fig;
}

/**
 * Original Minecraft Illager: 'pillager' | 'vindicator' | 'evoker'.
 * Used at normal scale (crew) and giant scale (boulder loaders) — zero ogre ears, tusks, or Broken Blocks armor.
 */
export async function createVanillaIllager({ name, kind = 'pillager', scale = 0.96, giant = false } = {}) {
  const sheetPath = kind === 'pillager'
    ? 'assets/entity/pillager.png'
    : kind === 'evoker'
      ? 'assets/entity/illager/evoker.png'
      : 'assets/entity/illager/vindicator.png';
  const sheet = await compositeSheet([sheetPath]);
  const M = HUMANOID_MOB;
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [4 * PX, 12 * PX, 4 * PX], gap: 2 * PX, faces: { all: '#555555' }, joint: 0.5 },
    torso: { size: [8 * PX, 12 * PX, 6 * PX], waist: 0.35, faces: { all: '#555555' } },
    arm: { size: [4 * PX, 12 * PX, 4 * PX], shoulderY: 11 * PX, inset: 0, joint: 0.5, faces: { all: '#555555' } },
    head: { size: [8 * PX, 10 * PX, 8 * PX], neck: 0, faces: { all: '#555555' } },
  });
  paintMesh(fig.skull, sheet, M.head);
  const torsoMesh = fig.torso.children.find(c => c.isSkinnedMesh);
  if (torsoMesh) torsoMesh.material = bodyWithCoatMaterials(sheet, M.body, M.coat);
  for (const k of ['L', 'R']) {
    const legMesh = fig['leg' + k].children.find(c => c.isSkinnedMesh);
    if (legMesh) legMesh.material = legWithSkirtMaterials(sheet, M.leg, M.coat, k === 'R');
    paintMesh(fig['arm' + k], sheet, M.armIllager);
  }
  addVanillaNose(fig, sheet, M.nose);
  // Compatibility hooks for poseGiant / heavyWalk when an Illager acts as a giant boulder loader.
  for (const k of ['L', 'R']) {
    const foot = new T.Group();
    foot.position.y = -fig.legLen * (1 - fig.legJoint);
    fig['shin' + k].add(foot);
    fig['foot' + k] = foot;
    fig['paw' + k] = { g: fig['hand' + k], curl() {} };
  }
  fig.userData.vanillaMob = kind;
  fig.userData.giant = giant;
  fig.baseScale = scale;
  return fig;
}

/**
 * Original Minecraft Iron Golem (public/assets/entity/iron_golem.png, 128 x 128).
 * Exact vanilla proportions: massive vine-covered torso, narrow waist, long heavy arms, pillar legs, glowing dark-red eyes.
 */
export async function createVanillaIronGolem({ name, scale = 0.94 } = {}) {
  const sheet = await compositeSheet(['assets/entity/iron_golem.png']);
  const IG = {
    head:  [0, 0, 8, 10, 8],
    nose:  [24, 0, 2, 4, 2],
    torso: [0, 40, 18, 12, 11],
    waist: [0, 70, 9, 5, 6],
    legR:  [37, 0, 6, 16, 5],
    legL:  [60, 0, 6, 16, 5],
    armR:  [60, 21, 4, 30, 6],
    armL:  [60, 58, 4, 30, 6],
  };
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [6 * PX, 16 * PX, 5 * PX], gap: 4.5 * PX, faces: { all: '#999999' }, joint: 0.5 },
    hips: { size: [9 * PX, 5 * PX, 6 * PX], at: 2.5 * PX, faces: { all: '#999999' } },
    torso: { size: [18 * PX, 12 * PX, 11 * PX], waist: 0.3, lift: 5 * PX, faces: { all: '#999999' } },
    arm: { size: [4 * PX, 30 * PX, 6 * PX], shoulderY: 11 * PX, inset: 0, joint: 0.45, faces: { all: '#999999' } },
    head: { size: [8 * PX, 10 * PX, 8 * PX], neck: 0, forward: -1.5 * PX, faces: { all: '#999999' } },
  });
  paintMesh(fig.skull, sheet, IG.head);
  const waistMesh = fig.hips.children.find(c => c.isMesh);
  if (waistMesh) waistMesh.material = uvMaterials(sheet, IG.waist);
  paintMesh(fig.torso, sheet, IG.torso);
  paintMesh(fig.legR, sheet, IG.legR);
  paintMesh(fig.legL, sheet, IG.legL);
  paintMesh(fig.armR, sheet, IG.armR);
  paintMesh(fig.armL, sheet, IG.armL);
  addVanillaNose(fig, sheet, IG.nose);
  fig.userData.vanillaMob = 'iron_golem';
  fig.baseScale = scale;
  return fig;
}

/**
 * Original Minecraft Warden (public/assets/entity/warden/warden.png, 128 x 128).
 * Exact vanilla proportions: massive horned head (16x16x10), hulking ribcage body (18x21x11),
 * giant arms (8x28x8), thick legs (6x13x6), cyan-tipped ear tendrils, and pulsing soul heart.
 */
export async function createVanillaWarden({ name, scale = 0.93 } = {}) {
  const sheet = await compositeSheet(['assets/entity/warden/warden.png']);
  const W = {
    head:  [0, 0, 16, 16, 10],
    body:  [0, 26, 18, 21, 11],
    armR:  [44, 50, 8, 28, 8],
    armL:  [0, 58, 8, 28, 8],
    legR:  [76, 48, 6, 13, 6],
    legL:  [76, 76, 6, 13, 6],
  };
  const fig = makeFigure({
    name,
    scale,
    leg: { size: [6 * PX, 13 * PX, 6 * PX], gap: 5 * PX, faces: { all: '#10242c' }, joint: 0.5 },
    torso: { size: [18 * PX, 21 * PX, 11 * PX], waist: 0.35, faces: { all: '#10242c' } },
    arm: { size: [8 * PX, 28 * PX, 8 * PX], shoulderY: 19 * PX, inset: 0, joint: 0.5, faces: { all: '#10242c' } },
    head: { size: [16 * PX, 16 * PX, 10 * PX], neck: 0, faces: { all: '#10242c' } },
  });

  // Helper that builds a subtle cyan emissive mask straight from bright teal/cyan pixels in the vanilla sheet.
  const uvGlowMaterials = (box, glowBoost = 1.6) => {
    const R = netRects(box);
    return FACE_ORDER.map(k => {
      const [x0, y0, rw, rh] = R[k];
      const map = rectTexture(sheet, [x0, y0, rw, rh], { flip: k === 'top' });
      const ec = document.createElement('canvas');
      ec.width = rw * 8; ec.height = rh * 8;
      const ectx = ec.getContext('2d'); ectx.imageSmoothingEnabled = false;
      const imgData = sheet.canvas.getContext('2d').getImageData(x0, y0, rw, rh);
      let anyGlow = false;
      for (let y = 0; y < rh; y++) {
        for (let x = 0; x < rw; x++) {
          const i = (y * rw + x) * 4;
          const r = imgData.data[i], g = imgData.data[i + 1], b = imgData.data[i + 2], a = imgData.data[i + 3];
          if (a > 20 && g > 110 && b > 115 && g > r * 1.45) {
            anyGlow = true;
            ectx.fillStyle = `rgb(${r},${g},${b})`;
            ectx.fillRect(x * 8, (k === 'top' ? rh - 1 - y : y) * 8, 8, 8);
          }
        }
      }
      const mat = new T.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0.08 });
      if (anyGlow) {
        const emap = new T.CanvasTexture(ec);
        emap.magFilter = T.NearestFilter; emap.minFilter = T.NearestFilter; emap.colorSpace = T.SRGBColorSpace;
        mat.emissive.setHex(0xffffff);
        mat.emissiveMap = emap;
        mat.emissiveIntensity = glowBoost;
      }
      return mat;
    });
  };
  const paintGlow = (obj, box, boost) => {
    const mesh = obj?.isMesh ? obj : obj?.children?.find(c => c.isSkinnedMesh || c.isMesh);
    if (mesh) mesh.material = uvGlowMaterials(box, boost);
  };

  paintGlow(fig.skull, W.head, 1.5);
  paintGlow(fig.torso, W.body, 1.8);
  paintGlow(fig.armR, W.armR, 1.4);
  paintGlow(fig.armL, W.armL, 1.4);
  paintGlow(fig.legR, W.legR, 1.1);
  paintGlow(fig.legL, W.legL, 1.1);

  // Iconic vanilla Warden ear tendrils extruded from the sheet's glowing cyan sensor cluster (x:55..67, y:6..16)
  const makeTendril = (side) => {
    const c = document.createElement('canvas');
    c.width = 12 * 4; c.height = 10 * 4;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet.canvas, 55, 6, 12, 10, 0, 0, c.width, c.height);
    const map = new T.CanvasTexture(c);
    map.magFilter = T.NearestFilter; map.minFilter = T.NearestFilter; map.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshStandardMaterial({
      map,
      emissive: new T.Color('#19d7e6'),
      emissiveMap: map,
      emissiveIntensity: 0.9,
      alphaTest: 0.5,
      side: T.DoubleSide,
      roughness: 0.7,
    });
    const m = new T.Mesh(new T.PlaneGeometry(12 * PX, 10 * PX), mat);
    m.position.set(side * (8 * PX + 5.2 * PX), 12.5 * PX, 0);
    if (side < 0) m.scale.x = -1;
    m.castShadow = true;
    m.name = side < 0 ? 'tendrilL' : 'tendrilR';
    fig.head.add(m);
    return { mesh: m, mat };
  };
  const tendrilL = makeTendril(-1);
  const tendrilR = makeTendril(1);

  // Iconic eyeless vanilla-style Warden face relief (16 x 16): bold dark-teal brow/cheekbone
  // ridges framing the wide recessed gaping mouth cavity — zero eyes (Warden is blind).
  // Transparent outer pixels let the underlying warden.png head edges/side shading blend naturally.
  const fc = document.createElement('canvas');
  fc.width = 16; fc.height = 16;
  const fctx = fc.getContext('2d');
  fctx.clearRect(0, 0, 16, 16);
  const FCOL = {
    '.': null,             // let warden.png show through
    'v': '#02060a',        // deep abyssal mouth void
    'm': '#07161e',        // recessed inner mouth lip
    's': '#112a34',        // deep sculk groove
    't': '#1f4e5f',        // mid teal brow / cheek contour
    'b': '#2d6a7b',        // raised sculk-bone ridge
    'h': '#3f8494',        // crisp brow / lip highlight
  };
  const frows = [
    '................',
    '..ss..bbbb..ss..',
    '.stt.bbhhbb.tts.',
    '.tb.tbbssbbt.bt.',
    '.tb.bttttttb.bt.',
    '.tb.tbbbbbbt.bt.',
    '.tbb.thhhht.bbt.',
    '.tbmmmmmmmmmmbt.',
    '..smvvvvvvvvms..',
    '..smvvvvvvvvms..',
    '..smmmmmmmmmms..',
    '...tbbhhhhbbt...',
    '...stbttttbts...',
    '....stssssst....',
    '................',
    '................',
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const col = FCOL[frows[y][x]];
      if (col) { fctx.fillStyle = col; fctx.fillRect(x, y, 1, 1); }
    }
  }
  const fmap = new T.CanvasTexture(fc);
  fmap.magFilter = T.NearestFilter; fmap.minFilter = T.NearestFilter; fmap.colorSpace = T.SRGBColorSpace;
  const faceMesh = new T.Mesh(
    new T.PlaneGeometry(16 * PX, 16 * PX),
    new T.MeshStandardMaterial({ map: fmap, roughness: 0.86, metalness: 0.05, alphaTest: 0.5, side: T.FrontSide })
  );
  faceMesh.position.set(0, 8 * PX, -5 * PX - 0.0025);
  faceMesh.rotation.y = Math.PI; // face -z (same front convention as ironFigure skull & heart)
  faceMesh.renderOrder = 2;
  faceMesh.name = 'warden face';
  fig.head.add(faceMesh);
  fig.props.face = faceMesh;

  // Pulsing cyan soul-heart nestled behind the ribcage cavity on the front (-z) of fig.chest
  const hc = document.createElement('canvas');
  hc.width = 8; hc.height = 8;
  const hctx = hc.getContext('2d');
  const hrows = [
    '..####..',
    '.##**##.',
    '##****##',
    '##****##',
    '##****##',
    '.##**##.',
    '..####..',
    '........',
  ];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const ch = hrows[y][x];
    if (ch === '#') { hctx.fillStyle = '#0ea5b8'; hctx.fillRect(x, y, 1, 1); }
    else if (ch === '*') { hctx.fillStyle = '#7cf7ff'; hctx.fillRect(x, y, 1, 1); }
  }
  const hmap = new T.CanvasTexture(hc);
  hmap.magFilter = T.NearestFilter; hmap.minFilter = T.NearestFilter; hmap.colorSpace = T.SRGBColorSpace;
  const heartMat = new T.MeshBasicMaterial({ map: hmap, transparent: true, opacity: 0.92, side: T.DoubleSide, depthWrite: false });
  const heart = new T.Mesh(new T.PlaneGeometry(8 * PX, 8 * PX), heartMat);
  heart.position.set(0, 6.2 * PX, -5.5 * PX - 0.012);
  heart.rotation.y = Math.PI;
  heart.renderOrder = 3;
  heart.name = 'warden heart';
  fig.chest.add(heart);

  fig.props.setHeart = (pulse = 0.5) => {
    const p = Math.max(0, Math.min(1, pulse));
    heartMat.opacity = 0.35 + 0.65 * p;
    heart.scale.setScalar(0.92 + 0.14 * p);
    const ti = 0.45 + 1.55 * p;
    tendrilL.mat.emissiveIntensity = ti;
    tendrilR.mat.emissiveIntensity = ti;
  };
  fig.userData.vanillaMob = 'warden';
  fig.baseScale = scale;
  return fig;
}

/**
 * Original Minecraft Creeper (public/assets/entity/creeper.png, 64 x 32).
 * Exact vanilla boxes: head 8x8x8, body 8x12x4, four stubby legs 4x6x4.
 * Provides poseLegs(phase, stride) and setFuse(u, flashOn) for authentic swelling & white flash.
 */
export async function createVanillaCreeper({ name, scale = 1.0 } = {}) {
  const sheet = await compositeSheet(['assets/entity/creeper.png']);
  const fig = new T.Group();
  fig.name = name;
  const bodyRoot = new T.Group();
  fig.add(bodyRoot);

  const mats = [];
  const makeBox = (size, box) => {
    const m = uvMaterials(sheet, box);
    mats.push(...m);
    const mesh = new T.Mesh(new T.BoxGeometry(...size), m);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  // 4 stubby legs pivoting at hip height (y = 6 * PX)
  const legDefs = [
    ['legFL', -2 * PX, -4 * PX],
    ['legFR',  2 * PX, -4 * PX],
    ['legBL', -2 * PX,  4 * PX],
    ['legBR',  2 * PX,  4 * PX],
  ];
  const legs = {};
  for (const [key, lx, lz] of legDefs) {
    const pivot = new T.Group();
    pivot.position.set(lx, 6 * PX, lz);
    const mesh = makeBox([4 * PX, 6 * PX, 4 * PX], [0, 16, 4, 6, 4]);
    mesh.position.y = -3 * PX;
    pivot.add(mesh);
    bodyRoot.add(pivot);
    legs[key] = pivot;
  }

  // Body (8 x 12 x 4) resting from y = 6*PX to 18*PX
  const body = makeBox([8 * PX, 12 * PX, 4 * PX], [16, 16, 8, 12, 4]);
  body.position.y = 12 * PX;
  bodyRoot.add(body);

  // Head pivot at y = 18 * PX (neck)
  const head = new T.Group();
  head.position.set(0, 18 * PX, 0);
  const skull = makeBox([8 * PX, 8 * PX, 8 * PX], [0, 0, 8, 8, 8]);
  skull.position.y = 4 * PX;
  head.add(skull);
  bodyRoot.add(head);

  fig.head = head;
  fig.body = body;
  fig.legs = legs;
  fig.bodyRoot = bodyRoot;
  fig.baseScale = scale;
  fig.scale.setScalar(scale);
  fig.userData.vanillaMob = 'creeper';
  fig.height = 26 * PX;

  fig.poseLegs = (phase = 0, stride = 0) => {
    const s = Math.sin(phase) * stride * 0.7;
    legs.legFL.rotation.x = s;
    legs.legBR.rotation.x = s;
    legs.legFR.rotation.x = -s;
    legs.legBL.rotation.x = -s;
  };
  fig.setFuse = (u = 0, flash = 0) => {
    const f = Math.max(0, Math.min(1, u));
    const swell = 1 + 0.34 * f * f;
    const squash = 1 - 0.08 * f * f;
    bodyRoot.scale.set(swell, squash, swell);
    const e = Math.max(0, Math.min(1, flash));
    for (const m of mats) {
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = e * 2.2;
    }
  };
  return fig;
}

/**
 * Extruded 3D Minecraft Poppy (public/assets/blocks/poppy.png, 16 x 16).
 * Each opaque pixel becomes a tiny crisp voxel block so the Iron Golem holds a real 3D poppy.
 */
export async function createVanillaPoppy(scene, { px = 0.032 } = {}) {
  const img = await loadImage('assets/blocks/poppy.png');
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, W, H).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 127;
  let yMax = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) yMax = Math.max(yMax, y + 1);
  const pos = [], nor = [], uv = [], idx = [], d = px * 0.55;
  const face = (corners, n, u) => {
    const i = pos.length / 3;
    for (const q of corners) { pos.push(...q); nor.push(...n); uv.push(...u); }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!solid(x, y)) continue;
      // Anchor stem bottom cleanly at y = 0 so the flower grows straight out of the Golem's hand
      const l = (x - W / 2) * px, r = l + px, b = (yMax - 1 - y) * px, t = b + px;
      const u = [(x + 0.5) / W, 1 - (y + 0.5) / H];
      face([[l, b, d], [r, b, d], [r, t, d], [l, t, d]], [0, 0, 1], u);
      face([[r, b, -d], [l, b, -d], [l, t, -d], [r, t, -d]], [0, 0, -1], u);
      if (!solid(x + 1, y)) face([[r, b, d], [r, b, -d], [r, t, -d], [r, t, d]], [1, 0, 0], u);
      if (!solid(x - 1, y)) face([[l, b, -d], [l, b, d], [l, t, d], [l, t, -d]], [-1, 0, 0], u);
      if (!solid(x, y - 1)) face([[l, t, d], [r, t, d], [r, t, -d], [l, t, -d]], [0, 1, 0], u);
      if (!solid(x, y + 1)) face([[l, b, -d], [r, b, -d], [r, b, d], [l, b, d]], [0, -1, 0], u);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.magFilter = T.NearestFilter; map.minFilter = T.NearestFilter;
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0 }));
  mesh.name = 'the poppy';
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const e = new T.Euler();
  return {
    mesh,
    hide() { mesh.visible = false; },
    put(at, { yaw = 0, roll = 0, pitch = 0, scale = 1 } = {}) {
      mesh.visible = true;
      mesh.position.copy(at);
      mesh.quaternion.setFromEuler(e.set(pitch, yaw, roll, 'YXZ'));
      mesh.scale.setScalar(scale);
      mesh.updateMatrixWorld(true);
    },
  };
}
