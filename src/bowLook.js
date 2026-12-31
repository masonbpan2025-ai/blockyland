// How a bow looks, at rest and drawn (https://minecraft.wiki/w/Bow): Java's four pictures, the string further back and
// the arrow on it. The same for everyone who draws one: the player (heldItem.js in first person, playerHands.js in
// third), the other players of a shared world, skeletons (skeletonBow.js) and the illusioner.
import * as THREE from 'three';
import { resourcePackManager } from './resourcePackManager.js';
import { crossbowPicture } from './crossbowRules.js';

export const BOW_PICTURES = ['bow', 'bow_pulling_0', 'bow_pulling_1', 'bow_pulling_2'];
/** Seconds to a full draw. */
export const DRAW_SECONDS = 1;

/** Which picture shows `drawn` of the way (0 to 1) into a draw; null or below 0 is a bow at rest. Java's item model. */
export const bowPicture = (drawn) => (drawn === null || !(drawn >= 0) ? 0 : drawn < 0.65 ? 1 : drawn < 0.9 ? 2 : 3);

/** A bow drawn, held and let go, over and over, for the Inspector: how far it is drawn `t` seconds in (0: at rest). */
export const BOW_CYCLE = 2.4;
export function bowCycle(t) {
  const at = t % BOW_CYCLE;
  return at < 1.8 ? Math.min(1, at / DRAW_SECONDS) : 0;
}

/** Where a picture is, the resource pack's own when it has one. */
const pictureIcon = (name) => resourcePackManager.resolveItemTexture?.(name) || `/assets/items/${name}.png`;
export const bowIcon = (picture) => pictureIcon(BOW_PICTURES[picture]);

const loader = typeof document !== 'undefined' ? new THREE.TextureLoader() : null;
const drawn = new WeakMap(); // a resting bow's material -> its drawn ones

/** The material of a bow in a hand at `picture`: `rest`, or the same with another picture. */
export const bowMaterial = (rest, picture) => (picture ? pictureMaterial(rest, BOW_PICTURES[picture]) : rest);

/** The same for a crossbow, `drawn` of the way loaded or `loaded` with an item. */
export function crossbowMaterial(rest, drawn, loaded) {
  const name = crossbowPicture(drawn, loaded);
  return name === 'crossbow' ? rest : pictureMaterial(rest, name);
}

function pictureMaterial(rest, picture) {
  if (!drawn.has(rest)) drawn.set(rest, {});
  const made = drawn.get(rest);
  if (!made[picture]) {
    const map = loader ? loader.load(pictureIcon(picture)) : new THREE.Texture();
    map.name = picture;
    map.magFilter = map.minFilter = THREE.NearestFilter;
    map.colorSpace = THREE.SRGBColorSpace;
    made[picture] = rest.clone();
    made[picture].map = map;
    if (rest.emissiveMap) made[picture].emissiveMap = map;
  }
  return made[picture];
}

// ---- In first person ----
// Java's ItemInHandRenderer, right hand: the arm's place, then while drawing the bow comes up and across, turned, creeps
// back with the pull and trembles once it is nearly drawn; then the bow model's own first-person place. Java draws the
// hand with a field of view of 70 degrees and this game with 55, so x and y are scaled to come out the same on screen.
const D = Math.PI / 180;
const VIEW = Math.tan(27.5 * D) / Math.tan(35 * D);
/** Where the hand is, before the walk's bob. */
export const FIRST_PERSON_BOW = { x: 0.56 * VIEW, y: -0.52 * VIEW, z: -0.72 };
const move = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const turn = (axis, degrees) => new THREE.Matrix4()[`makeRotation${axis}`](degrees * D);

/** The bow's place in the hand, `amount` drawn (0: at rest) for `seconds`. */
export function firstPersonBow(amount = 0, seconds = amount) {
  const m = new THREE.Matrix4().makeScale(VIEW, VIEW, 1);
  if (amount > 0) {
    m.multiply(move(-0.2785682, 0.18344387, 0.15731531)).multiply(turn('X', -13.935)).multiply(turn('Y', 35.3)).multiply(turn('Z', -9.785));
    const pull = Math.min(1, (amount * amount + amount * 2) / 3);
    if (pull > 0.1) m.multiply(move(0, Math.sin((seconds * 20 - 0.1) * 1.3) * (pull - 0.1) * 0.004, 0));
    m.multiply(move(0, 0, pull * 0.04)).multiply(new THREE.Matrix4().makeScale(1, 1, 1 + pull * 0.2)).multiply(turn('Y', -45));
  }
  return m.multiply(move(1.13 / 16, 3.2 / 16, 1.13 / 16)).multiply(turn('Y', -90)).multiply(turn('Z', 25)).multiply(new THREE.Matrix4().makeScale(0.68, 0.68, 0.68));
}

/** A crossbow's place in the hand: `amount` loaded (0 to 1) for `seconds`, or `loaded` and held across to aim. */
export function firstPersonCrossbow(amount = 0, seconds = amount, loaded = false) {
  const m = new THREE.Matrix4().makeScale(VIEW, VIEW, 1);
  if (loaded) m.multiply(move(-0.641864, 0, 0)).multiply(turn('Y', 10));
  else if (amount > 0) {
    m.multiply(move(-0.4785682, -0.094387, 0.05731531)).multiply(turn('X', -11.935)).multiply(turn('Y', 65.3)).multiply(turn('Z', -9.785));
    if (amount > 0.1) m.multiply(move(0, Math.sin((seconds * 20 - 0.1) * 1.3) * (amount - 0.1) * 0.004, 0));
    m.multiply(move(0, 0, amount * 0.04)).multiply(new THREE.Matrix4().makeScale(1, 1, 1 + amount * 0.2)).multiply(turn('Y', -45));
  }
  return m.multiply(move(1.13 / 16, 3.2 / 16, 1.13 / 16)).multiply(turn('X', -90)).multiply(turn('Z', -55)).multiply(new THREE.Matrix4().makeScale(0.68, 0.68, 0.68));
}
