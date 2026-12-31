import * as THREE from 'three';
import { consumeSeconds, eatMotion } from './eatMotion.js';
import { createBlockGeometry } from './blockGeometry.js';
import { BLOCKS, BLOCK_DEFS, ITEMS } from './blocks.js';
import { resourcePackManager } from './resourcePackManager.js';
import { skinManager } from './skinManager.js';
import { applyBoxUVs } from './playerModel.js';
import { FIRST_PERSON_BOW, bowMaterial, bowPicture, crossbowMaterial, firstPersonBow, firstPersonCrossbow } from './bowLook.js';
import { isSpear, SPEAR_IN_HAND_DISPLAY } from './spear.js';

// ---- The spear, as Java draws it in first person --------------------------------------------------------------------
// In a hand vanilla draws a spear with its 32 x 32 `<tier>_spear_in_hand` picture and the item/spear_in_hand model's
// first-person transform (rotation -20, 90, -35; translation 3.13, 2, 0.13 px; scale 1.36, 1.36, 0.68): long, from
// below the lower right corner of the screen forward to its point, low and right of the crosshair. Every other item
// keeps this game's own first-person place; the spear alone is put where Java's hand transform puts it.
/** Java's first-person hand: the arm's place in view space (ItemInHandRenderer.applyItemArmTransform), in blocks. */
const JAVA_FIRST_PERSON_ARM = [0.56, -0.52, -0.72];
/** Java draws hands with a 70 degree lens; this view's lens is 55 degrees. Depth is scaled so the picture is the same. */
const JAVA_HAND_FOV = 70;
const DEG = Math.PI / 180;

/**
 * Where the spear's picture (a 1 x 1 square, its texture as loaded) sits in the first-person view: the matrix from
 * the square to the view camera's space, for a lens of `fov` degrees. Java's arm place, then the display transform; the
 * picture's u axis runs to -x in the model as Java's first-person hand sees it (its sword's point goes in toward the
 * middle of the screen).
 * @param {number} [fov] the held-item camera's vertical field of view
 * @param {'right'|'left'} [hand]
 * @returns {THREE.Matrix4}
 */
export function spearFirstPersonMatrix(fov = 55, hand = 'right') {
  const left = hand === 'left';
  const i = left ? -1 : 1;
  const t = SPEAR_IN_HAND_DISPLAY[left ? 'firstperson_lefthand' : 'firstperson_righthand'];
  // Java's ItemTransform.apply turns a left hand's y and z back (and its x translation), as playerHands.js does.
  const r = left ? [t.rotation[0], -t.rotation[1], -t.rotation[2]] : t.rotation;
  const depth = Math.tan((JAVA_HAND_FOV / 2) * DEG) / Math.tan((fov / 2) * DEG);
  const m = new THREE.Matrix4().makeScale(1, 1, depth)
    .multiply(new THREE.Matrix4().makeTranslation(i * JAVA_FIRST_PERSON_ARM[0], JAVA_FIRST_PERSON_ARM[1], JAVA_FIRST_PERSON_ARM[2]))
    .multiply(new THREE.Matrix4().makeTranslation(i * t.translation[0] / 16, t.translation[1] / 16, t.translation[2] / 16))
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'XYZ')))
    .multiply(new THREE.Matrix4().makeScale(t.scale[0], t.scale[1], t.scale[2]))
    .multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
  return m;
}

/**
 * The spear's first-person pose for a stab and for the charge's stages, as offsets of the held item's place: a
 * position in view space and a turn (radians). `stab` runs 0 to 1 over the attack cooldown (the swing_animation
 * "stab" lasts it); `stage` is the charge's ('raising', 'engaged', 'tired', 'disengaged', 'spent') with `raise` its
 * 0-1 progress through the activation delay; `time` drives the tired stage's shake.
 *   - A stab drives the spear forward along its own line and draws it back.
 *   - Lowered into a charge, it comes in toward the middle of the screen and its point drops to the crosshair's
 *     height: "held out steadily" while engaged; tired, "rotating sideways and shaking"; disengaged "lowered down to
 *     the bottom of the screen".
 */
export function spearPose({ stab = null, stage = null, raise = 1, time = 0 } = {}) {
  const pose = { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
  if (stab !== null && stab >= 0 && stab < 1) {
    // Out fast (the first fifth), back slowly.
    const out = stab < 0.2 ? Math.sin((stab / 0.2) * Math.PI / 2) : Math.cos(((stab - 0.2) / 0.8) * Math.PI / 2);
    pose.position.x -= 0.12 * out; pose.position.y += 0.06 * out; pose.position.z -= 0.45 * out;
  }
  if (stage && stage !== 'spent') {
    const r = stage === 'raising' ? Math.max(0, Math.min(1, raise)) : 1;
    pose.position.x -= 0.16 * r; pose.position.y += 0.05 * r;
    pose.rotation.y += 0.12 * r;
    if (stage === 'tired') {
      pose.rotation.z += 0.55;
      pose.position.x += Math.sin(time * 47) * 0.008; pose.position.y += Math.sin(time * 61) * 0.008;
    }
    if (stage === 'disengaged') { pose.position.y -= 0.3; pose.rotation.x -= 0.25; }
  }
  if (stage === 'spent') { pose.position.y -= 0.42; pose.rotation.x -= 0.35; }
  return pose;
}

// ---- The shield, as Java draws it in first person -------------------------------------------------------------------
// Java's shield model is a plate 12 x 22 x 1 pixels with a 2 x 6 x 6 grip behind it. In first person it is held big,
// its face to the player: in the off hand at the lower left, in the main hand at the lower right, its top half seen and
// its bottom below the screen. Blocking brings it up and in, toward the middle of the screen. Drawing it as the flat
// item icon (every other tool's way) showed a small brown sticker floating at the lower right.
//
// The face is painted in the colours of the game's own shield item (public/assets/items/shield.png): its four plank
// tones, the dark middle board, the iron rim (light on the top and left edges, shaded on the right and bottom) and
// the iron boss with its highlight.
export const SHIELD_W = 12, SHIELD_H = 22;
/** World units for one pixel of the shield model in the held-item view. */
export const SHIELD_PIXEL = 0.038;
export const SHIELD_PLANKS = ['#9e6633', '#986231', '#925e2f', '#8c5a2d'];
export const SHIELD_COLORS = { board: '#6e461e', rimLight: '#c8cdd7', rimShade: '#a0a5af', boss: '#787d87', bossLight: '#dce1eb' };

/**
 * The shield's face, top row first: SHIELD_H rows of SHIELD_W colours. Vertical boards in the icon's plank tones, a
 * dark board down the middle, an iron rim and an iron boss in the centre.
 * @returns {string[][]}
 */
export function shieldFacePixels() {
  const rows = [];
  const midX = SHIELD_W / 2 - 1, midY = SHIELD_H / 2 - 1; // the boss's top-left inner pixel: x 5-6, y 10-11
  for (let y = 0; y < SHIELD_H; y++) {
    const row = [];
    for (let x = 0; x < SHIELD_W; x++) {
      let color;
      if (y === 0 || x === 0) color = SHIELD_COLORS.rimLight;
      else if (y === SHIELD_H - 1 || x === SHIELD_W - 1) color = SHIELD_COLORS.rimShade;
      else if (x >= midX - 1 && x <= midX + 2 && y >= midY - 1 && y <= midY + 2) {
        const inner = x >= midX && x <= midX + 1 && y >= midY && y <= midY + 1;
        color = inner ? SHIELD_COLORS.bossLight : SHIELD_COLORS.boss;
      } else if (x === midX || x === midX + 1) color = SHIELD_COLORS.board;
      else {
        // Two boards each side of the middle one, each in its own tone, with a short streak of darker grain here and
        // there (two pixels down, as grain runs along a board).
        const board = x < midX ? Math.floor((x - 1) / 2) : 2 + Math.floor((x - midX - 2) / 2);
        const streak = (yy) => (yy * 5 + x * 7 + board * 3) % 13 === 0;
        color = SHIELD_PLANKS[streak(y) || streak(y - 1) ? 3 : board % 3];
      }
      row.push(color);
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Where a held shield sits in the held-item view (the overlay camera at the origin looking down -Z), before the walk's
 * bob. `hand` is 'off' (the left hand) or 'main' (the right); `raise` runs from 0, held at the side, to 1, blocking.
 * Its face is to the player, turned a little inward and its top leaning away; blocking brings it up and in.
 * @returns {{position: {x: number, y: number, z: number}, rotation: {x: number, y: number, z: number}}}
 */
export function shieldPose(hand, raise = 0) {
  const side = hand === 'main' ? 1 : -1;
  const r = Math.max(0, Math.min(1, raise));
  const mix = (a, b) => a + (b - a) * r;
  return {
    position: { x: side * mix(0.6, 0.32), y: mix(-0.62, -0.37), z: mix(-0.92, -0.84) },
    rotation: { x: mix(-0.16, -0.04), y: -side * mix(0.2, 0.1), z: side * mix(0.07, -0.03) },
  };
}

const NOT_TURNED = { x: 0, y: 0, z: 0 };
/**
 * Food at the mouth: Java's applyEatTransform, item place and flat-item display multiplied out. Its z is for this
 * overlay's 55 degree view, in place of Java's 70.
 */
const AT_MOUTH = {
  place: new THREE.Vector3(-0.033, -0.35, -0.95),
  turn: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 18)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 6))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 25 * Math.PI / 180)),
};
/** Seconds the shield takes to come up to block, or to go back down. */
const SHIELD_RAISE_TIME = 0.1;

export class HeldItemRenderer {
  constructor(camera, textureManager) {
    this.camera = camera;
    this.tm = textureManager;

    this.scene = new THREE.Scene();
    const aspect = typeof window !== 'undefined' && window.innerHeight ? window.innerWidth / window.innerHeight : 1;
    this.overlayCamera = new THREE.PerspectiveCamera(55, aspect, 0.05, 10);

    // Subtle lighting for held item
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(2, 4, 3);
    this.scene.add(dirLight);

    // Held item container
    this.container = new THREE.Group();
    this.scene.add(this.container);

    // Initial base transform (lower right hand)
    this.basePos = new THREE.Vector3(0.55, -0.45, -0.85);
    this.baseRot = new THREE.Euler(0.2, -0.4, 0.1);
    this.container.position.copy(this.basePos);
    this.container.rotation.copy(this.baseRot);

    this.currentItem = null;
    this.currentMesh = null;

    // The off hand, at the lower left. Only a shield is drawn there.
    this.offhandContainer = new THREE.Group();
    this.scene.add(this.offhandContainer);
    this.offhandItem = null;
    this.offhandMesh = null;
    // How far each hand's shield is up, 0 at the side to 1 blocking.
    this.shieldRaise = { main: 0, off: 0 };

    // Swing animation state
    this.swingProgress = 0;
    this.isSwinging = false;
    this.swingSpeed = 5.5;
    // The spear's stab (seconds into it, of how long) and its charge stage (spearCombat.js).
    this.stabTime = null;
    this.stabDuration = 0.65;
    this.spearStage = null;
    this.spearRaise = 0;
    this.spearClock = 0;

    this.bobTime = 0;

    this.textureLoader = typeof document !== 'undefined' ? new THREE.TextureLoader() : null;
    this.cachedMaterials = new Map();
    this.unsubscribePack = resourcePackManager.onChange(() => {
      this.cachedMaterials.clear();
      if (this.currentItem) this.setItem(this.currentItem, true);
    });
    this.unsubscribeSkin = skinManager.onChange(() => {
      if (!this.currentItem) this.setItem(null, true);
    });

    // Initialize default empty hand arm
    this.setItem(null, true);
  }

  loadTexture(url) {
    if (typeof document === 'undefined') {
      const tex = new THREE.Texture();
      tex.name = url;
      return tex;
    }
    const tex = this.textureLoader.load(url);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  swing() {
    this.isSwinging = true;
    this.swingProgress = 0;
  }

  /** A spear's jab: a stab forward and back over `duration` seconds (the spear's attack cooldown). */
  stab(duration = 0.65) {
    this.stabTime = 0;
    this.stabDuration = Math.max(0.05, duration);
  }

  /** The spear's charge stage, null when not charging, and how far through the activation delay it is (0-1). */
  setSpearCharge(stage, raise = 0) {
    this.spearStage = stage ?? null;
    this.spearRaise = raise;
  }

  recoil() {
    this.container.position.z += 0.08;
    setTimeout(() => {
      this.container.position.z -= 0.08;
    }, 100);
  }

  /** Take a held mesh out of its hand and free the geometry it made for itself. */
  disposeHeldMesh(container, mesh) {
    container.remove(mesh);
    if (mesh.userData?.disposeGeo) mesh.geometry?.dispose();
    for (const child of mesh.children) {
      if (child.userData?.disposeGeo) child.geometry?.dispose();
    }
  }

  /** The shield's face as a texture, made once: a data texture, so it needs no canvas or image load. */
  shieldFaceTexture() {
    if (this.shieldTexture) return this.shieldTexture;
    const rows = shieldFacePixels();
    const data = new Uint8Array(SHIELD_W * SHIELD_H * 4);
    rows.forEach((row, y) => row.forEach((hex, x) => {
      // A data texture's first row is the bottom of the picture. The bytes are the sRGB colours, as in a PNG.
      const i = ((SHIELD_H - 1 - y) * SHIELD_W + x) * 4;
      data[i] = parseInt(hex.slice(1, 3), 16);
      data[i + 1] = parseInt(hex.slice(3, 5), 16);
      data[i + 2] = parseInt(hex.slice(5, 7), 16);
      data[i + 3] = 255;
    }));
    const tex = new THREE.DataTexture(data, SHIELD_W, SHIELD_H, THREE.RGBAFormat);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.shieldTexture = tex;
    return tex;
  }

  /**
   * A shield as Java's model has it: a plate 12 x 22 x 1 pixels, its face (+Z, to the player) painted, its back
   * planks and its edges iron, with a 2 x 6 x 6 grip on the back. Centred on the plate.
   */
  createShieldMesh() {
    const px = SHIELD_PIXEL;
    let mats = this.cachedMaterials.get('held-shield');
    if (!mats) {
      const face = new THREE.MeshLambertMaterial({ map: this.shieldFaceTexture() });
      const edge = new THREE.MeshLambertMaterial({ color: SHIELD_COLORS.rimShade });
      const back = new THREE.MeshLambertMaterial({ color: SHIELD_PLANKS[3] });
      const grip = new THREE.MeshLambertMaterial({ color: SHIELD_COLORS.board });
      // BoxGeometry's faces: +X, -X, +Y, -Y, +Z (the face), -Z (the back).
      mats = { plate: [edge, edge, edge, edge, face, back], grip };
      this.cachedMaterials.set('held-shield', mats);
    }
    const plate = new THREE.Mesh(new THREE.BoxGeometry(SHIELD_W * px, SHIELD_H * px, px), mats.plate);
    plate.userData = { isShield: true, itemId: 'shield', disposeGeo: true };
    const grip = new THREE.Mesh(new THREE.BoxGeometry(2 * px, 6 * px, 6 * px), mats.grip);
    grip.position.z = -(0.5 + 3) * px;
    grip.userData = { disposeGeo: true };
    plate.add(grip);
    return plate;
  }

  /** The off hand's item. Only a shield shows there; anything else leaves the lower left empty, as before. */
  setOffhandItem(item, force = false) {
    const shown = item?.id === 'shield' ? item : null;
    if (!force && this.isItemEqual(this.offhandItem, shown) && (this.offhandMesh || !shown)) return;
    this.offhandItem = shown;
    if (this.offhandMesh) {
      this.disposeHeldMesh(this.offhandContainer, this.offhandMesh);
      this.offhandMesh = null;
    }
    if (!shown) { this.shieldRaise.off = 0; return; }
    this.offhandMesh = this.createShieldMesh();
    this.offhandContainer.add(this.offhandMesh);
  }

  setItem(item, force = false) {
    if (!force && this.currentMesh && this.isItemEqual(this.currentItem, item)) return;

    this.currentItem = item;
    if (this.currentMesh) {
      this.disposeHeldMesh(this.container, this.currentMesh);
      this.currentMesh = null;
    }
    if (item?.id !== 'shield') this.shieldRaise.main = 0;

    if (item?.id === 'shield') {
      this.currentMesh = this.createShieldMesh();
      this.container.add(this.currentMesh);
      return;
    }

    if (!item) {
      // Empty Hand (Rendered using equipped player skin and authentic arm model)
      const skin = skinManager.getEquippedSkin();
      const isSlim = skin?.model === 'slim';
      const armTexW = isSlim ? 3 : 4;
      const armWidth = isSlim ? 0.20 : 0.25;
      const armLength = 0.75;
      const armDepth = 0.25;

      // Base Arm (Right Arm: texX 40, texY 16)
      const baseGeo = new THREE.BoxGeometry(armWidth, armLength, armDepth);
      applyBoxUVs(baseGeo, 40, 16, armTexW, 12, 4);
      const baseMat = skinManager.getArmMaterial();
      const armMesh = new THREE.Mesh(baseGeo, baseMat);
      armMesh.userData = { disposeGeo: true };

      // Sleeve Overlay (Right Sleeve: texX 40, texY 32)
      const overlayMat = skinManager.getArmOverlayMaterial();
      const sleeveGeo = new THREE.BoxGeometry(armWidth + 0.015, armLength + 0.015, armDepth + 0.015);
      applyBoxUVs(sleeveGeo, 40, 32, armTexW, 12, 4);
      const sleeveMesh = new THREE.Mesh(sleeveGeo, overlayMat);
      sleeveMesh.userData = { disposeGeo: true };
      armMesh.add(sleeveMesh);

      armMesh.rotation.set(1.55, 0.25, -0.2);
      armMesh.position.set(-0.05, 0.07, -0.05);

      this.currentMesh = armMesh;
      this.container.add(armMesh);
      return;
    }

    const numericId = typeof item.id === 'string' ? (BLOCKS[item.id.toUpperCase()] ?? (item.id === 'chest' ? BLOCKS.CHEST : item.id)) : item.id;
    const blockDef = BLOCK_DEFS[numericId] || (typeof item.id === 'number' ? BLOCK_DEFS[item.id] : null);
    const itemDef = ITEMS[item.id];
    // `blockDef` is null, not undefined, for an item that is not a block -- comparing it with undefined made every
    // held item (food, tools, potions) a missing-texture cube. Found by the visual parity audit's V-HELD case.
    const isBlock = Boolean(item.isBlock || blockDef || itemDef?.isBlock || item.id === 'chest');

    if (!isBlock && isSpear(item.id)) {
      // In a hand, the 32 x 32 in-hand picture, placed by Java's spear_in_hand transform (spearFirstPersonMatrix).
      const url = resourcePackManager.resolveItemTexture(`${item.id}_in_hand`) || itemDef?.inHandIcon || `/assets/items/${item.id}_in_hand.png`;
      let mat = this.cachedMaterials.get(url);
      if (!mat) {
        mat = new THREE.MeshLambertMaterial({ map: this.loadTexture(url), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
        this.cachedMaterials.set(url, mat);
      }
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.userData = { isItem: true, isSpear: true, itemId: item.id, iconUrl: url, disposeGeo: true };
      // Its matrix is set from the container's resting place, so the container's bob and the stab move it from there.
      const rest = new THREE.Matrix4().compose(this.basePos, new THREE.Quaternion().setFromEuler(this.baseRot), new THREE.Vector3(1, 1, 1));
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(rest.invert().multiply(spearFirstPersonMatrix(this.overlayCamera.fov)));
      this.currentMesh = mesh;
      this.container.add(mesh);
      return;
    }

    if (isBlock && (numericId === BLOCKS.WATER || item.id === BLOCKS.WATER)) {
      let material = this.cachedMaterials.get('held-water');
      if (!material) {
        material = new THREE.MeshPhongMaterial({ color: 0x359ddc, transparent: true, opacity: .72, shininess: 100, specular: 0xc5eeff, emissive: 0x10335a, emissiveIntensity: .3 });
        this.cachedMaterials.set('held-water', material);
      }
      this.currentMesh = new THREE.Mesh(new THREE.BoxGeometry(.43, .38, .43), material);
      this.currentMesh.userData = { disposeGeo: true };
      this.currentMesh.rotation.set(.3, .7, 0);
      this.container.add(this.currentMesh);
      return;
    }

    const isPlant = Boolean(
      blockDef?.plant ||
      blockDef?.crop ||
      blockDef?.waterPlant ||
      (typeof item.id === 'string' && /flower|tulip|orchid|daisy|dandelion|poppy|allium|bluet|lily|rose|peony|lilac|sunflower|sapling|mushroom|fungus/.test(item.id))
    );

    if (isPlant) {
      // Java Edition: held flowers/plants are 2D item sprites with transparent alpha (no solid cube)
      const texName = blockDef?.textures?.all || blockDef?.textures?.side || blockDef?.textures?.top || (typeof item.id === 'string' ? `${item.id}.png` : 'dandelion.png');
      const customUrl = resourcePackManager.resolveBlockTexture(texName);
      const iconUrl = customUrl || (itemDef?.icon || `/assets/blocks/${texName}`);

      let mat = this.cachedMaterials.get(iconUrl);
      if (!mat) {
        const tex = this.loadTexture(iconUrl);
        mat = new THREE.MeshLambertMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.1,
          side: THREE.DoubleSide
        });
        this.cachedMaterials.set(iconUrl, mat);
      }

      const geo = new THREE.PlaneGeometry(0.5, 0.5);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { isPlant: true, isSprite: true, iconUrl, disposeGeo: true };
      mesh.rotation.set(0.1, -0.2, 0.3);
      this.currentMesh = mesh;
      this.container.add(mesh);
      return;
    }

    if (isBlock) {
      // Miniature 3D Block
      const blockId = numericId !== undefined && BLOCK_DEFS[numericId] ? numericId : item.id;
      const geo = createBlockGeometry(blockId, this.tm);
      geo.translate(-0.5, -0.5, -0.5);
      geo.scale(0.5, 0.5, 0.5);
      const def = BLOCK_DEFS[blockId];
      const mat = def?.light ? this.tm.lightMaterial : (def?.transparent ? this.tm.transparentMaterial : this.tm.opaqueMaterial);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { isBlock: true, blockId, disposeGeo: true };
      mesh.rotation.set(0.3, 0.7, 0);
      this.currentMesh = mesh;
      this.container.add(mesh);
    } else {
      // 2D/3D Item Sprite / Tool
      const it = ITEMS[item.id];
      const customUrl = resourcePackManager.resolveItemTexture(item.id);
      const iconUrl = customUrl || (it ? it.icon : '/assets/items/stick.png');

      let mat = this.cachedMaterials.get(iconUrl);
      if (!mat) {
        const tex = this.loadTexture(iconUrl);
        mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
        this.cachedMaterials.set(iconUrl, mat);
      }

      const geo = new THREE.PlaneGeometry(0.5, 0.5);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { isItem: true, itemId: item.id, disposeGeo: true };
      mesh.rotation.set(0.1, -0.2, 0.3);
      this.currentMesh = mesh;
      this.container.add(mesh);
      if (item.id === 'bow') {
        // Placed as Java places it (bowLook.js), at rest and drawn.
        geo.scale(2, 2, 1);
        mesh.matrixAutoUpdate = false;
        mesh.userData.bow = { rest: mat, time: 0 };
        this.drawBow(0, 0);
      } else if (item.id === 'crossbow') {
        geo.scale(2, 2, 1);
        mesh.matrixAutoUpdate = false;
        mesh.userData.crossbow = { rest: mat, time: 0 };
        this.drawCrossbow(0, item.charged?.id ?? null, 0);
      }
    }
  }

  /** The bow in the hand, `amount` drawn (0 to 1). */
  drawBow(amount, dt) {
    const mesh = this.currentMesh, bow = mesh?.userData.bow;
    if (!bow) return false;
    bow.time = amount > 0 ? bow.time + dt : 0;
    mesh.material = bowMaterial(bow.rest, bowPicture(amount > 0 ? amount : null));
    mesh.matrix.copy(firstPersonBow(amount, bow.time));
    mesh.matrixWorldNeedsUpdate = true;
    return true;
  }

  /** The crossbow in the hand, `amount` loaded (0 to 1), or `loaded` with an item. */
  drawCrossbow(amount, loaded, dt) {
    const mesh = this.currentMesh, crossbow = mesh?.userData.crossbow;
    if (!crossbow) return false;
    crossbow.time = amount > 0 ? crossbow.time + dt : 0;
    mesh.material = crossbowMaterial(crossbow.rest, amount, loaded);
    mesh.matrix.copy(firstPersonCrossbow(amount, crossbow.time, Boolean(loaded)));
    mesh.matrixWorldNeedsUpdate = true;
    return true;
  }

  isItemEqual(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.id === b.id && a.isBlock === b.isBlock;
  }

  /**
   * @param {number} dt
   * @param {number} playerSpeed
   * @param {number|null} useElapsed seconds into eating or drinking, or null
   * @param {boolean} blocking the player is blocking: the shield in the off hand comes up
   * @param {number} bowDraw how far the bow is drawn, 0 to 1
   * @param {number} crossbowDraw how far the crossbow is loaded, 0 to 1
   * @param {string|null} loaded what a loaded crossbow holds
   */
  update(dt, playerSpeed, useElapsed = null, blocking = false, bowDraw = 0, crossbowDraw = 0, loaded = null) {
    // 0. A shield comes up to block and goes down again over SHIELD_RAISE_TIME.
    const mainShield = this.currentItem?.id === 'shield';
    const offShield = Boolean(this.offhandMesh);
    const blockingHand = blocking && offShield ? 'off' : null;
    const step = dt / SHIELD_RAISE_TIME;
    for (const hand of ['main', 'off']) {
      const target = blockingHand === hand ? 1 : 0;
      const now = this.shieldRaise[hand];
      this.shieldRaise[hand] = target > now ? Math.min(target, now + step) : Math.max(target, now - step);
    }

    // 1. Walking bobbing
    if (playerSpeed > 0.1) {
      this.bobTime += dt * playerSpeed * 1.5;
    }
    const bobX = Math.cos(this.bobTime) * 0.025;
    const bobY = Math.abs(Math.sin(this.bobTime)) * 0.035;

    // 2. Swing animation curve
    let swingRotX = 0;
    let swingRotY = 0;
    let swingRotZ = 0;

    if (this.isSwinging) {
      this.swingProgress += dt * this.swingSpeed;
      if (this.swingProgress >= 1.0) {
        this.swingProgress = 0;
        this.isSwinging = false;
      }
      const s = Math.sin(this.swingProgress * Math.PI);
      swingRotX = -s * 0.85;
      swingRotY = -s * 0.45;
      swingRotZ = s * 0.35;
    }

    // A spear stabs instead of swinging, and is lowered into its charge (spearPose).
    const spear = this.currentMesh?.userData?.isSpear === true;
    let spearOffset = null;
    if (spear) {
      swingRotX = 0; swingRotY = 0; swingRotZ = 0;
      this.isSwinging = false;
      this.spearClock += dt;
      let stab = null;
      if (this.stabTime !== null) {
        this.stabTime += dt;
        stab = this.stabTime / this.stabDuration;
        if (stab >= 1) { this.stabTime = null; stab = null; }
      }
      spearOffset = spearPose({ stab, stage: this.spearStage, raise: this.spearRaise, time: this.spearClock });
    } else {
      this.stabTime = null;
    }

    // Apply combined transforms. A shield in the main hand is held at its own place, not the tools' one.
    const main = mainShield ? shieldPose('main', this.shieldRaise.main) : null;
    const bow = this.drawBow(bowDraw, dt) || this.drawCrossbow(crossbowDraw, loaded, dt);
    const basePos = main ? main.position : bow ? FIRST_PERSON_BOW : this.basePos;
    const baseRot = main ? main.rotation : bow ? NOT_TURNED : this.baseRot;
    this.container.position.set(
      basePos.x + bobX,
      basePos.y + bobY,
      basePos.z
    );

    this.container.rotation.set(
      baseRot.x + swingRotX,
      baseRot.y + swingRotY,
      baseRot.z + swingRotZ
    );
    if (spearOffset) {
      this.container.position.x += spearOffset.position.x;
      this.container.position.y += spearOffset.position.y;
      this.container.position.z += spearOffset.position.z;
      this.container.rotation.x += spearOffset.rotation.x;
      this.container.rotation.y += spearOffset.rotation.y;
      this.container.rotation.z += spearOffset.rotation.z;
    }
    if (useElapsed !== null) this.raiseToMouth(eatMotion(useElapsed, consumeSeconds(this.currentItem?.id)));

    // The off hand's shield bobs with the walk, mirrored; it does not swing with the main hand.
    if (offShield) {
      const off = shieldPose('off', this.shieldRaise.off);
      this.offhandContainer.position.set(off.position.x - bobX, off.position.y + bobY, off.position.z);
      this.offhandContainer.rotation.set(off.rotation.x, off.rotation.y, off.rotation.z);
    }
  }

  /** Food or drink before the mouth, upright and leaning toward it (`eatMotion`): Java's applyEatTransform. */
  raiseToMouth({ raise, bob }) {
    const mesh = this.currentMesh;
    if (!mesh) return;
    // Where Java has the item's own middle and turn; the mesh's place in the container is taken off again.
    const turned = AT_MOUTH.turn.clone().multiply(mesh.quaternion.clone().invert());
    const place = AT_MOUTH.place.clone().sub(mesh.position.clone().applyQuaternion(turned));
    this.container.position.lerp(place, raise);
    this.container.quaternion.slerp(turned, raise);
    this.container.position.y += bob * 0.1;
  }

  render(renderer) {
    // Only render held item in 1st person
    renderer.clearDepth();
    renderer.render(this.scene, this.overlayCamera);
  }

  resize(width, height) {
    this.overlayCamera.aspect = width / height;
    this.overlayCamera.updateProjectionMatrix();
  }
}
