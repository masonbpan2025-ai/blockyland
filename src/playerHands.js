// What a player holds, seen in third person: the item in each hand, placed as Java places it. Java's ItemInHandLayer
// takes the arm's own frame, turns it (X -90 degrees, Y 180 degrees), moves to the grip (1 px out, 2 px forward,
// 10 px down the arm) and then applies the item model's own "thirdperson" display transform: a sword (the handheld
// model) points forward from the fist, a flat item (the generated model) lies in the palm, a bow stands upright, a
// block is a small tilted cube, and a shield (its own 3D model, 12 x 22 x 1 px with a grip) is carried at the side
// with its face out -- and, while blocking (the shield_blocking model), turned to face forward in front of the chest.
//
// Used by this player's own body in third person (player.js), the other players of a shared world
// (multiplayer/remotePlayerManager.js) and the Player Inspector. The arm poses themselves are playerPose.js's.
import * as THREE from 'three';
import { bowMaterial, bowPicture, crossbowMaterial } from './bowLook.js';
import { isHandheld } from './playerPose.js';
import { SHIELD_W, SHIELD_H, SHIELD_PLANKS, SHIELD_COLORS, shieldFacePixels } from './heldItem.js';
import { isSpear, SPEAR_IN_HAND_DISPLAY } from './spear.js';
import { ITEMS } from './blocks.js';

/**
 * The item models' third-person display transforms (Java's item/generated, item/handheld, item/bow, block/block,
 * item/shield and item/shield_blocking, item/spear_in_hand): rotation in degrees (X of Y of Z), translation in pixels,
 * a scale (one number, or x, y, z: the spear's is 1.7, 1.7, 0.85). A left hand mirrors the right one's unless the model
 * gives its own (the shield and the bow do; the spear's left is the mirror of its right).
 */
export const DISPLAY = {
  generated: { right: { rotation: [0, 0, 0], translation: [0, 3, 1], scale: 0.55 } },
  handheld: { right: { rotation: [0, -90, 55], translation: [0, 4, 0.5], scale: 0.85 } },
  bow: { right: { rotation: [-80, 260, -40], translation: [-1, -2, 2.5], scale: 0.9 }, left: { rotation: [-80, -280, 40], translation: [-1, -2, 2.5], scale: 0.9 } },
  block: { right: { rotation: [75, 45, 0], translation: [0, 2.5, 0], scale: 0.375 } },
  shield: { right: { rotation: [0, 90, 0], translation: [10, 6, -4], scale: 1 }, left: { rotation: [0, 90, 0], translation: [10, 6, 12], scale: 1 } },
  shieldBlocking: { right: { rotation: [45, 135, 0], translation: [3.51, 11, -2], scale: 1 }, left: { rotation: [45, 135, 0], translation: [13.51, 3, 5], scale: 1 } },
  // A spear is held long and level, under the arm, its point forward (its 32 x 32 in-hand picture; spear.js).
  // Its left transform is its own (Java applies it with y and z turned back, so both hands hold it the same way).
  spear: { right: SPEAR_IN_HAND_DISPLAY.thirdperson_righthand, left: SPEAR_IN_HAND_DISPLAY.thirdperson_lefthand },
};

/** How an item is drawn in a hand: 'shield', 'bow', 'spear', 'handheld' (by the handle), 'block' or 'generated' (flat). */
export function heldItemKind(id) {
  if (id === null || id === undefined) return null;
  if (typeof id === 'number') return 'block';
  if (id === 'shield') return 'shield';
  if (isSpear(id)) return 'spear';
  if (id === 'bow' || id === 'crossbow') return 'bow';
  return isHandheld(id) ? 'handheld' : 'generated';
}

const D = Math.PI / 180;
const m4 = () => new THREE.Matrix4();
/** Java's model frame to this model's: a half turn about Z (x and y change sign). */
const FLIP = m4().makeScale(-1, -1, 1);

/**
 * Java's ItemTransform.apply: translate (mirrored in x for a left hand), turn X of Y of Z (y and z mirrored for a left
 * hand), scale. A left hand is mirrored whether its transform is its own or the right hand's.
 */
function displayMatrix(t, left) {
  const i = left ? -1 : 1;
  const [rx, ry, rz] = t.rotation;
  const sy = i;
  const rotation = m4().makeRotationFromEuler(new THREE.Euler(rx * D, sy * ry * D, sy * rz * D, 'XYZ'));
  return m4().makeTranslation(i * t.translation[0] / 16, t.translation[1] / 16, t.translation[2] / 16)
    .multiply(rotation).multiply(Array.isArray(t.scale) ? m4().makeScale(...t.scale) : m4().makeScale(t.scale, t.scale, t.scale));
}

/**
 * Where an item sits in an arm of this game's player model: the matrix from the item's own space to the arm group's.
 * Blocks, flat items and handheld items are taken centred on their middle, a 1-unit cube or square; the shield in
 * its model's pixels (playerShieldModel).
 * @param {'shield'|'bow'|'handheld'|'block'|'generated'} kind
 * @param {'right'|'left'} hand
 * @param {{blocking?: boolean}} [opts] a shield raised to block
 * @returns {THREE.Matrix4}
 */
export function handItemMatrix(kind, hand, { blocking = false } = {}) {
  const left = hand === 'left';
  const i = left ? -1 : 1;
  const set = kind === 'shield' ? DISPLAY[blocking ? 'shieldBlocking' : 'shield'] : DISPLAY[kind] ?? DISPLAY.generated;
  const own = left && set.left;
  // Java's arm pivot is 2 px below the top of the arm and 1 px in from its middle; this model's is at the top, in the
  // middle. The grip is measured from Java's.
  const m = m4().makeTranslation(-i / 16, -2 / 16, 0)
    .multiply(FLIP)
    .multiply(m4().makeRotationX(-90 * D))
    .multiply(m4().makeRotationY(180 * D))
    .multiply(m4().makeTranslation(i / 16, 2 / 16, -10 / 16))
    .multiply(displayMatrix(own ? set.left : set.right, left));
  // The shield is drawn by its entity renderer: from its block-item corner (-0.5 each way), flipped (y and z), in pixels.
  if (kind === 'shield') m.multiply(m4().makeTranslation(-0.5, -0.5, -0.5)).multiply(m4().makeScale(1 / 16, -1 / 16, -1 / 16));
  return m;
}

let shieldMaterials = null;
/** The shield's face as a texture: the first-person shield's pixels (heldItem.js), its top row at the model's top. */
function shieldParts() {
  if (shieldMaterials) return shieldMaterials;
  const rows = shieldFacePixels();
  const data = new Uint8Array(SHIELD_W * SHIELD_H * 4);
  // The model's y runs down, and a data texture's first row is at the bottom (v 0, the face's -y side): row 0 first.
  rows.forEach((row, y) => row.forEach((hex, x) => {
    const at = (y * SHIELD_W + (SHIELD_W - 1 - x)) * 4;
    data[at] = parseInt(hex.slice(1, 3), 16);
    data[at + 1] = parseInt(hex.slice(3, 5), 16);
    data[at + 2] = parseInt(hex.slice(5, 7), 16);
    data[at + 3] = 255;
  }));
  const map = new THREE.DataTexture(data, SHIELD_W, SHIELD_H, THREE.RGBAFormat);
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  const face = new THREE.MeshLambertMaterial({ map });
  const edge = new THREE.MeshLambertMaterial({ color: SHIELD_COLORS.rimShade });
  const back = new THREE.MeshLambertMaterial({ color: SHIELD_PLANKS[3] });
  const grip = new THREE.MeshLambertMaterial({ color: SHIELD_COLORS.board });
  // BoxGeometry's faces: +X, -X, +Y, -Y, +Z (the back, to the arm), -Z (the face, out).
  shieldMaterials = { plate: [edge, edge, edge, edge, back, face], grip };
  return shieldMaterials;
}

/**
 * Java's shield model (ShieldModel): a plate 12 x 22 x 1 px (x -6..6, y -11..11, z -2..-1, its face at z -2) and a
 * grip 2 x 6 x 6 px behind it, in model pixels with y down -- the space handItemMatrix('shield') takes.
 */
export function playerShieldModel() {
  const parts = shieldParts();
  const shield = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(SHIELD_W, SHIELD_H, 1), parts.plate);
  plate.position.set(0, 0, -1.5);
  plate.name = 'shield_plate';
  const grip = new THREE.Mesh(new THREE.BoxGeometry(2, 6, 6), parts.grip);
  grip.position.set(0, 0, 2);
  grip.name = 'shield_grip';
  shield.add(plate, grip);
  shield.userData.disposeGeometry = true;
  return shield;
}

const spearMaterials = new Map();
/**
 * A spear in a hand: a 1 x 1 square with its 32 x 32 in-hand picture (vanilla draws the in-hand picture in every
 * hand, a player's or a mob's, and the icon only in the inventory, on the ground and in a frame). Its point is the
 * picture's top left corner.
 */
export function spearHandMesh(id) {
  const url = ITEMS[id]?.inHandIcon ?? `/assets/items/${id}_in_hand.png`;
  let material = spearMaterials.get(url);
  if (!material) {
    let map;
    if (typeof document === 'undefined') { map = new THREE.Texture(); map.name = url; }
    else { map = new THREE.TextureLoader().load(url); map.magFilter = map.minFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; }
    material = new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
    spearMaterials.set(url, material);
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.userData.disposeGeometry = true;
  mesh.userData.inHandIcon = url;
  return mesh;
}

/** An item's mesh in its hand space: the game's own item pictures and blocks (ItemVisuals), or plain stand-ins. */
function itemMesh(id, kind, visuals) {
  if (kind === 'shield') return playerShieldModel();
  if (kind === 'spear') return spearHandMesh(id);
  if (kind === 'block') {
    if (visuals?.create) return visuals.create(id, true, 1);
    return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x8b6a3e }));
  }
  if (visuals?.create) {
    // The drop's picture is two crossed squares, 1.25 x its size; a hand holds one, a unit square.
    const mesh = visuals.create(id, false, 0.8);
    if (mesh.children?.length > 1) mesh.remove(mesh.children[1]);
    return mesh;
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xb0b0b0, side: THREE.DoubleSide }));
}

/** The same for whoever else holds something. */
export const heldItemMesh = (id, visuals) => itemMesh(id, heldItemKind(id), visuals);

/** The two hand slots of a player model, made once: a group at the end of each arm, named 'hand_slot'. */
export function handSlots(model) {
  if (model.userData.hands) return model.userData.hands;
  const slot = (arm) => {
    const g = new THREE.Group();
    g.name = 'hand_slot';
    g.matrixAutoUpdate = false;
    arm.add(g);
    return g;
  };
  model.userData.hands = { right: slot(model.rightArm), left: slot(model.leftArm) };
  return model.userData.hands;
}

function release(object, visuals) {
  // Out of the hand first, whatever the pool does: setHandItem empties a hand until it has no children left.
  object.removeFromParent();
  if (visuals?.release && !object.userData.disposeGeometry) { visuals.release(object); return; }
  object.traverse((child) => child.geometry?.dispose());
}

/**
 * Put an item (an item id, a block id, `{id}` or null) in one hand of a player model. Unchanged items are kept.
 * @returns {THREE.Object3D|null|undefined} the new mesh, null for an empty hand, undefined when unchanged
 */
export function setHandItem(model, hand, item, { visuals = null } = {}) {
  const slot = handSlots(model)[hand];
  const id = item?.id ?? (typeof item === 'string' || Number.isInteger(item) ? item : null);
  if (slot.userData.itemId === id && slot.userData.placed) return undefined;
  while (slot.children.length) release(slot.children[0], visuals);
  slot.userData.itemId = id;
  slot.userData.placed = true;
  const kind = heldItemKind(id);
  slot.userData.kind = kind;
  slot.userData.raised = null;
  placeSlot(slot, hand, false);
  if (kind === null) return null;
  const mesh = itemMesh(id, kind, visuals);
  mesh.name = 'held_item';
  mesh.userData.itemId = id;
  slot.add(mesh);
  return mesh;
}

function placeSlot(slot, hand, raised) {
  if (slot.userData.raised === raised) return;
  slot.userData.raised = raised;
  if (slot.userData.kind) slot.matrix.copy(handItemMatrix(slot.userData.kind, hand, { blocking: raised }));
  else slot.matrix.identity();
  slot.matrixWorldNeedsUpdate = true;
}

/**
 * Show what each hand of a player model holds (a right-handed player: the main hand right, the off hand left), with
 * the shield of the `blocking` hand turned to face forward.
 * @param {THREE.Object3D} model
 * @param {{right?: any, left?: any, blocking?: 'right'|'left'|null, visuals?: object|null}} hands
 */
export function holdItems(model, { right = null, left = null, blocking = null, visuals = null } = {}) {
  const slots = handSlots(model);
  setHandItem(model, 'right', right, { visuals });
  setHandItem(model, 'left', left, { visuals });
  placeSlot(slots.right, 'right', blocking === 'right' && slots.right.userData.kind === 'shield');
  placeSlot(slots.left, 'left', blocking === 'left' && slots.left.userData.kind === 'shield');
  return slots;
}

/** Show the bow in the `hand` that draws it as far drawn as it is (`amount`, 0 to 1); any other bow is at rest. */
export function drawBow(model, hand, amount = 0) {
  for (const [side, slot] of Object.entries(handSlots(model))) {
    if (slot.userData.itemId !== 'bow') continue;
    const picture = bowPicture(side === hand && amount > 0 ? amount : null);
    slot.traverse((part) => {
      if (!part.isMesh) return;
      part.userData.restMaterial ??= part.material;
      part.material = bowMaterial(part.userData.restMaterial, picture);
    });
    slot.userData.bowPicture = picture;
  }
}

/** Show each hand's crossbow: `amount` loaded in the `hand` loading it, or with what is `loaded` in it ({right, left}: item ids). */
export function drawCrossbow(model, hand, amount = 0, loaded = {}) {
  for (const [side, slot] of Object.entries(handSlots(model))) {
    if (slot.userData.itemId !== 'crossbow') continue;
    slot.traverse((part) => {
      if (!part.isMesh) return;
      part.userData.restMaterial ??= part.material;
      part.material = crossbowMaterial(part.userData.restMaterial, side === hand ? amount : 0, loaded[side] ?? null);
    });
  }
}

/** Turn a hand's shield to block, or back (used where the items are set elsewhere). */
export function raiseShield(model, blocking) {
  const slots = handSlots(model);
  placeSlot(slots.right, 'right', blocking === 'right' && slots.right.userData.kind === 'shield');
  placeSlot(slots.left, 'left', blocking === 'left' && slots.left.userData.kind === 'shield');
}
