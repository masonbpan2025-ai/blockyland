// The World Martial Arts Tournament's house rules for its mobs, applied only in the tournament world:
//
//   * the announcer, the trainers and the spectating villagers cannot be hurt (they are `invulnerable`, which the game's
//     damageMob honours for every source -- a punch, a sword, an arrow and a ki blast alike);
//   * zombies and skeletons do not burn in daylight;
//   * the training mobs drop nothing;
//   * the training mobs -- zombies, skeletons and pillagers -- stay in the fighting pit of the training ground they were
//     put on, and leave the player alone until the view from above (Dungeon Mode) opens on that ground.
//
// registerMobs (mobs.js) wraps the mob manager's update with these: the marking before the mobs move (so a mob never
// gets a frame in the sun or a hit in before it is marked), the keeping-in after (so none is drawn past an edge).

/**
 * The training grounds, as boxes on the ground (x and z, in blocks). `zone` is the Dungeon Mode zone that wakes the
 * ground's mobs (dungeonMode.js). `pen` is the pit as generateMap.js builds it, inside its curb, stairs and rim: the
 * mobs are kept to that, not to the whole ground. A pen is a box, or a circle whose z is stretched by `zScale`.
 */
export const TRAINING_GROUNDS = [
  { id: 'punching_yard', zone: 'punching', minX: 28, maxX: 72, minZ: -18, maxZ: 18, pen: { minX: 36, maxX: 67, minZ: -14, maxZ: 15 } },
  { id: 'kamehameha_range', zone: 'kamehameha', minX: -72, maxX: -28, minZ: -18, maxZ: 18, pen: { minX: -68, maxX: -36, minZ: -11, maxZ: 12 } },
  { id: 'genki_dama_crater', zone: 'genki_dama', minX: -18, maxX: 18, minZ: -72, maxZ: -28, pen: { x: 0.5, z: -50.5, radius: 12, zScale: 0.9 } },
  { id: 'south_parkour', minX: -18, maxX: 18, minZ: 28, maxZ: 72 },
  { id: 'central_arena', minX: -32, maxX: 32, minZ: -32, maxZ: 32 },
];

/** The training ground a point is on, or null. */
export function trainingGroundAt(x, z) {
  return TRAINING_GROUNDS.find((g) => x >= g.minX && x <= g.maxX && z >= g.minZ && z <= g.maxZ) ?? null;
}

/** Who cannot be hurt here: the announcer, the trainers and the spectators. */
export const PROTECTED_TOURNAMENT_MOBS = new Set(['tournament_host', 'site_manager', 'villager']);
/** Who does not burn in daylight here: the zombies and the skeletons. */
export const SUNPROOF_TOURNAMENT_MOBS = new Set(['zombie', 'zombie_villager', 'drowned', 'skeleton', 'stray', 'bogged']);
/** Who keeps to their training ground: the zombies, the skeletons and the pillagers. */
export const CONFINED_TOURNAMENT_MOBS = new Set(['zombie', 'zombie_villager', 'drowned', 'husk', 'skeleton', 'stray', 'bogged', 'pillager']);

/** Before the mobs move: mark each mob the first time it is seen with the rules that apply to it. */
export function applyTournamentRules(mobs = []) {
  for (const mob of mobs) {
    if (!mob || mob.tournamentRules) continue;
    mob.tournamentRules = true;
    if (PROTECTED_TOURNAMENT_MOBS.has(mob.type)) mob.invulnerable = true;
    if (SUNPROOF_TOURNAMENT_MOBS.has(mob.type)) mob.burnsInDaylight = false;
    if (CONFINED_TOURNAMENT_MOBS.has(mob.type) && mob.mesh) {
      mob.trainingGround = trainingGroundAt(mob.mesh.position.x, mob.mesh.position.z);
      mob.noLoot = true;   // the prize for a cleared arena is gold (arenas.js), and the player carries nothing else
    }
  }
}

/** Whether a mob must leave the player alone: a training mob, unless the view from above is open on its own ground. */
export function isCalmTrainingMob(mob, dungeonMode) {
  if (!CONFINED_TOURNAMENT_MOBS.has(mob?.type)) return false;
  const zone = mob.trainingGround?.zone;
  return !(zone && dungeonMode?.isActive && dungeonMode.currentZone?.id === zone);
}

/** Put a mob that has left a round pen back on its edge, its outward speed stopped. True if it had left. */
function keepInCircle(pen, p, v, half) {
  const dx = p.x - pen.x, dz = (p.z - pen.z) * pen.zScale, r = pen.radius - half, d = Math.hypot(dx, dz);
  if (d <= r) return false;
  p.x = pen.x + dx * r / d;
  p.z = pen.z + dz * r / d / pen.zScale;
  if (v) {
    // The way out of the ellipse here; only the speed along it is stopped, so a mob can still slide along the edge.
    let nx = dx, nz = dz * pen.zScale;
    const n = Math.hypot(nx, nz);
    nx /= n; nz /= n;
    const out = v.x * nx + v.z * nz;
    if (out > 0) { v.x -= out * nx; v.z -= out * nz; }
  }
  return true;
}

/** After the mobs move: any training mob that has stepped out of its pit is put back in it, its outward speed stopped. */
export function keepToTrainingGrounds(mobs = []) {
  for (const mob of mobs) {
    const ground = mob?.trainingGround;
    if (!ground || !mob.mesh || mob.health <= 0) continue;
    const g = ground.pen ?? ground;
    const p = mob.mesh.position, v = mob.velocity, half = (mob.width ?? 0.6) / 2;
    if (g.radius) {
      if (keepInCircle(g, p, v, half)) mob.wanderGoal = null;
      continue;
    }
    const x = p.x, z = p.z;
    if (p.x < g.minX + half) { p.x = g.minX + half; if (v && v.x < 0) v.x = 0; }
    else if (p.x > g.maxX - half) { p.x = g.maxX - half; if (v && v.x > 0) v.x = 0; }
    if (p.z < g.minZ + half) { p.z = g.minZ + half; if (v && v.z < 0) v.z = 0; }
    else if (p.z > g.maxZ - half) { p.z = g.maxZ - half; if (v && v.z > 0) v.z = 0; }
    if (p.x !== x || p.z !== z) mob.wanderGoal = null;   // it was walking out: let it pick somewhere inside
  }
}
