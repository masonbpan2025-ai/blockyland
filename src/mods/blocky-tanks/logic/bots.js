// Blocky Tanks' bots: named AI tanks that play the same rules as the player through the same controls (a move
// direction, an aim point, the trigger, the ability). A bot thinks a few times a second: it farms the best shape in
// reach, fights a tank it can see when it feels like it (or when that tank shot it), runs when it is losing, and
// threads the maze by a breadth-first route through open cells whenever its target is behind a wall. Each bot has a
// build (where its points go and which classes it likes), an aggression and a skill (how well it leads a target).

import { CLASSES, STAT_KEYS, upgradeOptions, skillPointsForLevel, statCap, unlockLevel } from './tanks.js';
import { lineOfSight, clearPath, findPath, randomOpenPoint } from './maze.js';

export const BOT_NAMES = Object.freeze([
  'budding', 'KYLE', 'Byte-me', 'MJplayer7', 'bullet hell', 'XD', 'Unnamed', 'Blocky', 'Cobble Cop', 'Redstone Rex',
  'Mr. Cube', 'tank you', 'Voxelord', 'nooblet', 'Pixel Pete', 'Obsidian', 'Lapis', 'Moss', 'Gravel Gus', 'Turbo',
  'Bricky', 'Pew Pew', 'Sir Shoots', 'Square Hunter', 'pentagon pls', 'Nether Ned', 'Quartz', 'Dandelion', 'lag',
  'Chunk', 'Copper', 'Slime Time', 'Andesite', 'Bedrock', 'Tuff Guy', 'Calcite', 'Basalt', 'Glowstone', 'Sandy', 'Beep',
]);

export const BOT_LINES = Object.freeze({
  idle: ['anyone seen a pentagon?', 'this maze is so confusing', 'gg everyone', 'lol', 'pew pew', 'the middle is full of pentagons',
    'need more squares', 'my reload is maxed :D', 'o/', 'triangles are tasty', 'watch out for the destroyer', 'glhf',
    'who is the blue one?', 'stop shooting my squares', 'nice maze', 'brb', 'tank you very much'],
  kill: ['gg', 'sorry!', 'nice try', 'close one', ':P', 'gg wp', 'that was fun'],
  death: ['rip', 'lag!!', 'nooo', 'gg', 'that hurt', "i'll be back", 'ouch'],
  hello: ['hi!', 'hey', 'hello o/', 'yo', 'hi :)'],
  gg: ['gg', 'gg wp', 'ggs'],
  team: ['no teams in free for all :P', 'team? lol', 'maybe... if you share pentagons'],
  question: ['idk', 'maybe', 'lol no', 'yes', 'ask the leader'],
  other: ['lol', 'true', 'ok', 'haha', 'same', 'xD'],
});

/**
 * Where a build puts its points (one weight per stat, in STAT_KEYS order), the classes it likes and its fighting
 * range. A build that `waitsFor` a class reached by skipping a tier stays a basic tank until that class unlocks.
 */
export const BUILDS = Object.freeze({
  gunner: Object.freeze({ weights: [0.5, 1, 0.1, 1.3, 1.8, 2, 2.2, 1], range: 8.5,
    classes: ['twin', 'machineGun', 'tripleShot', 'quad', 'gunner', 'gatling', 'auto3', 'triplet', 'pentaShot', 'spreadShot', 'octo',
      'auto5', 'autoGunner', 'streamliner', 'minigun', 'sprayer'] }),
  rammer: Object.freeze({ weights: [1.6, 2.2, 2.4, 0.1, 0.1, 0.2, 0.3, 2.2], range: 0, waitsFor: 'smasher',
    classes: ['smasher', 'spike', 'megaSmasher'] }),
  sniper: Object.freeze({ weights: [0.4, 0.8, 0, 2.2, 1.6, 2.2, 1.6, 1.2], range: 13,
    classes: ['sniper', 'assassin', 'hunter', 'overseer', 'ranger', 'predator', 'overlord'] }),
  balanced: Object.freeze({ weights: [1, 1.3, 0.6, 1, 1.2, 1.4, 1.4, 1.2], classes: [], range: 9.5 }),
});
/** The distance some classes like to fight from, whatever the build. */
const CLASS_RANGES = Object.freeze({
  sniper: 13, assassin: 15, ranger: 16, hunter: 13, predator: 14, overseer: 7, overlord: 7,
  destroyer: 9, annihilator: 9, hybrid: 9, shotgun: 5,
});
const BUILD_IDS = Object.keys(BUILDS);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function createBrain(rng) {
  return {
    build: rng.pick(BUILD_IDS), aggression: 0.15 + rng.next() * 0.6, skill: 0.35 + rng.next() * 0.6,
    think: rng.next() * 0.3, mode: 'farm', enemy: null, target: null, wander: null,
    direct: true, los: false, path: null, pathIndex: 0, repathAt: 0,
    strafe: rng.next() < 0.5 ? -1 : 1, strafeAt: 0, stuck: 0, lastX: 0, lastZ: 0, unstickUntil: 0,
    grudges: new Map(), abilityAt: 0,
  };
}

/** A bot's score when it joins: most are low or middling, a few arrive as veterans. */
export function botStartScore(rng, first) {
  const r = rng.next();
  if (r < (first ? 0.35 : 0.5)) return rng.int(450);
  if (r < (first ? 0.65 : 0.82)) return 450 + rng.int(3000);
  if (r < (first ? 0.87 : 0.96)) return 3500 + rng.int(16000);
  return first ? 22000 + rng.int(rng.next() < 0.5 ? 70000 : 140000) : 22000 + rng.int(20000);
}

export function pickBotName(world) {
  const taken = new Set(world.tanks.map(t => t.name));
  const free = BOT_NAMES.filter(name => !taken.has(name));
  return free.length ? world.rng.pick(free) : `${world.rng.pick(BOT_NAMES)} ${1 + world.rng.int(99)}`;
}

const pointsLeft = tank => skillPointsForLevel(tank.level) - tank.spent;

/**
 * Take every class upgrade on offer (the build's favourites first) and spend every point by the build's weights, up
 * to each stat's cap in the class. A build waiting for a skip class takes nothing until it unlocks.
 */
export function botLevelUp(world, tank, ops) {
  const build = BUILDS[tank.brain.build];
  const waiting = build.waitsFor && tank.classId === 'basic' && tank.level < unlockLevel(build.waitsFor);
  for (let guard = 0; guard < 4 && !waiting; guard++) {
    const options = upgradeOptions(tank.classId, tank.level);
    if (!options.length) break;
    const liked = options.filter(id => build.classes.includes(id));
    if (!ops.chooseUpgrade(world, tank, world.rng.pick(liked.length ? liked : options))) break;
  }
  for (let guard = 0; guard < 40 && pointsLeft(tank) > 0; guard++) {
    let best = null, bestScore = -1;
    STAT_KEYS.forEach((key, i) => {
      if (tank.stats[key] >= statCap(CLASSES[tank.classId], key)) return;
      const score = ((build.weights[i] + 0.05) / (tank.stats[key] + 1)) * (0.8 + world.rng.next() * 0.4);
      if (score > bestScore) { bestScore = score; best = key; }
    });
    if (!best || !ops.spendStat(world, tank, best)) break;
  }
}

/** A line in the chat now and then, after a kill or a death. */
export function botMood(world, tank, mood) {
  if (world.rng.next() > 0.3) return;
  world.replies.push({ id: tank.id, text: world.rng.pick(BOT_LINES[mood]), at: world.time + 0.5 + world.rng.next() });
}

/** A bot's answer to something the player typed, or null. */
export function botReply(world, text) {
  const bots = world.tanks.filter(t => t.brain && t.alive);
  if (!bots.length) return null;
  const lower = text.toLowerCase();
  let pool = null;
  if (/\b(hi|hello|hey|yo|sup)\b/.test(lower)) pool = BOT_LINES.hello;
  else if (/\bgg\b/.test(lower)) pool = BOT_LINES.gg;
  else if (/team/.test(lower)) pool = BOT_LINES.team;
  else if (/\?\s*$/.test(lower)) pool = BOT_LINES.question;
  else if (world.rng.next() < 0.35) pool = BOT_LINES.other;
  if (!pool) return null;
  return { id: world.rng.pick(bots).id, text: world.rng.pick(pool), at: world.time + 0.8 + world.rng.next() * 1.6 };
}

/** The distance a bot likes to fight from. Zero means it rams. */
export function preferredRange(tank) {
  const build = BUILDS[tank.brain.build], cls = CLASSES[tank.classId];
  if (build.range === 0 || !cls.barrels.length) return 0; // rammers, and the Smasher line, which has no guns
  return CLASS_RANGES[tank.classId] ?? build.range;
}

function wantsFight(brain, tank, enemy, stronger, rng, time) {
  let grudge = brain.grudges.get(enemy.id);
  if (!grudge || grudge.until < time) {
    // Veterans mostly leave fresh tanks alone; a tank that is clearly stronger is seldom picked on.
    const bully = enemy.level < tank.level - 20 ? 0.35 : 1;
    grudge = { fight: rng.next() < brain.aggression * (stronger ? 0.35 : 1) * bully * (enemy.isPlayer ? 0.85 : 1), until: time + 5 + rng.next() * 4 };
    brain.grudges.set(enemy.id, grudge);
  }
  return grudge.fight;
}

function pickShape(world, tank, brain) {
  const current = brain.target;
  if (current && current.hp > 0 && Math.hypot(current.x - tank.x, current.z - tank.z) < 24) return;
  let best = null, bestScore = 0;
  for (const s of world.shapes) {
    const dx = s.x - tank.x, dz = s.z - tank.z, d2 = dx * dx + dz * dz;
    if (d2 > 900) continue;
    let worth = s.xp;
    if (s.type === 'pentagon' && tank.level < 12) worth *= 0.25;
    if (s.type === 'triangle' && tank.level < 4) worth *= 0.6;
    const score = (worth / (Math.sqrt(d2) + 5)) * (0.85 + world.rng.next() * 0.3);
    if (score > bestScore) { bestScore = score; best = s; }
  }
  brain.target = best;
  if (!best && (!brain.wander || Math.hypot(brain.wander.x - tank.x, brain.wander.z - tank.z) < 2)) {
    brain.wander = randomOpenPoint(world.maze, world.rng, 1.2);
  }
}

/** Where the bot is heading this moment. */
function goalOf(tank, brain, time) {
  if (time < brain.unstickUntil && brain.wander) return brain.wander;
  if (brain.mode !== 'farm' && brain.enemy?.alive) return brain.enemy;
  if (brain.target && brain.target.hp > 0) return brain.target;
  return brain.wander;
}

/** Aim ahead of a moving tank, as well as the bot's skill allows. */
function lead(tank, enemy, distance, brain, time) {
  const t = distance / tank.s.bulletSpeed, k = brain.skill;
  const x = enemy.x + enemy.vx * t * k, z = enemy.z + enemy.vz * t * k;
  const wobble = (1 - k) * 0.3 * Math.sin(time * 1.9 + tank.id * 1.7);
  const ax = x - tank.x, az = z - tank.z, c = Math.cos(wobble), s = Math.sin(wobble);
  return { x: tank.x + ax * c - az * s, z: tank.z + ax * s + az * c };
}

function decide(world, tank, ops) {
  const brain = tank.brain, rng = world.rng, maze = world.maze, time = world.time;
  if (pointsLeft(tank) > 0 || upgradeOptions(tank.classId, tank.level).length) botLevelUp(world, tank, ops);

  // Stuck against a wall or a crowd: take a detour to somewhere else for a moment.
  const moved = Math.hypot(tank.x - brain.lastX, tank.z - brain.lastZ);
  brain.lastX = tank.x; brain.lastZ = tank.z;
  const wantsToMove = Math.hypot(tank.input.mx, tank.input.mz) > 0.5;
  brain.stuck = wantsToMove && moved < 0.25 ? brain.stuck + 1 : 0;
  if (brain.stuck >= 4) {
    brain.stuck = 0;
    brain.unstickUntil = time + 1.4;
    brain.wander = randomOpenPoint(maze, rng, 1.2);
    brain.path = null; brain.repathAt = 0;
  }

  let enemy = null, enemyD = Infinity, enemyLos = false;
  for (const other of world.tanks) {
    if (!other.alive || other === tank) continue;
    const d = Math.hypot(other.x - tank.x, other.z - tank.z);
    if (d > 17 || d >= enemyD) continue;
    const los = lineOfSight(maze, tank.x, tank.z, other.x, other.z);
    if (!los && d > 7) continue;
    enemy = other; enemyD = d; enemyLos = los;
  }
  let mode = 'farm';
  if (enemy) {
    const stronger = enemy.level > tank.level + 6 || enemy.hp > tank.hp * 2.5;
    const hitByIt = tank.lastAttacker === enemy.id && time - tank.lastAttackAt < 4;
    if (tank.hp / tank.maxHp < 0.3 && (stronger || enemy.hp > tank.hp)) mode = 'flee';
    else if (hitByIt || (enemy.invulnUntil <= time && wantsFight(brain, tank, enemy, stronger, rng, time))) mode = 'fight';
  }
  brain.mode = mode;
  brain.enemy = mode === 'farm' ? null : enemy;
  if (mode === 'farm') pickShape(world, tank, brain);

  const goal = goalOf(tank, brain, time);
  if (goal) {
    brain.direct = clearPath(maze, tank.x, tank.z, goal.x, goal.z, tank.r);
    brain.los = brain.direct || lineOfSight(maze, tank.x, tank.z, goal.x, goal.z);
    if (!brain.direct && (time >= brain.repathAt || !brain.path)) {
      brain.path = findPath(maze, tank.x, tank.z, goal.x, goal.z);
      brain.pathIndex = 0;
      brain.repathAt = time + 1 + rng.next() * 0.6;
    }
  } else { brain.direct = true; brain.los = false; }

  if (time >= brain.strafeAt) { brain.strafe = -brain.strafe; brain.strafeAt = time + 1.2 + rng.next() * 2.2; }

  const ability = CLASSES[tank.classId].ability;
  if (tank.abilityCd <= 0 && time >= brain.abilityAt && enemy) {
    const range = tank.s.bulletSpeed * tank.s.bulletLife;
    let use = false;
    if (ability === 'dash') use = (mode === 'flee' && enemyD < 9) || (mode === 'fight' && preferredRange(tank) === 0 && enemyLos && enemyD < 8);
    else if (ability === 'overdrive') use = mode === 'fight' && enemyLos && enemyD < 12;
    else if (ability === 'charge') use = mode === 'fight' && enemyLos && enemyD < range * 0.8;
    else if (ability === 'swarm') use = mode === 'fight' && enemyD < 12;
    if (use) { tank.input.ability = true; brain.abilityAt = time + 1 + rng.next() * 2; }
  }
}

/** Turn the bot's plan into this step's controls. */
function steer(world, tank) {
  const brain = tank.brain, input = tank.input, time = world.time;
  const enemy = brain.enemy?.alive ? brain.enemy : null;
  const range = tank.s.bulletSpeed * tank.s.bulletLife * 0.9;
  const pref = preferredRange(tank);
  let mx = 0, mz = 0, aim = null, fire = false, goal = null;

  if (time < brain.unstickUntil && brain.wander) goal = brain.wander;
  else if (brain.mode === 'fight' && enemy) {
    const dx = enemy.x - tank.x, dz = enemy.z - tank.z, d = Math.hypot(dx, dz) || 1;
    aim = lead(tank, enemy, d, brain, time);
    fire = brain.los && d < range;
    if (brain.direct) {
      const ux = dx / d, uz = dz / d, radial = pref === 0 ? 1 : clamp((d - pref) / 3, -1, 1), side = brain.strafe * (pref === 0 ? 0.25 : 0.75);
      mx = ux * radial - uz * side; mz = uz * radial + ux * side;
    } else goal = enemy;
  } else if (brain.mode === 'flee' && enemy) {
    const dx = tank.x - enemy.x, dz = tank.z - enemy.z, d = Math.hypot(dx, dz) || 1;
    mx = dx / d - (dz / d) * brain.strafe * 0.3; mz = dz / d + (dx / d) * brain.strafe * 0.3;
    aim = lead(tank, enemy, d, brain, time);
    fire = brain.los && d < range;
  } else {
    const s = brain.target && brain.target.hp > 0 ? brain.target : null;
    if (s) {
      const dx = s.x - tank.x, dz = s.z - tank.z, d = Math.hypot(dx, dz) || 1;
      aim = s;
      fire = brain.los && d < Math.min(range, 15);
      if (brain.direct) {
        const want = pref === 0 ? 0 : Math.min(pref * 0.6, 5), radial = clamp((d - want) / 2, -1, 1);
        mx = (dx / d) * radial - (dz / d) * brain.strafe * 0.35; mz = (dz / d) * radial + (dx / d) * brain.strafe * 0.35;
      } else goal = s;
    } else goal = brain.wander;
  }

  if (goal) {
    let point = goal;
    if (!brain.direct && brain.path?.length) {
      let i = Math.min(brain.pathIndex, brain.path.length - 1);
      if (Math.hypot(brain.path[i].x - tank.x, brain.path[i].z - tank.z) < 1.1 && i < brain.path.length - 1) brain.pathIndex = ++i;
      point = brain.path[i];
    }
    const dx = point.x - tank.x, dz = point.z - tank.z, d = Math.hypot(dx, dz);
    if (d > 0.3) { mx = dx / d; mz = dz / d; }
    if (!aim) aim = { x: tank.x + mx * 6, z: tank.z + mz * 6 };
  }
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  input.mx = mx; input.mz = mz;
  if (aim) { input.ax = aim.x; input.az = aim.z; }
  input.fire = fire;
}

export function updateBot(world, tank, dt, ops) {
  const brain = tank.brain;
  brain.think -= dt;
  if (brain.think <= 0) {
    brain.think = 0.2 + world.rng.next() * 0.15;
    decide(world, tank, ops);
  }
  steer(world, tank);
}
