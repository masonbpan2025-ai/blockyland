import { trackFall } from './mobEnvironment.js';
import { stalagmiteDamage } from './stalagmite.js';
import { isPackEquine } from './packEquineModel.js';
import { isEquine } from './horseBehavior.js';
import * as THREE from 'three';
import { applyHeat } from './heat.js';
import { BLOCKS } from './blocks.js';
import { isLethalStep, hazardKind, isFireImmune } from './hazards.js';

/**
 * A knockback as a Vector3.
 *
 * Writers have stored a plain `{x, z}` as well as a Vector3, and the motion code calls `lengthSq` and
 * `multiplyScalar` on it. A polar bear struck by a goat's ram threw "knockback.lengthSq is not a function" every
 * frame and stopped updating. Anything with the Vector3 methods is kept as it is; anything else is converted once.
 *
 * @param {object|null|undefined} raw
 * @returns {THREE.Vector3}
 */
export function knockbackVector(raw) {
  if (raw && typeof raw.lengthSq === 'function') return raw;
  return new THREE.Vector3(Number(raw?.x) || 0, 0, Number(raw?.z) || 0);
}


/**
 * Land mobs that swim up to the surface (Java's FloatGoal), so they keep their heads above water instead of sinking
 * and drowning. Zombies, skeletons and iron golems have no such goal and still sink.
 */
export const FLOATS_IN_WATER = new Set(['cat', 'ocelot', 'wolf', 'fox', 'pig', 'cow', 'mooshroom', 'sheep', 'chicken',
  'rabbit', 'goat', 'panda', 'polar_bear', 'llama', 'trader_llama', 'villager', 'wandering_trader']);

export function wanderMob(manager, mob, dt, speed, random = null) {
  // The manager's own generator is preferred over Math.random when the caller does not name one. Nearly every
  // call site passes only the speed, so the injectable argument was decorative: a fixture that pins
  // `random: () => 0.5` still got a different wander goal each run, which is why 'every advertised mob
  // actually moves' could fail on a mob that had simply picked an unreachable goal.
  const rng = random ?? manager?.random ?? Math.random;
  mob.wanderTimer = (mob.wanderTimer || 0) - dt;
  if (mob.wanderTimer <= 0 || (mob.wanderGoal && mob.mesh.position.distanceTo(mob.wanderGoal) < 0.65)) {
    mob.wanderGoal = null;
    mob.wanderTimer = 1 + rng() * 2;
    if (rng() > 0.2) {
      for (let attempt = 0; attempt < 12; attempt++) {
        const angle = rng() * Math.PI * 2;
        const distance = attempt < 6 ? 3 + rng() * 5 : 1 + rng() * 2;
        const goal = mob.mesh.position.clone().add(new THREE.Vector3(Math.sin(angle) * distance, 0, Math.cos(angle) * distance));
        const baseY = Math.floor(goal.y);
        const yDown = mob.type === 'iron_golem' ? 4 : 2;
        const yUp = mob.type === 'iron_golem' ? 2 : 1;
        for (let y = baseY + yUp; y >= baseY - yDown; y--) {
          goal.y = y;
          if (manager.isBlockSolid(goal.x, y - 0.05, goal.z) && !manager.checkMobCollision(mob, goal)
            && manager.world.getVoxel(Math.floor(goal.x), y, Math.floor(goal.z)) !== BLOCKS.WATER) {
            mob.wanderGoal = goal.clone();
            mob.wanderTimer = distance / speed + 2;
            break;
          }
        }
        if (mob.wanderGoal) break;
      }
    }
  }
  if (mob.wanderGoal) {
    const direction = mob.wanderGoal.clone().sub(mob.mesh.position); direction.y = 0; direction.normalize();
    mob.yaw = Math.atan2(direction.x, direction.z);
    mob.velocity.x = direction.x * speed; mob.velocity.z = direction.z * speed;
  } else {
    mob.velocity.x = 0; mob.velocity.z = 0;
  }
}

/**
 * The hazard view moveGroundMob needs: voxel lookup, solidity, and the mob itself so its
 * immunities apply (a blaze may cross lava, a cow may not).
 */
function hazardCtx(manager, mob) {
  return {
    mob,
    getVoxel: (x, y, z) => manager.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)),
    isSolid: (x, y, z) => manager.isBlockSolid(Math.floor(x), Math.floor(y), Math.floor(z), mob?.type ?? null),
  };
}

/**
 * Should this step be refused?
 *
 * Knockback overrides everything: a mob being thrown must not be able to refuse, or the
 * player could never shove one into anything. A dying mob and a magma cube are likewise
 * exempt, matching the behaviour they already had.
 *
 * @returns {boolean} true when the move must not be taken
 */
function stepIsRefused(hazards, manager, mob, cell, grounded, knockback, waterId, escaping = false) {
  if (mob.type === "magma_cube" || mob.dying) return false;
  if (knockback.lengthSq() >= 0.1) return false;
  if (!grounded) return false;

  // A mob already standing in something harmful is trying to LEAVE. It still may not walk
  // into a hazard it is not already in (checked below), but it has to be allowed across ground
  // whose floor is bad, because that is what the pool it is stuck in is made of. Refusing those
  // steps left it oscillating in the lava until it died.
  if (escaping) {
    const inWaterWhileEscaping = hazards.getVoxel(cell.x, cell.y, cell.z) === waterId;
    if (inWaterWhileEscaping) return true;
    return false;
  }

  if(['zombified_piglin','zombie_pigman'].includes(mob.type)&&hazards.getVoxel(cell.x,Math.floor(mob.mesh.position.y-.05),cell.z)===BLOCKS.MAGMA_BLOCK&&hazards.getVoxel(Math.floor(mob.mesh.position.x),Math.floor(mob.mesh.position.y-.05),Math.floor(mob.mesh.position.z))!==BLOCKS.MAGMA_BLOCK)return true;
  // Anything that would hurt the mob where it would end up.
  if (isLethalStep(hazards, cell.x, cell.y, cell.z)) return true;
  // Water stays an obstacle for land mobs, as before.
  const inWater = hazards.getVoxel(cell.x, cell.y, cell.z) === waterId;
  if (inWater && !(isPackEquine(mob)&&mob.rider)) return true;
  // Deep drops were already avoided; keep that.
  // A step is supported if there is solid ground at floor level (cell.y - 1)
  // or a step down. Normal mobs refuse drops of 2+ blocks.
  // Iron golems are 2.7 blocks tall and immune to fall damage, so they tolerate drops up to 3 blocks.
  // Wiki (Villager): villagers avoid drops of more than 3 blocks, and take the rest.
  const maxDrop = mob.type === 'villager' ? 4 : mob.type === 'iron_golem' ? 3 : 2;
  let hasFloor = false;
  for (let dy = 1; dy <= maxDrop; dy++) {
    // Stepping off a ledge into water is walking into water: a cat by a sunken pool walked over the rim,
    // dropped in and drowned, because only the cell at the mob's own level was checked.
    if (hazards.getVoxel(cell.x, cell.y - dy, cell.z) === waterId && !(isPackEquine(mob)&&mob.rider)) return true;
    if (hazards.isSolid(cell.x, cell.y - dy, cell.z)) {
      hasFloor = true;
      break;
    }
  }
  return !hasFloor;
}

/**
 * Find a heading close to `yaw` that is not immediately harmful.
 *
 * Tries progressively wider angles on both sides. This is what makes a mob walk around a
 * lava edge rather than pressing into it.
 *
 * @returns {number|null} a safe yaw, or null when every direction is blocked
 */
/**
 * Nearest cell that is safe to stand on, searched outward from the mob.
 *
 * A single-ring probe cannot get out of a wide pool: every candidate is still over lava. This
 * widens the search until it finds real ground, so a mob in a lava lake can head for the shore.
 *
 * @returns {{x:number, y:number, z:number}|null} the target cell, or null if none is found
 */
export function findEscapeTarget(hazards, mob, maxRadius = 8) {
  const from = mob.mesh.position;
  const baseY = Math.floor(from.y);
  const bx = Math.floor(from.x), bz = Math.floor(from.z);
  for (let radius = 1; radius <= maxRadius; radius++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        // Only the ring, so nearer candidates win.
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
        const x = bx + dx, z = bz + dz;
        for (const y of [baseY, baseY + 1, baseY - 1]) {
          if (hazards.isSolid(x, y, z)) continue;
          if (isLethalStep(hazards, x, y, z)) continue;
          // The floor must be genuinely solid. "Not air" is too weak: a candidate can sit
          // just above more lava, so the mob would head for a cell that is still hazardous and
          // oscillate. isSolid is false for fluids, which is the distinction that matters.
          const solidGroundBelow = hazards.isSolid(x, y - 1, z);
          if (!solidGroundBelow) continue;
          return { x: x + 0.5, y, z: z + 0.5 };
        }
      }
    }
  }
  return null;
}

function deflectAroundHazard(hazards, mob, yaw, distance = 1.1) {
  const offsets = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, Math.PI / 2, -Math.PI / 2, 2.0, -2.0, Math.PI];
  const pos = mob.mesh.position;
  for (const off of offsets) {
    const angle = yaw + off;
    const x = Math.floor(pos.x + Math.sin(angle) * distance);
    const z = Math.floor(pos.z + Math.cos(angle) * distance);
    // Probe at the mob feet and one block up, and require a floor.
    const y = Math.floor(pos.y);
    if (hazards.isSolid(x, y, z)) continue;
    if (isLethalStep(hazards, x, y, z)) continue;
    if (!hazards.isSolid(x, y - 1, z) && hazards.getVoxel(x, y - 1, z) !== 0) continue;
    return angle;
  }
  return null;
}

/**
 * Walk a mob out of a hazard it is standing in.
 *
 * Runs before normal locomotion and takes priority. Steers at the nearest safe cell; if the mob
 * has not got clear within a short window it is placed on that cell, because remaining in lava
 * is strictly worse than being moved a few blocks, and a mob that dies in the lava helps nobody.
 *
 * @returns {boolean} true when the mob is being handled by the escape
 */
export function updateHazardEscape(manager, mob, dt) {
  if (!mob || mob.health <= 0 || mob.dying) return false;
  // A mob that can sit in lava happily has nothing to escape.
  if (isFireImmune(mob)) return false;

  const ctx = {
    mob,
    getVoxel: (x, y, z) => manager.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)),
    isSolid: (x, y, z) => manager.isBlockSolid(Math.floor(x), Math.floor(y), Math.floor(z), mob.type),
  };
  const pos = mob.mesh.position;
  const inDanger = isLethalStep(ctx, Math.floor(pos.x), Math.floor(pos.y), Math.floor(pos.z));
  if (!inDanger) { mob.escapeTarget = null; mob.escapeTime = 0; mob.escapeTicks = 0; return false; }

  if (!mob.escapeTarget) mob.escapeTarget = findEscapeTarget(ctx, mob, 12);
  if (!mob.escapeTarget) return false;

  const t = mob.escapeTarget;
  const dx = t.x - pos.x, dz = t.z - pos.z;
  const distance = Math.hypot(dx, dz);

  // Arrived: stop escaping and let normal locomotion resume.
  if (distance < 0.55) { mob.escapeTarget = null; mob.escapeTicks = 0; return false; }

  mob.escapeTicks = (mob.escapeTicks || 0) + 1;
  const yaw = Math.atan2(dx, dz);
  const speed = Math.max(2.6, Math.hypot(mob.velocity.x, mob.velocity.z));
  mob.velocity.x = Math.sin(yaw) * speed;
  mob.velocity.z = Math.cos(yaw) * speed;
  mob.yaw = yaw;
  mob.fleeingHazard = true;

  // Give steering a fair chance, then make certain. Three seconds at walking speed is several
  // blocks of honest movement; failing that, the direct placement is the safe outcome.
  if (mob.escapeTicks > Math.max(12, 3 / Math.max(dt, 0.0001))) {
    const from = pos.clone();
    pos.set(t.x, t.y, t.z);
    // Do not leave the mob inside terrain.
    if (manager.checkMobCollision(mob, pos)) pos.copy(from);
    mob.escapeTarget = null;
    mob.escapeTicks = 0;
    mob.velocity.set(0, 0, 0);
  }
  return true;
}

export function checkGroundSupport(manager, mob, pos) {
  const hw = (mob.width || manager.getMobDimensions?.(mob.type)?.width || 0.6) / 2;
  const checkY = Math.floor(pos.y - 0.05);

  const solidAt = (x, y, z) => {
    if (typeof manager?.isBlockSolid === 'function') return manager.isBlockSolid(Math.floor(x), Math.floor(y), Math.floor(z), mob?.type);
    const voxel = manager?.world?.getVoxel?.(Math.floor(x), Math.floor(y), Math.floor(z));
    return Boolean(voxel && voxel !== BLOCKS.AIR && voxel !== BLOCKS.WATER && voxel !== BLOCKS.LAVA && voxel !== BLOCKS.FIRE);
  };

  // 1. Center of mass support: if center is directly over solid ground, the mob is supported
  if (solidAt(pos.x, checkY, pos.z)) return true;

  // 2. Bridging support: if center is over a small gap/hole, but BOTH opposite sides have support
  const r = Math.min(0.35, hw * 0.6);
  if (r > 0.08) {
    if (solidAt(pos.x - r, checkY, pos.z) && solidAt(pos.x + r, checkY, pos.z)) return true;
    if (solidAt(pos.x, checkY, pos.z - r) && solidAt(pos.x, checkY, pos.z + r)) return true;
  }
  return false;
}

export function nudgeOffLedge(manager, mob, pos) {
  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]
  ];
  const hw = (mob.width || manager.getMobDimensions?.(mob.type)?.width || 0.6) / 2;
  const distances = [0.15, 0.35, 0.6, Math.max(0.7, hw + 0.15)];
  for (const dist of distances) {
    for (const [dx, dz] of dirs) {
      const probe = pos.clone();
      probe.x += dx * dist;
      probe.z += dz * dist;
      probe.y -= 0.08;
      if (!manager.checkMobCollision(mob, probe)) {
        pos.x += dx * dist;
        pos.z += dz * dist;
        return true;
      }
    }
  }
  return false;
}

export function findSafeMobSpawnPosition(world, mobs, type, x, y, z) {
  if (!world) return { x, y, z };
  const dims = mobs?.getMobDimensions ? mobs.getMobDimensions(type) : (type === 'iron_golem' ? { width: 1.4, height: 2.7 } : { width: 0.6, height: 1.8 });

  const isSolid = (bx, by, bz) => {
    if (mobs?.isBlockSolid) return mobs.isBlockSolid(bx, by, bz, type);
    if (world?.isBlockSolid) return world.isBlockSolid(bx, by, bz, type);
    const voxel = world.getVoxel?.(bx, by, bz);
    return Boolean(voxel && voxel !== BLOCKS.AIR && voxel !== BLOCKS.WATER && voxel !== BLOCKS.LAVA && voxel !== BLOCKS.FIRE);
  };

  const checkCol = (pos) => {
    if (mobs?.checkMobCollision) return mobs.checkMobCollision({ type, width: dims.width, height: dims.height }, pos);
    return false;
  };

  const hasSupport = (pos) => {
    return checkGroundSupport({ isBlockSolid: isSolid, getMobDimensions: () => dims }, { type, width: dims.width, height: dims.height }, pos);
  };

  const OFFSETS = [
    [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [2, 0], [-2, 0], [0, 2], [0, -2],
    [2, 1], [-2, 1], [2, -1], [-2, -1],
    [1, 2], [-1, 2], [1, -2], [-1, -2],
    [2, 2], [-2, 2], [2, -2], [-2, -2]
  ];

  const baseY = Math.floor(y);
  const searchMaxY = Math.min(60, baseY + 10);
  // The world's lowest layer (y = 0) is a floor too: a mob can stand on bedrock.
  const searchMinY = Math.max(0, baseY - 12);
  const targetFloor = baseY - 1;

  let bestCandidate = null;
  let bestCost = Infinity;

  for (const [dx, dz] of OFFSETS) {
    const candX = Math.floor(x) + dx + 0.5;
    const candZ = Math.floor(z) + dz + 0.5;

    for (let floorY = searchMinY; floorY <= searchMaxY; floorY++) {
      if (!isSolid(Math.floor(candX), floorY, Math.floor(candZ))) continue;

      const spawnY = floorY + 1 + 0.01;
      const candPos = { x: candX, y: spawnY, z: candZ };

      if (checkCol(candPos)) continue;
      if (!hasSupport(candPos)) continue;

      const voxelAtFeet = world.getVoxel?.(Math.floor(candX), floorY + 1, Math.floor(candZ));
      if (voxelAtFeet === BLOCKS.WATER || voxelAtFeet === BLOCKS.LAVA) continue;

      const cost = Math.abs(floorY - targetFloor) * 3 + Math.hypot(dx, dz);
      if (cost < bestCost) {
        bestCost = cost;
        bestCandidate = candPos;
        if (cost === 0) return candPos;
      }
    }
  }

  if (bestCandidate) return bestCandidate;

  // Fallback: If no offset was found via voxels, check surfaceHeightAt
  if (typeof world.surfaceHeightAt === 'function') {
    const surfY = world.surfaceHeightAt(Math.floor(x), Math.floor(z));
    if (Number.isFinite(surfY) && surfY > 0) {
      const candPos = { x, y: surfY + 1.01, z };
      if (!checkCol(candPos)) return candPos;
    }
  }

  return { x, y, z };
}

export function moveGroundMob(manager, mob, dt) {
  if(mob.health>0)applyHeat(manager.world,mob,mob.mesh.position,dt,n=>manager.damageMob(mob,n));
  const start = mob.mesh.position.clone(), pos = mob.mesh.position;
  const collision = p => manager.checkMobCollision(mob, p);
  if (collision(pos)) {
    let resolved = false;
    // 1. Try horizontal nudges first so a mob near a wall/pillar frees itself on the same ground
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]];
    for (const dist of [0.15, 0.3, 0.5, 0.8, 1.2, 1.6]) {
      for (const [dx, dz] of dirs) {
        const candidate = pos.clone();
        candidate.x += dx * dist;
        candidate.z += dz * dist;
        if (!collision(candidate) && checkGroundSupport(manager, mob, candidate)) {
          pos.copy(candidate);
          resolved = true;
          break;
        }
      }
      if (resolved) break;
    }
    // 2. If horizontal nudges didn't free it (e.g. buried inside a hill/stone/dirt), scan upward to surface
    if (!resolved) {
      for (let lift = 0.25; lift <= 16; lift += 0.25) {
        const candidate = pos.clone(); candidate.y += lift;
        if (!collision(candidate)) {
          if (checkGroundSupport(manager, mob, candidate) || lift >= 1.0) {
            pos.copy(candidate);
            resolved = true;
            break;
          }
        }
      }
    }
    // 3. Fallback: if still colliding, try horizontal nudges with upward lifts
    if (!resolved) {
      for (let lift = 0.5; lift <= 8; lift += 0.5) {
        for (const [dx, dz] of dirs) {
          const candidate = pos.clone();
          candidate.x += dx * 1.0;
          candidate.z += dz * 1.0;
          candidate.y += lift;
          if (!collision(candidate)) {
            pos.copy(candidate);
            resolved = true;
            break;
          }
        }
        if (resolved) break;
      }
    }
  }
  const hazards = hazardCtx(manager, mob);
  // An escape target only lives briefly, so a mob cannot be permanently excused from the
  // floor rule if it fails to reach safety.
  mob.escapeTime = Math.max(0, (mob.escapeTime || 0) - dt);
  if (mob.escapeTarget && mob.escapeTime <= 0) mob.escapeTarget = null;
  // Escaping excuses the floor rule only while the window is live.
  if (mob.knockback) mob.knockbackConsumed = true;
  if (mob.knockback) mob.knockback = knockbackVector(mob.knockback);
  const knockback = mob.knockback || new THREE.Vector3();

  // Standing in something harmful: get out before anything else, whichever way is safe.
  {
    const hereX = Math.floor(pos.x), hereY = Math.floor(pos.y), hereZ = Math.floor(pos.z);
    if (isLethalStep(hazards, hereX, hereY, hereZ)) {
      // Re-pick only when there is no target, or the one we had has been reached. Re-picking
      // every frame made the nearest safe cell jump as the mob moved, so it thrashed between
      // headings instead of committing to one and leaving.
      const reachedEscapeTarget = mob.escapeTarget
        && Math.hypot(mob.escapeTarget.x - pos.x, mob.escapeTarget.z - pos.z) < 0.6;
      if (!mob.escapeTarget || reachedEscapeTarget) {
        mob.escapeTarget = findEscapeTarget(hazards, mob, 10);
        // Long enough to cross a wide pool at walking speed, short enough to expire.
        if (mob.escapeTarget) mob.escapeTime = 8;
      }
      if (mob.escapeTarget) {
        const t = mob.escapeTarget;
        const escape = Math.atan2(t.x - pos.x, t.z - pos.z);
        const run = Math.max(2.6, Math.hypot(mob.velocity.x, mob.velocity.z));
        mob.velocity.x = Math.sin(escape) * run;
        mob.velocity.z = Math.cos(escape) * run;
        mob.yaw = escape;
        mob.fleeingHazard = true;
      }
    } else {
      // Not in danger: if the way ahead is harmful, angle around it rather than pressing on.
      const headingX = Math.floor(pos.x + Math.sin(mob.yaw || 0) * 1.1);
      const headingZ = Math.floor(pos.z + Math.cos(mob.yaw || 0) * 1.1);
      const headingY = Math.floor(pos.y);
      if (isLethalStep(hazards, headingX, headingY, headingZ)
        || hazardKind(hazards.getVoxel(headingX, headingY - 1, headingZ), mob)) {
        const dodge = deflectAroundHazard(hazards, mob, mob.yaw || 0);
        if (dodge !== null) {
          const speedNow = Math.hypot(mob.velocity.x, mob.velocity.z) || 2.2;
          mob.velocity.x = Math.sin(dodge) * speedNow;
          mob.velocity.z = Math.cos(dodge) * speedNow;
          mob.yaw = dodge;
        }
      }
    }
  }
  mob.avoidTime = Math.max(0, (mob.avoidTime || 0) - dt);
  if (mob.type !== 'magma_cube' && mob.avoidTime > 0 && !mob.dying) {
    const speed = Math.hypot(mob.velocity.x, mob.velocity.z) || 2.2;
    mob.velocity.x = Math.sin(mob.avoidYaw) * speed;
    mob.velocity.z = Math.cos(mob.avoidYaw) * speed;
    mob.yaw = mob.avoidYaw;
  }
  const vx = mob.velocity.x + knockback.x, vz = mob.velocity.z + knockback.z;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(vx), Math.abs(vz), Math.abs(mob.velocity.y)) * dt / 0.18));
  const step = dt / steps;
  let blocked = false;
  for (let i = 0; i < steps; i++) {
    const support = pos.clone(); support.y -= 0.04;
    const grounded = collision(support);
    // A floating mob paddling at the shore climbs the bank, the way a swimming mob jumps out in Java.
    const paddling = FLOATS_IN_WATER.has(mob.type) && hazards.getVoxel(Math.floor(pos.x), Math.floor(pos.y + 0.1), Math.floor(pos.z)) === BLOCKS.WATER;
    for (const [axis, speed] of [['x', vx], ['z', vz]]) {
      if (Math.abs(speed) < 0.001) continue;
      const candidate = pos.clone(); candidate[axis] += speed * step;
      const cell = { x: Math.floor(candidate.x), y: Math.floor(candidate.y + 0.1), z: Math.floor(candidate.z) };
      // Veto harm before anything else. This has to come first: lava, fire and powder snow
      // are authored with solid:false, so collision() is false for them and a check placed
      // after the collision split would never run.
      // Only treat the mob as escaping while it has a live escape target; otherwise the hard
      // veto applies as normal.
      const escaping = Boolean(mob.escapeTarget) && (mob.escapeTime || 0) > 0;
      if (stepIsRefused(hazards, manager, mob, cell, grounded, knockback, BLOCKS.WATER, escaping)) {
        blocked = true;
      } else if (collision(candidate)) {
        const raised = candidate.clone(); raised.y = Math.floor(pos.y + 0.05) + 1;
        const clearance = pos.clone(); clearance.y = raised.y;
        const floor = raised.clone(); floor.y -= 0.04;
        const raisedCell = { x: Math.floor(raised.x), y: Math.floor(raised.y), z: Math.floor(raised.z) };
        if (mob.type !== 'magma_cube' && !mob.dying && (grounded || paddling) && raised.y - pos.y <= 1.04
          && !collision(clearance) && !collision(raised) && collision(floor)
          && !isLethalStep(hazards, raisedCell.x, raisedCell.y, raisedCell.z)
          && !(['zombified_piglin','zombie_pigman'].includes(mob.type)&&hazards.getVoxel(raisedCell.x,raisedCell.y-1,raisedCell.z)===BLOCKS.MAGMA_BLOCK)) pos.copy(raised);
        else blocked = true;
      } else {
        pos.copy(candidate);
      }
    }
    const maxFall = mob.maxFallSpeed !== undefined ? mob.maxFallSpeed : (mob.type === 'chicken' ? -1.5 : -40);
    const gravity = mob.gravity !== undefined ? mob.gravity : (mob.type === 'chicken' ? 8 : 24);
    const swimming=(isPackEquine(mob)||FLOATS_IN_WATER.has(mob.type))&&hazards.getVoxel(Math.floor(pos.x),Math.floor(pos.y+.4),Math.floor(pos.z))===BLOCKS.WATER;
    // Floating stops where the head meets a ceiling: collision only tests the feet, so a floating pig under a lid rose
    // until its head was inside the stone, out of the water, and could not drown. The height default matches updateDrowning.
    const headroom=!swimming||!hazards.isSolid(Math.floor(pos.x),Math.floor(pos.y+(mob.height??1)+.05),Math.floor(pos.z));
    if(swimming&&headroom) {mob.horseFallPeak=undefined;mob.velocity.y=Math.min(2,mob.velocity.y+12*step);}
    else if(swimming) {mob.horseFallPeak=undefined;mob.velocity.y=Math.min(0,mob.velocity.y);}
    else mob.velocity.y = Math.max(maxFall, mob.velocity.y - gravity * step);
    const candidate = pos.clone(); candidate.y += mob.velocity.y * step;
    mob.onGround = false;
    if (collision(candidate)) {
      // Find the contact plane instead of ceil() and repeated upward nudges.
      let free = pos.y, solid = candidate.y;
      for (let n = 0; n < 12; n++) {
        const middle = (free + solid) / 2;
        const probe = pos.clone(); probe.y = middle;
        if (collision(probe)) solid = middle; else free = middle;
      }
      pos.y = free;
      if (mob.velocity.y < 0) {
        if (mob.type === 'iron_golem' ? checkGroundSupport(manager, mob, pos) : true) {
          mob.onGround = true;
          mob.velocity.y = 0;
        } else {
          const nudged = nudgeOffLedge(manager, mob, pos);
          if (nudged) {
            pos.y = candidate.y;
          }
          mob.onGround = false;
        }
      } else {
        mob.velocity.y = 0;
      }
    } else pos.y = candidate.y;
  }
  if (mob.knockback) mob.knockback.multiplyScalar(Math.exp(-8 * dt));
  mob.stuckTime = blocked ? (mob.stuckTime || 0) + dt : 0;
  if (mob.type !== 'magma_cube' && mob.stuckTime > 0.5) {
    mob.wanderTimer = 0; mob.wanderGoal = null; mob.stuckTime = 0;
    mob.avoidYaw = mob.yaw + (Math.random() < 0.5 ? -1 : 1) * Math.PI / 2;
    mob.avoidTime = 1.2;
  }
  // Wiki: every mob but the fall-immune ones takes damage after a drop of more than 3 blocks. Horses have their own rule below.
  if(!isEquine(mob))trackFall(manager,mob,start,pos);
  if(isEquine(mob) && !mob.dying){
    if(!mob.onGround)mob.horseFallPeak=Math.max(mob.horseFallPeak ?? start.y,pos.y);
    else if(mob.horseFallPeak!==undefined){const fall=mob.horseFallPeak-pos.y;delete mob.horseFallPeak;
      const spike=mob.effects?.has('slow_falling')?null:stalagmiteDamage(manager.world,pos.x,pos.y,pos.z,fall);
      const damage=spike??((isPackEquine(mob)||mob.type==='zombie_horse'||mob.type==='skeleton_horse')?Math.max(0,Math.ceil((fall-6-.025)*.5)):Math.max(0,Math.floor((fall-7)*.5)));
      if(damage>0){manager.damageMob(mob,damage,null,false,null,true);mob.rider?.takeDamage?.(spike??(isPackEquine(mob)||mob.type==='zombie_horse'||mob.type==='skeleton_horse')?damage:Math.floor(fall-3),null,'fall');}}
  }
  const turn = Math.atan2(Math.sin(mob.yaw - mob.mesh.rotation.y), Math.cos(mob.yaw - mob.mesh.rotation.y));
  mob.mesh.rotation.y += turn * (1 - Math.exp(-7 * dt));
  return Math.hypot(pos.x - start.x, pos.z - start.z) / Math.max(dt, 0.0001);
}

export function moveFlyingMob(manager, mob, dt) {
  if (mob.health > 0) applyHeat(manager.world, mob, mob.mesh.position, dt, n => manager.damageMob(mob, n));
  const pos = mob.mesh.position;
  const collision = p => manager.checkMobCollision(mob, p);

  // If inside solid blocks, unstuck upward
  if (collision(pos)) {
    for (let lift = 0.5; lift <= 6; lift += 0.5) {
      const candidate = pos.clone(); candidate.y += lift;
      if (!collision(candidate)) { pos.copy(candidate); break; }
    }
  }

  if (mob.knockback) mob.knockbackConsumed = true;
  if (mob.knockback) mob.knockback = knockbackVector(mob.knockback);
  const knockback = mob.knockback || new THREE.Vector3();
  const vx = mob.velocity.x + knockback.x;
  const vy = mob.velocity.y + knockback.y;
  const vz = mob.velocity.z + knockback.z;

  const candidate = pos.clone().add(new THREE.Vector3(vx * dt, vy * dt, vz * dt));
  if (!collision(candidate)) {
    pos.copy(candidate);
  } else {
    // Axis glide on collision
    const tryX = pos.clone(); tryX.x = candidate.x;
    if (!collision(tryX)) pos.x = candidate.x; else mob.velocity.x *= -0.3;

    const tryY = pos.clone(); tryY.y = candidate.y;
    if (!collision(tryY)) pos.y = candidate.y;
    else {
      if (mob.type === 'blaze') mob.velocity.y = 0;
      else if (mob.velocity.y < 0) mob.velocity.y = Math.abs(mob.velocity.y) * 0.6 + 2.0; // deflect upward away from ground
      else mob.velocity.y *= -0.3;
    }

    const tryZ = pos.clone(); tryZ.z = candidate.z;
    if (!collision(tryZ)) pos.z = candidate.z; else mob.velocity.z *= -0.3;
  }

  if (mob.knockback) mob.knockback.multiplyScalar(Math.exp(-6 * dt));

  if (mob.type === 'blaze') { mob.mesh.rotation.set(0, mob.yaw, 0); return; }

  // Banking, pitch and rotation for realistic 3D flight
  const horizSpeed = Math.hypot(mob.velocity.x, mob.velocity.z);
  if (horizSpeed > 0.1 && (!mob.hasPlayerTarget || mob.type !== 'ghast')) {
    const targetYaw = Math.atan2(mob.velocity.x, mob.velocity.z);
    const turn = Math.atan2(Math.sin(targetYaw - mob.yaw), Math.cos(targetYaw - mob.yaw));
    mob.yaw += turn * (1 - Math.exp(-6 * dt));
    mob.mesh.rotation.y = mob.yaw;

    // Bank into turns
    const targetRoll = -Math.max(-0.4, Math.min(0.4, turn * 1.6));
    mob.mesh.rotation.z += (targetRoll - mob.mesh.rotation.z) * (1 - Math.exp(-5 * dt));

    // Pitch for diving or climbing
    const targetPitch = Math.atan2(-mob.velocity.y, Math.max(0.1, horizSpeed));
    mob.mesh.rotation.x += (targetPitch - mob.mesh.rotation.x) * (1 - Math.exp(-6 * dt));
  }

  // Wing flapping speed tied to velocity
  const flightSpeed = Math.hypot(mob.velocity.x, mob.velocity.y, mob.velocity.z);
  mob.walkCycle = (mob.walkCycle || 0) + Math.max(1.2, flightSpeed) * dt * 3.5;
  if (mob.wings) {
    const flap = Math.sin((mob.walkCycle || 0) * 2.2 + Date.now() * 0.008) * 0.55;
    mob.wings.left.rotation.z = flap;
    mob.wings.right.rotation.z = -flap;
  }

  return flightSpeed;
}
