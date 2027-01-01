// How a wolf looks (https://minecraft.wiki/w/Wolf): the wild, the angry (red eyes, bared teeth) and the tame face, the
// collar, and how it stands, sits and holds its tail. The poses are Java's WolfModel.setupAnim, in this project's axes
// (y = 24 - Java's y, z = -Java's z; a turn about x keeps its sign).
import * as THREE from 'three';
import { SHEEP_COLOR_HEX } from './sheepBehavior.js';

export const WOLF_SKINS = { wild: '/assets/entity/wolf/wolf.png', tame: '/assets/entity/wolf/wolf_tame.png', angry: '/assets/entity/wolf/wolf_angry.png' };
export const WOLF_COLLAR = '/assets/entity/wolf/wolf_collar.png';

/** Java's order: a tame wolf keeps its tame face whatever it fights. */
export const wolfSkin = (wolf) => (wolf.isTamed ? 'tame' : wolf.isAngry ? 'angry' : 'wild');

/** One texture for every wolf of a manager. */
function texture(manager, path) { return ((manager.wolfTextures ??= {})[path] ??= manager.loadTexture(path)); }

/** Do `then` once the picture is there; at once where nothing is drawn. */
function whenReady(manager, picture, then) {
  if (typeof document === 'undefined' || !manager.constructor.onTextureReady) then();
  else manager.constructor.onTextureReady(picture, then);
}

/** The collar: the mane's own box with Java's collar picture on it, in the dye's colour. */
export function wolfCollar(manager, mane, color) {
  const material = new THREE.MeshLambertMaterial({ color, alphaTest: 0.5, visible: false });
  const picture = texture(manager, WOLF_COLLAR);
  whenReady(manager, picture, () => { material.map = picture; material.visible = true; material.needsUpdate = true; });
  const collar = new THREE.Mesh(mane.geometry, material);
  collar.name = 'collar';
  collar.scale.setScalar(1.03);
  collar.position.copy(mane.position);
  collar.visible = false;
  for (const path of Object.values(WOLF_SKINS)) texture(manager, path); // on their way before they are needed
  return collar;
}

/** Give the wolf the face and the collar of what it now is. */
export function dressWolf(manager, wolf) {
  const { collarMesh: collar } = wolf, skin = wolfSkin(wolf);
  if (collar) {
    collar.visible = Boolean(wolf.isTamed);
    const hex = SHEEP_COLOR_HEX[wolf.collarColor] ?? SHEEP_COLOR_HEX.red;
    if (wolf.collarShown !== hex) { wolf.collarShown = hex; collar.material.color.setHex(hex); }
  }
  if (!wolf.coatMaterial || (wolf.skinShown ?? 'wild') === skin) return;
  wolf.skinShown = skin;
  const picture = texture(manager, WOLF_SKINS[skin]);
  whenReady(manager, picture, () => {
    if (wolf.skinShown !== skin) return; // changed again meanwhile
    wolf.coatMaterial.map = picture;
    wolf.coatMaterial.color.setHex(0xffffff);
    wolf.coatMaterial.needsUpdate = true;
  });
}

const PX = 1 / 16;
// Each part's joint [y, z] in pixels and its turn about x.
const STANDING = { body: [10, -2, Math.PI / 2], upperBody: [10, 3, Math.PI / 2], tail: [12, -8], fore: [8, 4, 0], hind: [8, -7, 0] };
const SITTING = { body: [6, 0, Math.PI / 4], upperBody: [8, 3, Math.PI * 0.4], tail: [3, -6], fore: [7, 4, 5.811947], hind: [1.3, -2, Math.PI * 1.5] };

/** How far the tail is up from hanging: straight out when angry, and the lower the more a tame wolf is hurt. */
export function wolfTail(wolf) {
  if (wolf.isTamed) return (0.55 - (1 - Math.max(0, wolf.health) / wolf.maxHealth) * 0.4) * Math.PI;
  return wolf.isAngry ? 1.5393804 : Math.PI / 5;
}

export function poseWolf(wolf, dt = 0) {
  const parts = wolf.wolfParts;
  if (!parts) return;
  const pose = wolf.isSitting ? SITTING : STANDING;
  const set = (part, [y, z, turn], extra = 0) => { part.position.y = y * PX; part.position.z = z * PX; part.rotation.x = turn + extra; };
  set(parts.body, pose.body);
  set(parts.upperBody, pose.upperBody);
  const moving = !wolf.isSitting && Math.hypot(wolf.velocity?.x ?? 0, wolf.velocity?.z ?? 0) > 0.1;
  if (moving) wolf.walkCycle = (wolf.walkCycle || 0) + dt * 10;
  const swing = moving ? Math.sin(wolf.walkCycle) * 0.4 : 0;
  const [foreLeft, foreRight, hindLeft, hindRight] = wolf.legs;
  set(foreLeft, pose.fore, swing);
  set(foreRight, pose.fore, -swing);
  set(hindLeft, pose.hind, -swing);
  set(hindRight, pose.hind, swing);
  wolf.tailCycle = (wolf.tailCycle || 0) + dt * 4;
  set(parts.tail, [...pose.tail, wolfTail(wolf)]);
  parts.tail.rotation.y = wolf.isTamed ? Math.sin(wolf.tailCycle) * 0.25 : 0;
}
