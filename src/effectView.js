// What a status effect does to what is SEEN, for the game and the Player Inspector alike: Blindness and Darkness close
// the view in, Night Vision lights it up, Nausea sways it (the player's eyes); Invisibility leaves a faint body and
// Glowing an outline (the body in third person). The numbers are Java's (FogRenderer, GameRenderer, LightTexture).
import * as THREE from 'three';

export const BLINDNESS_SIGHT = 5, DARKNESS_SIGHT = 15; // blocks
export const NIGHT_VISION_LIGHT = 2.6; // the light everywhere, for a scene lit by `lights`
/** How much of an invisible player is left to see for whoever plays it. */
export const INVISIBLE_OPACITY = 0.2;
const OUTLINE = 1.12;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, k) => a + (b - a) * k;

/**
 * How the effects change the sight, at `time` seconds:
 *   reach   how far the player sees, in blocks (null: as far as ever)
 *   closed  0 to 1: how far the view has closed in to that (an effect's last second opens it again)
 *   dark    0 to 1: light taken away (Darkness, in a slow pulse)
 *   bright  0 to 1: Night Vision, which flickers over its last 10 seconds
 *   sway    0 to 1: Nausea
 */
export function effectSight(effects, time = 0) {
  const left = (name) => effects?.get?.(name)?.duration ?? 0;
  const out = { reach: null, closed: 0, dark: 0, bright: 0, sway: 0 };
  if (left('darkness') > 0) {
    out.reach = DARKNESS_SIGHT;
    out.closed = clamp01(left('darkness'));
    out.dark = out.closed * (0.45 + 0.35 * Math.max(0, Math.cos(time * Math.PI / 2)));
  }
  if (left('blindness') > 0) { out.reach = BLINDNESS_SIGHT; out.closed = clamp01(left('blindness')); }
  const night = left('night_vision');
  if (night > 0) out.bright = night > 10 ? 1 : 0.7 + 0.3 * Math.sin(night * 4 * Math.PI);
  out.sway = clamp01(left('nausea') / 2);
  return out;
}

const BLACK = new THREE.Color(0), WHITE = new THREE.Color(0xffffff);

/**
 * Put a sight on a scene just before it is drawn.
 * @param {{scene: THREE.Scene, camera: THREE.Camera, lights?: THREE.Light[], sky?: THREE.Object3D}} view
 * @returns {() => void} put everything back, once it is drawn
 */
export function applySight({ scene, camera, lights = [], sky = null }, sight, time = 0) {
  const undo = [], { fog, background } = scene;
  if (sight.reach !== null && fog) {
    const { near, far } = fog, colour = fog.color.clone(), back = background?.isColor ? background.clone() : null, seen = sky?.visible;
    undo.push(() => { fog.near = near; fog.far = far; fog.color.copy(colour); if (back) background.copy(back); if (sky) sky.visible = seen; });
    const reach = Math.min(far, sight.reach);
    fog.far = mix(far, reach, sight.closed);
    fog.near = mix(near, Math.min(near, reach * 0.25), sight.closed);
    fog.color.lerp(BLACK, sight.closed);
    if (back) background.lerp(BLACK, sight.closed);
    if (sky && sight.closed > 0.5) sky.visible = false; // the sky itself knows no fog
  }
  if (sight.dark || sight.bright) for (const light of lights) {
    const { intensity } = light, colour = light.color.clone(), ground = light.groundColor?.clone();
    undo.push(() => { light.intensity = intensity; light.color.copy(colour); if (ground) light.groundColor.copy(ground); });
    light.intensity = intensity * (1 - sight.dark);
    // Night Vision lights every place the same, so it is the light from all round that goes up.
    if (sight.bright && light.isHemisphereLight) {
      light.intensity = Math.max(light.intensity, mix(light.intensity, NIGHT_VISION_LIGHT, sight.bright));
      light.color.lerp(WHITE, sight.bright);
      light.groundColor.lerp(WHITE, sight.bright);
    }
  }
  if (sight.sway && camera?.projectionMatrix) {
    const before = camera.projectionMatrix.clone(), inverse = camera.projectionMatrixInverse.clone();
    undo.push(() => { camera.projectionMatrix.copy(before); camera.projectionMatrixInverse.copy(inverse); });
    // Java's: the picture squeezed along an axis that turns.
    const squeeze = (5 / (sight.sway ** 2 + 5) - sight.sway * 0.04) ** 2, axis = new THREE.Vector3(0, Math.SQRT1_2, Math.SQRT1_2), angle = time * 20 * 7 * Math.PI / 180;
    camera.projectionMatrix.multiply(new THREE.Matrix4().makeRotationAxis(axis, angle))
      .multiply(new THREE.Matrix4().makeScale(1 / squeeze, 1, 1)).multiply(new THREE.Matrix4().makeRotationAxis(axis, -angle));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  return () => { while (undo.length) undo.pop()(); };
}

/** The player's body under its effects: faint with Invisibility (its armour and what it holds stay), outlined with Glowing. */
export function showBodyEffects(model, { invisible = false, glowing = false } = {}) {
  const data = model?.userData;
  if (!data) return;
  if (Boolean(data.faint) !== Boolean(invisible)) {
    data.faint = Boolean(invisible);
    for (const material of [model.baseMaterial, model.headMaterial, model.overlayMaterial]) {
      if (!material) continue;
      data.solid ??= new Map();
      if (!data.solid.has(material)) data.solid.set(material, { transparent: material.transparent, opacity: material.opacity, depthWrite: material.depthWrite, alphaTest: material.alphaTest });
      Object.assign(material, data.solid.get(material), invisible ? { transparent: true, opacity: INVISIBLE_OPACITY, depthWrite: false, alphaTest: Math.min(material.alphaTest, INVISIBLE_OPACITY / 2) } : {});
      material.needsUpdate = true;
    }
  }
  if (glowing) outline(model); else if (data.outline) clearOutline(model);
}

/** Java's white outline, seen through walls: every part drawn a little larger and plain white, then the body over it. */
function outline(model) {
  const { userData: data } = model;
  data.outline ??= new Map();
  data.outlineMaterial ??= new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, fog: false });
  const parts = [];
  model.traverse((o) => { if (o.isMesh && !o.userData.isOutline && o.name !== 'flames' && o.parent?.name !== 'flames') parts.push(o); });
  for (const part of parts) {
    // Of the body only: a faint one or not, but nothing hidden (armour not worn).
    if (!data.outline.has(part)) {
      const line = new THREE.Mesh(part.geometry, data.outlineMaterial);
      line.userData.isOutline = true;
      line.scale.setScalar(OUTLINE);
      line.renderOrder = 1;
      part.geometry.computeBoundingBox?.();
      // Larger about its own middle, not about the joint it hangs from.
      part.geometry.boundingBox?.getCenter(line.position).multiplyScalar(1 - OUTLINE);
      data.outline.set(part, { line, order: part.renderOrder });
      part.add(line);
    }
    part.renderOrder = 2;
  }
  // Items come and go from the hands.
  for (const [part, { line }] of data.outline) if (!parts.includes(part)) { line.removeFromParent(); data.outline.delete(part); }
}
function clearOutline(model) {
  for (const [part, { line, order }] of model.userData.outline) { line.removeFromParent(); part.renderOrder = order; }
  model.userData.outline = null;
}
