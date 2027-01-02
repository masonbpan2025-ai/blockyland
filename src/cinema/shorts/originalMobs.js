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
