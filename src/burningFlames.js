// Flames on whatever is burning -- a mob in sunlight or lava, a player set alight -- as Java draws fire on a burning
// entity: flickering sheets of fire around its body. Nothing drew them before, so a zombie burning at dawn or a player
// hit by Fire Aspect looked no different until it died or the fire went out.
import * as THREE from 'three';

/** The game's own fire picture (the fire block's), shared by every burning body and the first-person overlay. */
export const FIRE_TEXTURE_URL = '/assets/blocks/fire.png';

let fireMaterial = null;
/** One material for all flames: the fire texture, crisp pixels, cut out where it is clear. Plain orange without a page. */
function flameMaterial() {
  if (fireMaterial) return fireMaterial;
  const canLoad = typeof document !== 'undefined' && typeof Image !== 'undefined';
  const map = canLoad ? new THREE.TextureLoader().load(FIRE_TEXTURE_URL) : null;
  if (map) {
    map.magFilter = THREE.NearestFilter;
    map.minFilter = THREE.NearestFilter;
    map.generateMipmaps = false;
    if ('colorSpace' in map) map.colorSpace = THREE.SRGBColorSpace;
  }
  fireMaterial = map
    ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, depthWrite: false })
    : new THREE.MeshBasicMaterial({ color: 0xff8a1c, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  return fireMaterial;
}

/**
 * Flames round a body \`width\` wide and \`height\` tall, standing on its feet, as Java draws a burning entity: square
 * sheets of the fire texture stacked up the body (a player is two high), on three crossed planes, each flickering.
 */
export function createFlames(width = 0.6, height = 1.8) {
  const group = new THREE.Group();
  group.name = 'flames';
  const material = flameMaterial();
  const side = Math.max(0.3, width * 1.4);
  const layers = Math.max(1, Math.round(height / side));
  const layerHeight = height / layers;
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < layers; k++) {
      // Higher sheets a little narrower, so the fire tapers to tongues at the head, as in Java; each a little taller
      // than its share, so the tongues of one overlap the next and the top licks above the head.
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(side * (1 - k * 0.12), layerHeight * 1.08), material);
      sheet.position.y = layerHeight * (k + 0.5);
      sheet.rotation.y = (i * Math.PI) / 3;
      sheet.userData.phase = i * 1.7 + k * 0.9;
      // A hit's red flash is the body's, not the fire's.
      sheet.userData.noHurtTint = true;
      sheet.castShadow = false;
      sheet.renderOrder = 2;
      group.add(sheet);
    }
  }
  group.userData.time = 0;
  group.visible = false;
  return group;
}

/**
 * Keep \`holder\`'s flames as its burning says: made the first time it burns (\`size()\` gives its width and height),
 * shown while it burns, flickering. @returns {THREE.Group|null} the flames, or null when it has never burned
 */
export function updateFlames(holder, burning, dt, size = () => ({ width: 0.6, height: 1.8 })) {
  if (!holder) return null;
  let flames = holder.userData.flames ?? null;
  if (!flames) {
    if (!burning) return null;
    const { width = 0.6, height = 1.8 } = size() ?? {};
    flames = createFlames(width, height);
    holder.add(flames);
    holder.userData.flames = flames;
  }
  flames.visible = Boolean(burning);
  if (flames.visible) {
    const t = (flames.userData.time += dt);
    flames.scale.set(1 + Math.sin(t * 23) * 0.06, 1 + Math.sin(t * 17) * 0.1, 1);
    flames.rotation.y = t * 1.5;
    // Each sheet mirrors and stretches on its own beat: one still picture of fire reads as moving flames.
    for (const sheet of flames.children) {
      const beat = Math.floor(t * 9 + sheet.userData.phase * 3);
      sheet.scale.x = beat % 2 ? -1 : 1;
      sheet.scale.y = 1 + Math.sin(t * 19 + sheet.userData.phase) * 0.08;
    }
  }
  return flames;
}

/** Whether a mob, or a player, is on fire now: in sunlight, in lava or fire, or set alight (heat.js). */
export const isBurning = (actor) => Boolean(actor && (actor.isBurning || actor.isOnFire || actor.fireTicks > 0));
