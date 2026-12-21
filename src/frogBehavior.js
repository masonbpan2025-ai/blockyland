import * as THREE from 'three';
import { adoptWhenReady } from './mobVisuals/modelBuilder.js';
import { buildVanillaModel, cube } from './mobVisuals/vanillaModel.js';

/**
 * Frog rules and model.
 *
 * Reference: https://minecraft.wiki/w/Frog
 *
 * The frog is a passive mob defined by four things: it makes long jumps and takes reduced fall
 * damage, it swims fast and cannot drown, it has three biome-determined variants, and it eats small
 * slimes and magma cubes with its tongue, producing a froglight of a colour set by its variant.
 */

/** Wiki: 10 HP. */
export const FROG_HEALTH = 10;

/** Wiki: 0.5 wide x 0.5 tall. */
export const FROG_DIMENSIONS = { width: 0.5, height: 0.5 };

/**
 * Wiki: "They can jump up to 8 blocks high and take 5 less damage from falling than most other
 * mobs."
 */
export const FROG_JUMP = { maxHeight: 8, fallDamageReduction: 5 };

/** Wiki: in water frogs "swim and move much faster". */
export const FROG_SPEED = { land: 1.0, water: 2.4 };

/** Wiki: frogs follow a slimeball-holding player within 6 blocks. */
export const FROG_FOLLOW_RANGE = 6;

/** Wiki: the tongue pulls a mob in. Reach is generous, which is what makes the flick readable. */
export const FROG_TONGUE = { range: 6, seconds: 0.35, cooldown: 1.2 };

/**
 * Wiki: "frogs only attack slimes and magma cubes, but they never attack any cube mobs with a size
 * other than 1".
 */
export const FROG_PREY = ['slime', 'magma_cube'];
export const FROG_PREY_MAX_SIZE = 1;

/**
 * Wiki: a small slime killed by any frog always drops exactly one slimeball; a magma cube drops a
 * froglight whose colour depends on the frog's variant.
 */
export const FROG_FROGLIGHT_BY_VARIANT = {
  temperate: 'ochre_froglight',
  warm: 'pearlescent_froglight',
  cold: 'verdant_froglight'
};

/** Wiki: frogs drop 1-3 XP with credit; they drop no items. */
export const FROG_XP = 3;

/** Wiki: feeding a slimeball breeds them, and the pregnant frog lays frogspawn. */
export const FROG_BREEDING_FOOD = 'slime_ball';

/** Wiki: the three variants and the biomes that produce them. */
export const FROG_VARIANTS = ['temperate', 'warm', 'cold'];

export const FROG_COLD_BIOMES = [
  'frozen_ocean', 'deep_frozen_ocean', 'frozen_river', 'frozen_peaks', 'grove', 'ice_spikes',
  'jagged_peaks', 'snowy_beach', 'snowy_plains', 'snowy_slopes', 'snowy_taiga', 'the_end',
  'deep_dark', 'end_barrens', 'end_highlands', 'end_midlands', 'small_end_islands'
];

export const FROG_WARM_BIOMES = [
  'badlands', 'bamboo_jungle', 'basalt_deltas', 'crimson_forest', 'desert', 'eroded_badlands',
  'jungle', 'nether_wastes', 'savanna_plateau', 'savanna', 'soul_sand_valley', 'sparse_jungle',
  'warm_ocean', 'warped_forest', 'windswept_savanna', 'wooded_badlands'
];

/** Body colours per variant. */
export const FROG_COLORS = {
  temperate: { base: 0x7c6a3f, belly: 0xd9cfa3, eye: 0x1c1917 },
  warm: { base: 0xd97706, belly: 0xfde68a, eye: 0x1c1917 },
  cold: { base: 0x4d7c5f, belly: 0xb9d9b0, eye: 0x1c1917 }
};

/** True when the mob is a frog. */
export function isFrog(mob) {
  return mob?.type === 'frog';
}

/**
 * The variant for a biome.
 *
 * Wiki: swamp gives temperate, mangrove swamp gives warm, and the cold biomes give cold. Everything
 * else falls to temperate, which is what the wiki's long "other" table resolves to for the biomes
 * this project has.
 */
export function frogVariantForBiome(biome) {
  const name = String(biome ?? '').toLowerCase();
  if (name === 'mangrove_swamp') return 'warm';
  // Wiki: a swamp itself is temperate, even though the swamp biome is not "cold".
  if (name === 'swamp') return 'temperate';
  if (FROG_COLD_BIOMES.includes(name)) return 'cold';
  if (FROG_WARM_BIOMES.includes(name)) return 'warm';
  return 'temperate';
}

/** The froglight a variant produces when it eats a magma cube. */
export function froglightForVariant(variant) {
  return FROG_FROGLIGHT_BY_VARIANT[variant] ?? FROG_FROGLIGHT_BY_VARIANT.temperate;
}

/**
 * Whether a frog may eat this mob.
 *
 * Wiki: only slimes and magma cubes, and only size 1 ones — "they never attack any cube mobs with a
 * size other than 1". A size 1 cube is the smallest.
 */
export function frogCanEat(frog, candidate) {
  if (!isFrog(frog) || !candidate) return false;
  if (candidate === frog) return false;
  if (candidate.health !== undefined && candidate.health <= 0) return false;
  if (!FROG_PREY.includes(candidate.type)) return false;
  // `slimeSize` 1 is the smallest cube, which is the only size a frog eats.
  return candidate.slimeSize === FROG_PREY_MAX_SIZE;
}

/**
 * What a frog leaves behind when it eats a mob.
 *
 * Wiki: a small slime always drops exactly one slimeball, and a magma cube drops the froglight for
 * the frog's variant. A mob eaten by a frog "instantly despawns without a death animation", so this
 * is the whole drop.
 */
export function frogEatingDrops(frog, prey) {
  if (!isFrog(frog) || !prey) return [];
  if (prey.type === 'slime') return [['slime_ball', false, 1, 1]];
  if (prey.type === 'magma_cube') return [[froglightForVariant(frog.variant), true, 1, 1]];
  return [];
}

/** Wiki: frogs drop no items on death. */
export function frogDrops() {
  return [];
}

/** Wiki: 1-3 XP with credit. */
export function frogXp(mob) {
  if (!isFrog(mob)) return 0;
  return 1 + Math.floor(Math.random() * 3);
}

/**
 * Start a tongue flick at a target.
 *
 * Wiki: "Frogs attack by using their tongue to pull certain mobs into their mouth and eat them."
 * The prey is dragged to the frog's mouth, which is why the flick is a two-stage action rather than
 * a projectile.
 */
export function startFrogTongue(mob, target) {
  if (!isFrog(mob) || !target) return false;
  if (mob.tongueTimer > 0) return false;
  mob.tongueTarget = target;
  mob.tongueTimer = FROG_TONGUE.seconds;
  return true;
}

/**
 * Advance a tongue flick.
 *
 * Pulls the target toward the frog's mouth and, when it arrives, eats it. Returns 'flicking',
 * 'eaten' or null.
 */
export function updateFrogTongue(manager, mob, dt) {
  if (!isFrog(mob) || !mob.tongueTimer) return null;
  const target = mob.tongueTarget;
  mob.tongueTimer -= dt;

  // The target must still be a live mob in the world. A reference alone is not enough: a mob that
  // has despawned, been eaten by something else or been teleported away keeps its object alive, and
  // dragging it in from outside the world would move something nothing else can see.
  const stillAlive = target
    && target.mesh
    && target.health > 0
    && (manager?.mobs ? manager.mobs.includes(target) : true);
  if (!stillAlive) {
    mob.tongueTimer = 0;
    mob.tongueTarget = null;
    return null;
  }

  const mouth = mob.mesh.position.clone();
  mouth.y += 0.35;
  const targetPos = target.mesh.position;
  const dir = mouth.clone().sub(targetPos);
  const dist = dir.length();
  if (dist > 1e-6) {
    dir.normalize();
    // Drag it in quickly, which is the "pull into their mouth" part.
    targetPos.addScaledVector(dir, Math.min(dist, 7 * dt));
  }

  if (mob.tongueTimer > 0) return 'flicking';

  // It arrives: the mob is eaten and despawns without a death animation.
  return eatFrogPrey(manager, mob, target);
}

/**
 * Eat a mob.
 *
 * Wiki: "If the mob dies from this attack, it instantly despawns without a death animation", and the
 * loot is the frog-specific table. So this removes the prey outright rather than running the normal
 * death path.
 *
 * Returns 'eaten', or null when the prey was not edible.
 */
export function eatFrogPrey(manager, mob, target) {
  if (!frogCanEat(mob, target)) {
    mob.tongueTimer = 0;
    mob.tongueTarget = null;
    return null;
  }
  for (const [id, isBlock, min, max] of frogEatingDrops(mob, target)) {
    const count = min + Math.floor(Math.random() * (max - min + 1));
    if (count > 0) {
      const pos = target.mesh.position.clone();
      manager.entities?.spawnDroppedItem?.(pos, id, isBlock, count);
    }
  }
  // Despawn the prey directly: no death animation, no ordinary loot.
  target.mesh.removeFromParent?.();
  const index = manager.mobs.indexOf(target);
  if (index >= 0) manager.mobs.splice(index, 1);
  target.eatenByFrog = true;

  mob.tongueTimer = 0;
  mob.tongueTarget = null;
  mob.tongueCooldown = FROG_TONGUE.cooldown;
  mob.eatTimer = 0.4;
  return 'eaten';
}

/** Each variant's own 48 x 48 sheet (vanilla's entity/frog/<variant>_frog.png; the Minecraft Wiki's "<Variant> Frog (texture).png"). */
export const FROG_SKIN_PATHS = {
  temperate: '/assets/entity/frog/temperate_frog.png',
  warm: '/assets/entity/frog/warm_frog.png',
  cold: '/assets/entity/frog/cold_frog.png'
};

/** The sheet of a variant (an unknown one is the temperate frog's). */
export function frogSkinPath(variant) {
  return FROG_SKIN_PATHS[variant] ?? FROG_SKIN_PATHS.temperate;
}

/**
 * The frog's model, as vanilla lists it: FrogModel.createBodyLayer, read from the 1.20.4 client jar (Fabric
 * intermediary class_7198) and the 26.1 client jar (net/minecraft/client/model/animal/frog/FrogModel): the same
 * numbers in both. One definition for the game (createFrogModel, src/mobs.js spawnFrog) and the films
 * (src/cinema/cineRide.js BEASTS.frog). The head is the upper jaw and the body the lower one, each with a flat layer
 * inside the mouth; the tongue, the hands and the feet are flat (a size of 0); the croaking body is the vocal sac.
 * Built by src/mobVisuals/vanillaModel.js (y down, the head toward -z, the root 24 texels up): it stands 0.5 blocks to
 * the top of its eyes, the wiki's height.
 */
export const FROG_MODEL = {
  texture: [48, 48],
  parts: [
    { name: 'root', parent: null, pivot: [0, 24, 0] },
    { name: 'body', parent: 'root', pivot: [0, -2, 4], cubes: [cube(3, 1, [-3.5, -2, -8], [7, 3, 9]), cube(23, 22, [-3.5, -1, -8], [7, 0, 9])] },
    { name: 'head', parent: 'body', pivot: [0, -2, -1], cubes: [cube(23, 13, [-3.5, -1, -7], [7, 0, 9]), cube(0, 13, [-3.5, -2, -7], [7, 3, 9])] },
    { name: 'eyes', parent: 'head', pivot: [-0.5, 0, 2] },
    { name: 'right_eye', parent: 'eyes', pivot: [-1.5, -3, -6.5], cubes: [cube(0, 0, [-1.5, -1, -1.5], [3, 2, 3])] },
    { name: 'left_eye', parent: 'eyes', pivot: [2.5, -3, -6.5], cubes: [cube(0, 5, [-1.5, -1, -1.5], [3, 2, 3])] },
    { name: 'croaking_body', parent: 'body', pivot: [0, -1, -5], cubes: [cube(26, 5, [-3.5, -0.1, -2.9], [7, 2, 3], { grow: -0.1 })] },
    { name: 'tongue', parent: 'body', pivot: [0, -1.01, 1], cubes: [cube(17, 13, [-2, 0, -7.1], [4, 0, 7])] },
    { name: 'left_arm', parent: 'body', pivot: [4, -1, -6.5], cubes: [cube(0, 32, [-1, 0, -1], [2, 3, 3])] },
    { name: 'left_hand', parent: 'left_arm', pivot: [0, 3, -1], cubes: [cube(18, 40, [-4, 0.01, -4], [8, 0, 8])] },
    { name: 'right_arm', parent: 'body', pivot: [-4, -1, -6.5], cubes: [cube(0, 38, [-1, 0, -1], [2, 3, 3])] },
    { name: 'right_hand', parent: 'right_arm', pivot: [0, 3, 0], cubes: [cube(2, 40, [-4, 0.01, -5], [8, 0, 8])] },
    { name: 'left_leg', parent: 'root', pivot: [3.5, -3, 4], cubes: [cube(14, 25, [-1, 0, -2], [3, 3, 4])] },
    { name: 'left_foot', parent: 'left_leg', pivot: [2, 3, 0], cubes: [cube(2, 32, [-4, 0.01, -4], [8, 0, 8])] },
    { name: 'right_leg', parent: 'root', pivot: [-3.5, -3, 4], cubes: [cube(0, 25, [-2, 0, -2], [3, 3, 4])] },
    { name: 'right_foot', parent: 'right_leg', pivot: [-2, 3, 0], cubes: [cube(18, 32, [-4, 0.01, -4], [8, 0, 8])] }
  ]
};

/**
 * The frog as vanilla draws it (FROG_MODEL), on `bodyMat`: with `options.loadTexture`, the variant's own sheet is laid
 * on it (`options.variant`, or `options.texture` for a path); without one the same model stays in the material's flat
 * colour. The vocal sac shows only while it croaks (poseFrog) and the tongue only while it snaps. Returns the parts the
 * game moves: body, head, jaw, eyes, croak (the vocal sac), tongue, and the legs ({ mesh, foot, side, front }: two hind
 * legs, then the two arms; foot: the flat foot or hand). A frog has no neck (vanilla's FrogModel looks nowhere): its
 * `head`, what a look turns, is its front half, vanilla's body part (both jaws, the eyes, the arms), hinged at its hips;
 * `jaw` is vanilla's head part, the upper jaw with the eyes.
 */
export function createFrogModel(bodyMat, bellyMat, eyeMat, options = {}) {
  const material = bodyMat ?? new THREE.MeshLambertMaterial({ color: 0xffffff });
  material.alphaTest = 0.5;
  if (options.loadTexture) {
    const sheet = options.loadTexture(options.texture ?? frogSkinPath(options.variant));
    if (sheet) adoptWhenReady(material, sheet, material.color?.getHex?.() ?? 0xffffff, { onTextureReady: options.onTextureReady });
  }
  const { group, parts } = buildVanillaModel(FROG_MODEL, { material, name: 'frog' });
  parts.croaking_body.visible = false;
  parts.tongue.visible = false;
  return {
    group,
    body: parts.body,
    head: parts.body,
    jaw: parts.head,
    eyes: [parts.right_eye, parts.left_eye],
    croak: parts.croaking_body,
    tongue: parts.tongue,
    legs: [
      { mesh: parts.left_leg, foot: parts.left_foot, side: 1, front: false },
      { mesh: parts.right_leg, foot: parts.right_foot, side: -1, front: false },
      { mesh: parts.left_arm, foot: parts.left_hand, side: 1, front: true },
      { mesh: parts.right_arm, foot: parts.right_hand, side: -1, front: true }
    ],
    parts
  };
}

/** Lay a variant's sheet on the frog (a variant set after it was built), or its flat colours when there is no loader. */
export function applyFrogVariant(frog, loadTexture = null) {
  if (!isFrog(frog)) return;
  if (loadTexture && frog.bodyMat) {
    const sheet = loadTexture(frogSkinPath(frog.variant));
    if (sheet) { frog.bodyMat.map = null; adoptWhenReady(frog.bodyMat, sheet); }
    return;
  }
  const colors = FROG_COLORS[frog.variant] ?? FROG_COLORS.temperate;
  if (frog.bodyMat?.map) { frog.bodyMat.map = null; frog.bodyMat.needsUpdate = true; }
  frog.bodyMat?.color?.setHex(colors.base);
  frog.bellyMat?.color?.setHex(colors.belly);
}

/**
 * The idle crouch, the jump stretch, and the croak.
 *
 * Wiki: a frog "may croak and inflate their vocal sac", and its long jump starts from a crouch.
 */
export function poseFrog(frog, phase) {
  if (!frog) return;
  const crouching = frog.isFrogJumping && !frog.onGround === false;
  const airborne = !!frog.isFrogJumping && frog.onGround === false;
  // Hind legs fold tight to launch and extend in the air.
  frog.legs?.forEach((leg) => {
    if (leg.front) {
      leg.mesh.rotation.x = airborne ? -0.4 : 0;
      return;
    }
    leg.mesh.rotation.x = airborne ? 0.6 : crouching ? 0.5 : Math.sin(phase) * 0.12;
    // on the ground a flat foot stays flat on it (turned back by the leg's turn); in the air it trails
    if (leg.foot) leg.foot.rotation.x = airborne ? 0 : -leg.mesh.rotation.x;
  });
  // The vocal sac (vanilla's croaking body) shows and inflates while croaking; a model without one swells its body.
  const croaking = frog.croakTimer > 0;
  const swell = croaking ? 1 + Math.sin(phase * 18) * 0.06 + 0.08 : 1;
  if (frog.croak) {
    frog.croak.visible = croaking;
    frog.croak.scale.set(swell, swell, swell);
  } else if (frog.body) {
    frog.body.scale.set(swell, swell, swell);
  }
  if (frog.tongue) frog.tongue.visible = (frog.tongueTimer || 0) > 0;
  standOnFeet(frog);
}

/**
 * Nothing of the frog under its own feet, in the block it stands on (film/README.md guideline 2: nothing passes through anything solid;
 * the lead's review of 2026-12-03, when the film's giant frog hopped with its feet 23 cm in the ground): a leg box
 * turned about its hip reaches lower than it hangs (the idle swing 14 mm, the crouch 37 mm) and a foot trailing in the
 * air reaches 108 mm under the frog, so the model rides on whatever of it is lowest. Its root rises; the parts keep their
 * pivots and turns.
 */
const _drawn = new THREE.Box3(), _feet = new THREE.Vector3();
function standOnFeet(frog) {
  const root = frog.legs?.[0]?.mesh?.parent, group = frog.mesh;
  if (!root || !group?.isObject3D || root === group) return;
  root.position.y = 0;
  if (Math.abs(group.rotation.x) > 1e-3 || Math.abs(group.rotation.z) > 1e-3) return; // (tipped over, as in a death: no floor to stand on)
  group.updateMatrixWorld(true);
  let low = Infinity;
  root.traverseVisible(o => { if (o.isMesh) { _drawn.setFromObject(o); low = Math.min(low, _drawn.min.y); } });
  const sink = group.getWorldPosition(_feet).y - low;
  if (sink > 1e-9) { root.position.y = sink / (group.scale.y || 1); root.updateMatrixWorld(true); }
}

/**
 * Start a long jump.
 *
 * Wiki: "They can jump up to 8 blocks high". Returns true when the jump started.
 */
export function startFrogJump(mob, { height = 2.5, forward = 2.0 } = {}) {
  if (!isFrog(mob)) return false;
  if (mob.onGround === false) return false;
  const clamped = Math.min(Math.max(1, height), FROG_JUMP.maxHeight);
  const gravity = 22;
  mob.velocity.y = Math.sqrt(2 * gravity * clamped);
  mob.velocity.x = Math.sin(mob.yaw) * forward;
  mob.velocity.z = Math.cos(mob.yaw) * forward;
  mob.onGround = false;
  mob.isFrogJumping = true;
  mob.frogJumpHeight = clamped;
  return true;
}