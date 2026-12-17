import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze, collideCircle, lineOfSight, clearPath, findPath, randomOpenPoint, solidAt, cellSolid, CELL } from '../src/mods/blocky-tanks/logic/maze.js';
import { createRng } from '../src/mods/blocky-tanks/logic/rng.js';
import { CLASSES, CLASS_IDS, STATS, STAT_KEYS, MAX_STAT, MAX_LEVEL, TOTAL_SKILL_POINTS, scoreForLevel, levelForScore, skillPointsForLevel,
  upgradeOptions, unlockLevel, tankStats, ABILITIES, statCap, respawnLevel, MAX_CAP, UPGRADE_LEVELS, HYPER_REGEN_DELAY } from '../src/mods/blocky-tanks/logic/tanks.js';
import { createWorld, stepWorld, spawnShape, shoot, useAbility, droneCount, addScore, chooseUpgrade, spendStat, say, refresh,
  SHAPES, SHAPE_COUNTS, STEP, SPAWN_SHIELD, HIT_COOLDOWN, CHAT_MAX, SHAPE_XP_BOOST, shapeXp, AUTO_RANGE, autoMount } from '../src/mods/blocky-tanks/logic/world.js';
import { createBrain, botStartScore, pickBotName, botLevelUp, botReply, preferredRange, BOT_NAMES, BOT_LINES } from '../src/mods/blocky-tanks/logic/bots.js';
import { createGame } from '../src/mods/blocky-tanks/server/game.js';
import { arenaBlocks, wallBlockAt, FLOOR_Y, BORDER, RING } from '../src/mods/blocky-tanks/client/tankRenderer.js';
import { formatScore, formatTime } from '../src/mods/blocky-tanks/client/format.js';
import { levelUpBanner, upgradeReached, BANNER_SECONDS } from '../src/mods/blocky-tanks/client/levelUp.js';
import { BLOCKS } from '../src/blocks.js';

/** Every open cell reachable from the first by steps to the four neighbours. */
function allOpenConnected(maze) {
  const start = maze.open[0], seen = new Set([start]), queue = [start];
  while (queue.length) {
    const i = queue.shift(), x = i % maze.cols, y = Math.floor(i / maze.cols);
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      if (cellSolid(maze, nx, ny)) continue;
      const n = ny * maze.cols + nx;
      if (!seen.has(n)) { seen.add(n); queue.push(n); }
    }
  }
  return seen.size === maze.open.length;
}

/** A quiet match: no bots (unless asked for), the player spawned and its shield taken down. */
function quietGame(seed = 5, bots = 0) {
  const game = createGame({ seed, bots });
  game.input(0, { type: 'spawn', name: 'Tester' });
  const p = game.world.player;
  p.invulnUntil = 0;
  return { game, world: game.world, p };
}

/** A hand-drawn maze: '#' is a wall cell, '.' an open one. */
function drawnMaze(lines) {
  const rows = lines.length, cols = lines[0].length;
  const solid = new Uint8Array(cols * rows), open = [];
  lines.forEach((line, y) => [...line].forEach((c, x) => { if (c === '#') solid[y * cols + x] = 1; else open.push(y * cols + x); }));
  return { cols, rows, cell: CELL, width: cols * CELL, depth: rows * CELL, solid, heights: new Uint8Array(cols * rows).fill(2), pieces: [], open, seed: 0 };
}

/** The first straight run of `cells` open cells along x: from a block inside its first cell to a block inside its last. */
function openRun(maze, cells = 4) {
  for (let cy = 0; cy < maze.rows; cy++) for (let cx = 0; cx + cells <= maze.cols; cx++) {
    let ok = true;
    for (let k = 0; k < cells && ok; k++) ok = !cellSolid(maze, cx + k, cy);
    if (ok) return { x0: cx * CELL + 1, x1: (cx + cells) * CELL - 1, z: (cy + 0.5) * CELL };
  }
  throw new Error('no open run in this maze');
}

/** Put a body at a point, at rest. */
function put(body, x, z) {
  Object.assign(body, { x, z, px: x, pz: z, vx: 0, vz: 0 });
}

/** The player alone (or with `bots` bots) at the start of an open corridor, facing along it, no shapes about. */
function corridor(seed, bots = 0) {
  const { game, world, p } = quietGame(seed, bots);
  world.shapes.length = 0;
  const run = openRun(world.maze, 4);
  put(p, run.x0 + 1, run.z);
  p.aim = 0; p.input.ax = p.x + 10; p.input.az = p.z;
  game.drainEvents();
  return { game, world, p, run };
}

/** Step `seconds` and count the shots `tank` fired; `times` gets the clock of each. */
function shotsIn(world, tank, seconds, times = []) {
  world.events.length = 0;
  let n = 0;
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    stepWorld(world, STEP);
    for (const e of world.events) if (e.type === 'shoot' && e.id === tank.id) { n++; times.push({ time: world.time, barrel: e.barrel }); }
    world.events.length = 0;
  }
  return n;
}

const BASE_RADIUS_TEST = 0.82;

/** Raise a tank to `level` through the rules and take the classes in `path`. */
function become(world, tank, level, path) {
  addScore(world, tank, scoreForLevel(level) - tank.score);
  for (const id of path) assert.equal(chooseUpgrade(world, tank, id), true, `became ${id}`);
}

const OPS = { spendStat, chooseUpgrade, say };

test('the maze is about a quarter wall, every open cell reaches every other, and the middle is clear', () => {
  for (const seed of [1, 2, 3, 20261216]) {
    const maze = generateMaze({ seed });
    const share = 1 - maze.open.length / (maze.cols * maze.rows);
    assert.ok(share > 0.18 && share < 0.3, `wall share ${share.toFixed(2)} for seed ${seed}`);
    assert.ok(allOpenConnected(maze), `seed ${seed}: an open pocket is shut in`);
    assert.equal(solidAt(maze, maze.width / 2, maze.depth / 2), false, 'the pentagon nest in the middle is open');
    for (const piece of maze.pieces) assert.ok(piece.height === 2 || piece.height === 3);
  }
  assert.deepEqual(generateMaze({ seed: 9 }).solid, generateMaze({ seed: 9 }).solid, 'the same seed gives the same maze');
});

test('a circle is pushed out of walls and the arena edge, and sight stops at walls', () => {
  const maze = generateMaze({ seed: 4 });
  const piece = maze.pieces[0];
  const body = { x: piece.x * CELL - 0.3, z: (piece.y + 0.5) * CELL };
  const n = collideCircle(maze, body, 0.8);
  assert.ok(n, 'touching a wall face is a contact');
  assert.ok(body.x <= piece.x * CELL - 0.8 + 1e-6, 'pushed back out of the wall face');
  const left = maze.open.find(i => i % maze.cols === 0);
  const edge = { x: 0.2, z: (Math.floor(left / maze.cols) + 0.5) * CELL };
  collideCircle(maze, edge, 0.8);
  assert.ok(edge.x >= 0.8 - 1e-6, 'pushed in from the arena edge');
  const wx = (piece.x + piece.w / 2) * CELL, wz = (piece.y + piece.h / 2) * CELL;
  assert.equal(lineOfSight(maze, wx - piece.w * CELL, wz, wx + piece.w * CELL, wz), false, 'a wall blocks sight through it');
});

test('a route through the maze goes round the walls and ends at the goal', () => {
  const maze = generateMaze({ seed: 6 });
  const a = maze.open[0], b = maze.open[maze.open.length - 1];
  const from = { x: (a % maze.cols + 0.5) * CELL, z: (Math.floor(a / maze.cols) + 0.5) * CELL };
  const to = { x: (b % maze.cols + 0.5) * CELL, z: (Math.floor(b / maze.cols) + 0.5) * CELL };
  const path = findPath(maze, from.x, from.z, to.x, to.z);
  assert.ok(path && path.length > 1);
  assert.deepEqual(path.at(-1), to);
  let prev = from;
  for (const point of path) {
    assert.equal(solidAt(maze, point.x, point.z), false, 'every waypoint is in an open cell');
    assert.ok(Math.abs(point.x - prev.x) + Math.abs(point.z - prev.z) <= CELL + 1e-6, 'one cell at a time');
    prev = point;
  }
  const wall = maze.pieces[0];
  assert.equal(findPath(maze, from.x, from.z, (wall.x + 0.5) * CELL, (wall.y + 0.5) * CELL), null, 'no route into a wall');
});

test('the level curve is havre.io\'s (diep.io\'s): level 15 at 788, 30 at 6,185, 45 at 23,537; a point a level to 28, then every third', () => {
  assert.equal(scoreForLevel(1), 0);
  for (let l = 2; l <= MAX_LEVEL; l++) assert.ok(scoreForLevel(l) > scoreForLevel(l - 1));
  // diep.io's table (each level 40/9 x 1.06^(n-1) x min(31, n) more), as whole scores: 4.44 -> 5, 13.87 -> 14, 787.97 -> 788.
  assert.deepEqual([2, 3, 4, 5, 10, 15, 20, 30, 45].map(scoreForLevel), [5, 14, 29, 51, 276, 788, 1758, 6185, 23537]);
  assert.equal(levelForScore(787), 14);
  assert.equal(levelForScore(800), 15, 'the havre.io screenshot: score 800 is "Lvl 15 Tank"');
  assert.equal(levelForScore(scoreForLevel(13)), 13);
  assert.equal(levelForScore(scoreForLevel(13) - 1), 12);
  assert.equal(levelForScore(1e9), MAX_LEVEL);
  assert.equal(scoreForLevel(99), scoreForLevel(MAX_LEVEL));
  // Points: level - 1 up to 28, then floor(level / 3) + 18.
  for (let l = 1; l <= 28; l++) assert.equal(skillPointsForLevel(l), l - 1);
  assert.deepEqual([29, 30, 31, 32, 33, 45, 60].map(skillPointsForLevel), [27, 28, 28, 28, 29, 33, 33]);
  assert.equal(skillPointsForLevel(15), 14, 'the screenshot: x14 points at level 15');
  assert.equal(TOTAL_SKILL_POINTS, 33);
  assert.ok(TOTAL_SKILL_POINTS < STATS.length * MAX_STAT, 'not every stat can be maxed');
  assert.deepEqual(UPGRADE_LEVELS, [15, 30, 45]);
});

test('the upgrade tree: four classes at 15, more at 30 and 45, and the tier skips (Smasher at 30, Auto Tank at 45, Sprayer from a Machine Gun)', () => {
  assert.deepEqual(upgradeOptions('basic', 14), []);
  assert.deepEqual(upgradeOptions('basic', 15).sort(), ['flankGuard', 'machineGun', 'sniper', 'twin']);
  for (const id of ['twin', 'sniper', 'machineGun', 'flankGuard']) assert.deepEqual(upgradeOptions(id, 29), [], `${id} offers nothing before 30`);
  // havre.io's links from the level-15 classes, those of its classes that are in this game.
  assert.deepEqual(upgradeOptions('twin', 30).sort(), ['gunner', 'quad', 'tripleShot', 'twinFlank']);
  assert.deepEqual(upgradeOptions('sniper', 30).sort(), ['assassin', 'hunter', 'overseer']);
  assert.deepEqual(upgradeOptions('machineGun', 30).sort(), ['destroyer', 'gatling', 'shotgun']);
  assert.deepEqual(upgradeOptions('flankGuard', 30).sort(), ['auto3', 'quad', 'triAngle', 'twinFlank']);
  assert.deepEqual(upgradeOptions('overseer', 45), ['overlord']);
  assert.deepEqual(upgradeOptions('destroyer', 45).sort(), ['annihilator', 'hybrid']);
  assert.deepEqual(upgradeOptions('smasher', 45).sort(), ['megaSmasher', 'spike']);
  // A tank that has not upgraded keeps its old choices and gains the skip classes.
  assert.deepEqual(upgradeOptions('basic', 30).sort(), ['flankGuard', 'machineGun', 'smasher', 'sniper', 'twin']);
  assert.deepEqual(upgradeOptions('basic', 45).sort(), ['autoTank', 'flankGuard', 'machineGun', 'smasher', 'sniper', 'twin']);
  assert.deepEqual(upgradeOptions('machineGun', 45).sort(), ['destroyer', 'gatling', 'shotgun', 'sprayer']);
  // Every link goes up the tiers, to a class unlocked at the level it is offered at; every class is reachable.
  const reached = new Set(['basic']);
  for (let grew = true; grew;) {
    grew = false;
    for (const id of [...reached]) for (const [at, ids] of Object.entries(CLASSES[id].upgrades)) for (const next of ids) {
      assert.equal(unlockLevel(next), Number(at), `${id} -> ${next} at ${at}`);
      assert.ok(CLASSES[next].tier > CLASSES[id].tier, `${id} -> ${next} goes up`);
      if (!reached.has(next)) { reached.add(next); grew = true; }
    }
  }
  assert.deepEqual([...reached].sort(), [...CLASS_IDS].sort(), 'every class can be reached from the basic tank');
  for (const id of CLASS_IDS) {
    const cls = CLASSES[id];
    assert.ok(ABILITIES[cls.ability], `${id} has a secondary ability`);
    assert.equal(unlockLevel(id), [1, 15, 30, 45][cls.tier]);
    assert.ok(cls.barrels.length >= 1 || cls.caps, `${id} has guns, or is of the Smasher line`);
  }
  assert.ok(CLASS_IDS.filter(id => CLASSES[id].tier === 3).length >= 15, 'a wide choice at 45');
  assert.equal(CLASSES.overseer.barrels.every(b => b.kind === 'drone'), true, 'the overseer launches drones, it does not shoot');
});

test('stats: each point makes its stat better, and the class shapes the bullets', () => {
  const base = tankStats(1, {}, CLASSES.basic);
  const better = key => tankStats(1, { [key]: 3 }, CLASSES.basic);
  assert.ok(better('maxHealth').maxHealth > base.maxHealth);
  assert.ok(better('regen').regenRate > base.regenRate);
  assert.ok(better('bodyDamage').bodyDamage > base.bodyDamage);
  assert.ok(better('bulletSpeed').bulletSpeed > base.bulletSpeed);
  assert.ok(better('bulletPen').bulletPen > base.bulletPen);
  assert.ok(better('bulletDamage').bulletDamage > base.bulletDamage);
  assert.ok(better('reload').reload < base.reload);
  assert.ok(better('moveSpeed').moveSpeed > base.moveSpeed);
  assert.equal(tankStats(13, {}, CLASSES.basic).maxHealth, 74, 'a level-13 tank has 74 health, as in the reference');
  assert.ok(tankStats(1, {}, CLASSES.sniper).fov > base.fov, 'a sniper sees further');
  assert.ok(tankStats(1, {}, CLASSES.destroyer).bulletDamage > base.bulletDamage * 2);
  assert.ok(tankStats(1, {}, CLASSES.machineGun).reload < base.reload);
});

test('each stat point is worth what it is in havre.io, and each level makes a tank bigger, slower and wider-sighted', () => {
  const at = (level, stats = {}, cls = CLASSES.basic) => tankStats(level, stats, cls);
  const base = at(1);
  const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);
  near(at(1, { reload: 7 }).reload, 0.6 * 0.914 ** 7, 'reload x0.914 a point, from 0.6 s');
  near(at(1, { moveSpeed: 7 }).moveSpeed / base.moveSpeed, 1.07 ** 7, 'movement x1.07 a point');
  near(at(1, { bulletSpeed: 7 }).bulletSpeed / base.bulletSpeed, 71 / 50, 'bullet speed: (20 + 3 a point) + 30, from 50 to 71');
  near(at(1, { bulletPen: 4 }).bulletPen / base.bulletPen, (2 + 1.5 * 4) / 2, 'penetration: 2 + 1.5 a point');
  near(at(1, { bulletDamage: 7 }).bulletDamage, 7 + 3 * 7, 'damage 7 + 3 a point');
  near(at(1, { bodyDamage: 7 }).bodyDamage / base.bodyDamage, 12 / 5, 'body damage: 5 + 1 a point');
  near(at(1, { maxHealth: 7 }).maxHealth, 50 + 20 * 7, '+20 health a point');
  near(base.regenRate, 0.001, 'a thousandth of the maximum a second');
  near(at(1, { regen: 7 }).regenRate / base.regenRate, 1 + 4 * 7, 'and four times as much more a point');
  assert.equal(base.hyperDelay, HYPER_REGEN_DELAY);
  assert.equal(HYPER_REGEN_DELAY, 30);
  assert.equal(at(15).maxHealth, 78, 'the havre.io screenshot: Health 4 / 78 at level 15');
  near(at(45).radius / base.radius, 1.01 ** 44, '1% bigger a level');
  near(base.moveSpeed / at(45).moveSpeed, 1.015 ** 44, '1.5% slower a level');
  near(at(45).fov / base.fov, 1.01 ** 22, 'half a percent more view a level');
});

test('spending points: one a level, at most seven a stat, refused without points', () => {
  const { game, p } = quietGame();
  assert.equal(game.input(0, { type: 'stat', index: 0 }), false, 'a level-1 tank has no points');
  p.score = scoreForLevel(30); p.level = 30;
  const points = game.snapshot().player.points;
  assert.equal(points, skillPointsForLevel(30));
  for (let i = 0; i < MAX_STAT; i++) assert.equal(game.input(0, { type: 'stat', index: 6 }), true);
  assert.equal(game.input(0, { type: 'stat', index: 6 }), false, 'reload stops at seven');
  assert.equal(game.input(0, { type: 'stat', index: 99 }), false, 'no ninth stat');
  const before = p.maxHp;
  assert.equal(game.input(0, { type: 'stat', key: 'maxHealth' }), true);
  assert.equal(p.maxHp, before + 20);
  assert.equal(game.snapshot().player.points, points - MAX_STAT - 1);
});

test('upgrading is refused before its level and accepted at it', () => {
  const { game, p, world } = quietGame();
  assert.equal(game.input(0, { type: 'upgrade', classId: 'twin' }), false);
  // Reach level 15 through the rules: a square broken by the player one point short of it.
  p.score = scoreForLevel(15) - 1;
  const square = spawnShape(world, 'square');
  square.hp = -1; square.lastAttacker = p.id;
  stepWorld(world, STEP);
  assert.equal(p.level, 15);
  assert.ok(game.drainEvents().some(e => e.type === 'levelUp' && e.level === 15));
  assert.equal(game.input(0, { type: 'upgrade', classId: 'tripleShot' }), false, 'triple shot waits for level 30');
  assert.equal(game.input(0, { type: 'upgrade', classId: 'smasher' }), false, 'the smasher waits for level 30');
  assert.equal(game.input(0, { type: 'upgrade', classId: 'twin' }), true);
  assert.equal(p.classId, 'twin');
  assert.equal(game.snapshot().player.className, 'Twin');
});

test('a shot breaks a square in its path and pays its 10 points to the shooter, four times over below level 45', () => {
  const { world, p, game } = quietGame(8);
  world.shapes.length = 0;
  const square = spawnShape(world, 'square');
  // Put the square two blocks in front of the barrel, in the open.
  square.x = p.x + 2.5; square.z = p.z; square.vx = square.vz = 0;
  for (const s of world.shapes) s.drift = 0;
  p.input.ax = p.x + 10; p.input.az = p.z;
  p.s.bulletDamage = 40; p.s.bulletPen = 40; // one strong shot, so the square breaks on its first contact
  p.aim = 0;
  shoot(world, p, 0, false);
  let broke = false;
  for (let i = 0; i < 60 && !broke; i++) {
    stepWorld(world, STEP);
    broke = game.drainEvents().some(e => e.type === 'shapeDie' && e.by === p.id && e.xp === 40);
  }
  assert.ok(broke, 'the square broke and paid the player 40');
  assert.equal(p.score, 40);
  assert.equal(world.shapes.includes(square), false);
  // havre.io's shape scores, and its boost: "multiplied four times when players are below level 45".
  assert.deepEqual([SHAPES.square.xp, SHAPES.triangle.xp, SHAPES.pentagon.xp], [10, 25, 130]);
  assert.equal(SHAPE_XP_BOOST, 4);
  assert.equal(shapeXp(SHAPES.pentagon, 44), 520);
  assert.equal(shapeXp(SHAPES.pentagon, MAX_LEVEL), 130, 'no boost at level 45');
});

test('a bullet dies on a wall, and its tank is pushed back by the recoil', () => {
  const { world, p, game } = quietGame(3);
  const vx = p.vx;
  const bullet = shoot(world, p, 0, false);
  assert.ok(p.vx < vx, 'recoil pushes the tank away from the shot');
  bullet.x = world.maze.pieces[0].x * CELL - 0.5; bullet.z = (world.maze.pieces[0].y + 0.5) * CELL;
  bullet.vx = 20; bullet.vz = 0;
  game.drainEvents();
  for (let i = 0; i < 10; i++) stepWorld(world, STEP);
  assert.equal(world.bullets.includes(bullet), false);
  assert.ok(game.drainEvents().some(e => e.type === 'wall' && e.owner === p.id), 'a wall event, for the sparks and the sound');
});

test('ramming hurts both tanks, and health comes back after a while out of combat', () => {
  const world = createWorld({ seed: 11, bots: 2 });
  const [a, b] = world.tanks;
  for (const t of [a, b]) { t.brain = null; t.invulnUntil = 0; t.input.mx = t.input.mz = 0; t.input.fire = false; }
  b.x = a.x + a.r + b.r - 0.2; b.z = a.z;
  const [ha, hb] = [a.hp, b.hp];
  stepWorld(world, STEP);
  assert.ok(a.hp < ha && b.hp < hb, 'both took body damage');
  assert.ok(Math.hypot(b.x - a.x, b.z - a.z) >= a.r + b.r - 0.05, 'and were pushed apart');
  b.x = a.x + 30; b.z = a.z;
  const hurt = a.hp;
  for (let i = 0; i < 60 * 14; i++) { a.input.mx = a.input.mz = 0; stepWorld(world, STEP); }
  assert.ok(a.hp > hurt, 'regenerated');
});

test('the player respawns at havre.io\'s level: one down, at most 3.28 x its square root (30 comes back at 17)', () => {
  const { world, p, game } = quietGame(12);
  p.score = scoreForLevel(30) + 10; p.level = 30;
  // Worn down by a pentagon: the last hurt was a shape's, not a tank's.
  world.shapes.length = 0;
  p.lastAttacker = null; p.hp = -1; p.lastHurtBy = 'a pentagon';
  stepWorld(world, STEP);
  const snap = game.snapshot();
  assert.equal(snap.phase, 'dead');
  assert.equal(snap.death.by, 'a pentagon');
  assert.equal(snap.death.level, 30);
  assert.equal(game.input(0, { type: 'spawn', name: 'Again' }), true);
  assert.equal(p.alive, true);
  assert.equal(p.name, 'Again');
  assert.equal(p.level, 17);
  assert.equal(p.score, scoreForLevel(17), 'the score its level starts at');
  assert.equal(p.classId, 'basic');
  assert.equal(game.snapshot().player.points, skillPointsForLevel(17), 'every point back to spend again');
  assert.deepEqual([1, 2, 5, 10, 15, 20, 30, 45].map(respawnLevel), [1, 1, 4, 9, 12, 14, 17, 22]);
});

test('a bot that destroys a tank gains its reward', () => {
  const world = createWorld({ seed: 21, bots: 2 });
  const [hunter, prey] = world.tanks;
  prey.invulnUntil = 0;
  prey.lastAttacker = hunter.id; prey.lastAttackAt = world.time; prey.hp = -1;
  const before = hunter.score;
  stepWorld(world, STEP);
  assert.equal(prey.alive, false);
  assert.ok(hunter.score > before);
  assert.equal(hunter.kills, 1);
  for (let i = 0; i < 60 * 10; i++) stepWorld(world, STEP);
  assert.equal(prey.alive, true, 'a bot comes back after a few seconds');
});

test('names and chat are cleaned, and nothing but the player slot is accepted', () => {
  const game = createGame({ seed: 2, bots: 3 });
  assert.equal(game.input(1, { type: 'spawn', name: 'x' }), false, 'slot 1 does not exist');
  assert.equal(game.input(0, null), false);
  assert.equal(game.input(0, { type: 'launch-missiles' }), false);
  game.input(0, { type: 'spawn', name: '  <b>Very long tank name here</b>  ' });
  assert.equal(game.world.player.name, 'bVery long tank', 'tags stripped, cut to 16 and trimmed');
  assert.equal(game.input(0, { type: 'spawn', name: 'again' }), false, 'no second spawn while alive');
  assert.equal(game.input(0, { type: 'chat', text: '   ' }), false);
  assert.equal(game.input(0, { type: 'chat', text: 'hi everyone' }), true);
  assert.ok(game.drainEvents().some(e => e.type === 'chat' && e.text === 'hi everyone' && e.isPlayer));
  game.input(0, { type: 'aim', x: NaN, z: Infinity });
  assert.ok(Number.isFinite(game.world.player.input.ax) && Number.isFinite(game.world.player.input.az));
});

test('a full match: bots farm, level up, choose classes and fight; nothing leaves the arena or sits in a wall', () => {
  const game = createGame({ seed: 77 });
  const world = game.world;
  assert.equal(world.tanks.length, 19);
  const start = new Map(world.tanks.map(t => [t.id, t.score]));
  const kinds = new Set();
  for (let i = 0; i < 60 * 40; i++) {
    game.update(STEP);
    for (const e of game.drainEvents()) kinds.add(e.type);
  }
  for (const t of world.tanks) {
    assert.ok(Number.isFinite(t.x) && Number.isFinite(t.z), `${t.name} has a position`);
    if (t.alive) assert.equal(solidAt(world.maze, t.x, t.z), false, `${t.name} is not inside a wall`);
  }
  for (const s of world.shapes) assert.equal(solidAt(world.maze, s.x, s.z), false);
  const gained = world.tanks.filter(t => t.score > start.get(t.id)).length;
  assert.ok(gained >= 8, `${gained} bots gained score`);
  for (const kind of ['shoot', 'shapeDie', 'hit', 'upgrade']) assert.ok(kinds.has(kind), `a ${kind} happened`);
  assert.ok(world.tanks.some(t => t.classId !== 'basic'), 'some bots chose a class');
  const snap = game.snapshot();
  assert.equal(snap.phase, 'menu');
  assert.ok(snap.leaderboard.length === 8 && snap.leaderboard[0].score >= snap.leaderboard[7].score);
  for (const [type, count] of Object.entries(SHAPE_COUNTS)) {
    const n = world.shapes.filter(s => s.type === type).length + world.pendingShapes.filter(q => q.type === type).length;
    assert.equal(n, count, `every broken ${type} is replaced`);
  }
});

test('the same seed and the same inputs replay the same match', () => {
  const run = () => {
    const game = createGame({ seed: 31 });
    game.input(0, { type: 'spawn', name: 'Replay' });
    for (let i = 0; i < 600; i++) {
      game.input(0, { type: 'move', x: Math.sin(i / 50), z: Math.cos(i / 70) });
      game.input(0, { type: 'fire', down: i % 90 < 45 });
      game.update(STEP);
    }
    return game.world.tanks.map(t => `${t.name}:${t.score}:${t.x.toFixed(4)}:${t.z.toFixed(4)}`).join('|');
  };
  assert.equal(run(), run());
});

// --- the maze, on hand-drawn grids -------------------------------------------------------------------------------

test('a route goes round a wall cell, and a pocket walled off has no route', () => {
  const ring = drawnMaze(['...', '.#.', '...']);
  const path = findPath(ring, 2, 6, 10, 6);
  assert.equal(path.length, 4, 'up (or down), across twice, back: four cells');
  assert.deepEqual(path.at(-1), { x: 10, z: 6 });
  for (const point of path) assert.equal(solidAt(ring, point.x, point.z), false);
  assert.deepEqual(findPath(ring, 1, 1, 2, 3), [{ x: 2, z: 3 }], 'inside one cell the route is the goal itself');
  const shut = drawnMaze(['..#.', '..#.']);
  assert.equal(findPath(shut, 2, 2, 14, 2), null);
});

test('sight is a thin line, but a tank needs room for its sides', () => {
  const m = drawnMaze(['...', '.#.', '...']);
  // 0.5 blocks above the wall cell's top edge (z = 4).
  assert.equal(lineOfSight(m, 2, 3.5, 10, 3.5), true);
  assert.equal(clearPath(m, 2, 3.5, 10, 3.5, 0.82), false, 'a level-1 tank would scrape the wall');
  assert.equal(clearPath(m, 2, 3.5, 10, 3.5, 0.3), true, 'a thin body passes');
  assert.equal(lineOfSight(m, 2, 6, 10, 6), false, 'straight through the wall cell');
});

test('collisions: a centre inside a wall leaves by the nearest face, a corner pushes along its diagonal, the edge pushes in', () => {
  const m = drawnMaze(['...', '.#.', '...']);
  const inside = { x: 4.2, z: 6 };
  const n1 = collideCircle(m, inside, 0.8);
  assert.ok(Math.abs(n1.x + 1) < 1e-9 && Math.abs(n1.z) < 1e-9, 'out through the left face');
  assert.ok(Math.abs(inside.x - 3.2) < 1e-9 && inside.z === 6);
  const corner = { x: 3.7, z: 3.7 };
  const n2 = collideCircle(m, corner, 0.82);
  assert.ok(Math.abs(Math.hypot(corner.x - 4, corner.z - 4) - 0.82) < 1e-9, 'just touching the corner afterwards');
  assert.ok(Math.abs(n2.x - n2.z) < 1e-9 && n2.x < 0);
  const edge = { x: 0.3, z: 6 };
  const n3 = collideCircle(m, edge, 0.8);
  assert.ok(Math.abs(n3.x - 1) < 1e-9 && Math.abs(n3.z) < 1e-9);
  assert.ok(Math.abs(edge.x - 0.8) < 1e-9);
  assert.equal(collideCircle(m, { x: 2, z: 2 }, 0.8), null, 'nothing touched in the open');
});

test('random open points keep their margin from the walls', () => {
  const maze = generateMaze({ seed: 12 }), rng = createRng(3);
  for (let i = 0; i < 500; i++) {
    const p = randomOpenPoint(maze, rng, 1.25);
    assert.equal(solidAt(maze, p.x, p.z), false);
    const fx = p.x - Math.floor(p.x / CELL) * CELL, fz = p.z - Math.floor(p.z / CELL) * CELL;
    assert.ok(fx >= 1.25 && fx <= CELL - 1.25 && fz >= 1.25 && fz <= CELL - 1.25);
  }
});

test('a maze of any size: its pieces are its walls, at their heights, and the middle is kept open', () => {
  const maze = generateMaze({ cols: 20, rows: 14, seed: 3 });
  assert.equal(maze.width, 80);
  assert.equal(maze.depth, 56);
  assert.equal(maze.solid.length, 280);
  let fromPieces = 0;
  for (const piece of maze.pieces) for (let y = piece.y; y < piece.y + piece.h; y++) for (let x = piece.x; x < piece.x + piece.w; x++) {
    assert.equal(maze.solid[y * 20 + x], 1);
    assert.equal(maze.heights[y * 20 + x], piece.height);
    fromPieces++;
  }
  assert.equal(fromPieces, maze.solid.reduce((a, v) => a + v, 0), 'no wall cell that is not a piece');
  for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) {
    if (Math.abs(x + 0.5 - 10) <= 2 && Math.abs(y + 0.5 - 7) <= 2) assert.equal(maze.solid[y * 20 + x], 0, `middle cell ${x},${y} is open`);
  }
  assert.deepEqual(maze.open, [...maze.solid.keys()].filter(i => !maze.solid[i]));
  assert.ok(allOpenConnected(maze));
});

// --- the class table -----------------------------------------------------------------------------------------------

test('points beyond seven, or below none, count as seven and none; one point a level to 28, then every third', () => {
  assert.deepEqual(tankStats(1, { reload: 99 }), tankStats(1, { reload: MAX_STAT }));
  assert.deepEqual(tankStats(1, { maxHealth: -3 }), tankStats(1, {}));
  for (let l = 2; l <= 28; l++) assert.equal(skillPointsForLevel(l) - skillPointsForLevel(l - 1), 1, `a point at level ${l}`);
  for (let l = 29; l <= MAX_LEVEL; l++) assert.equal(skillPointsForLevel(l) - skillPointsForLevel(l - 1), l % 3 === 0 ? 1 : 0, `level ${l}`);
});

test('every barrel is a sensible shape, thrusters point backwards, autos sit on the hull, and the tier skips are the three', () => {
  const skips = [];
  for (const id of CLASS_IDS) {
    const cls = CLASSES[id];
    assert.equal(cls.id, id);
    for (const b of cls.barrels) {
      for (const key of ['angle', 'offset', 'length', 'width', 'delay', 'spread', 'damage', 'pen', 'speed', 'size', 'recoil', 'mount', 'reload']) {
        assert.ok(Number.isFinite(b[key]), `${id}: ${key}`);
      }
      assert.ok(b.length > 0 && b.width > 0 && b.delay >= 0 && b.delay < 1);
      assert.ok(Number.isInteger(b.pellets) && b.pellets >= 1);
      if (b.kind === 'thruster') assert.ok(Math.cos(b.angle) < 0, `${id}: a thruster faces backwards`);
      if (b.kind === 'auto') assert.ok(b.mount >= 0 && b.mount < BASE_RADIUS_TEST, `${id}: an auto turret sits on the hull`);
    }
    assert.equal(cls.autos, cls.barrels.filter(b => b.kind === 'auto').length);
    for (const ids of Object.values(cls.upgrades)) for (const next of ids) if (CLASSES[next].tier > cls.tier + 1) skips.push(`${id}->${next}`);
  }
  assert.deepEqual(skips.sort(), ['basic->autoTank', 'basic->smasher', 'machineGun->sprayer']);
  assert.equal(CLASSES.booster.barrels.filter(b => b.kind === 'thruster').length, 4);
  assert.deepEqual([CLASSES.auto3.autos, CLASSES.auto5.autos, CLASSES.autoTank.autos, CLASSES.autoGunner.autos], [3, 5, 1, 1]);
  assert.equal(CLASSES.shotgun.barrels[0].pellets, 6);
});

// --- shields, contact and bullets ----------------------------------------------------------------------------------

test('the spawn shield: no damage for its first seconds, kept by a shot in the first 0.4 s, dropped by a later one', () => {
  const game = createGame({ seed: 5, bots: 0 });
  game.input(0, { type: 'spawn', name: 'Shield' });
  const world = game.world, p = world.player;
  world.shapes.length = 0;
  assert.equal(game.snapshot().player.shielded, true);
  const rock = spawnShape(world, 'pentagon');
  put(rock, p.x + 0.5, p.z);
  const hp = p.hp;
  stepWorld(world, STEP);
  assert.equal(p.hp, hp, 'the pentagon did not hurt a shielded tank');
  assert.ok(rock.hp < rock.maxHp, 'the shielded tank still hurt the pentagon');
  shoot(world, p, 0, false);
  assert.ok(p.invulnUntil > world.time, 'a shot just after spawning keeps the shield');
  world.shapes.length = 0;
  for (let i = 0; i < 30; i++) stepWorld(world, STEP);
  shoot(world, p, 0, false);
  assert.equal(game.snapshot().player.shielded, false, 'a later shot drops it');

  const idle = createGame({ seed: 6, bots: 0 });
  idle.input(0, { type: 'spawn', name: 'Idle' });
  idle.world.shapes.length = 0;
  for (let i = 0; i < Math.round((SPAWN_SHIELD + 0.1) / STEP); i++) idle.update(STEP);
  assert.equal(idle.snapshot().player.shielded, false, 'and it runs out by itself');
});

test('two bodies held together trade damage once every HIT_COOLDOWN, not every step', () => {
  const { world, p } = corridor(5);
  p.maxHp = p.hp = 1e4;
  const rock = spawnShape(world, 'pentagon');
  for (let i = 0; i < 60; i++) { put(rock, p.x + 1, p.z); stepWorld(world, STEP); }
  const hits = (rock.maxHp - rock.hp) / p.s.bodyDamage;
  assert.ok(Number.isInteger(hits));
  assert.ok(hits >= 1 / HIT_COOLDOWN - 2 && hits <= 1 / HIT_COOLDOWN + 1, `${hits} hits in a second`);
});

test('a strong bullet goes through what it beats; a weak one dies on what it does not', () => {
  const { world, p } = corridor(8);
  const a = spawnShape(world, 'square'), b = spawnShape(world, 'square');
  put(a, p.x + 4, p.z); put(b, p.x + 7, p.z);
  const bullet = shoot(world, p, 0, false);
  bullet.hp = 40; bullet.dmg = 40;
  for (let i = 0; i < 60 && world.shapes.includes(b); i++) stepWorld(world, STEP);
  assert.equal(world.shapes.includes(a), false);
  assert.equal(world.shapes.includes(b), false);
  assert.equal(world.bullets.includes(bullet), true, 'still flying after both');
  assert.equal(bullet.hp, 40 - 2 * SHAPES.square.body, 'each square took its body damage off the bullet');
  assert.equal(p.score, 2 * shapeXp(SHAPES.square, 1));

  const second = corridor(9);
  const rock = spawnShape(second.world, 'pentagon');
  put(rock, second.p.x + 4, second.p.z);
  const weak = shoot(second.world, second.p, 0, false);
  weak.hp = 1; weak.dmg = 7;
  for (let i = 0; i < 40 && second.world.bullets.includes(weak); i++) stepWorld(second.world, STEP);
  assert.equal(second.world.bullets.includes(weak), false);
  assert.equal(rock.hp, rock.maxHp - 7);
  assert.equal(rock.lastAttacker, second.p.id, 'the pentagon remembers who hit it');
  assert.ok(second.world.events.some(e => e.type === 'hit' && e.on === 'shape' && e.owner === second.p.id));
});

test('a tank\'s own bullets never hurt it, and two rivals\' bullets wear each other out', () => {
  const { world, p } = corridor(10, 1);
  const bot = world.tanks.find(t => t.brain);
  bot.brain = null; bot.invulnUntil = 0;
  put(bot, p.x + 9, p.z);
  const own = shoot(world, p, 0, false);
  put(own, p.x, p.z);
  const hp = p.hp;
  stepWorld(world, STEP);
  assert.equal(p.hp, hp);
  assert.equal(world.bullets.includes(own), true);

  const mine = shoot(world, p, 0, false), theirs = shoot(world, bot, 0, false);
  for (const b of [mine, theirs]) { b.hp = 5; b.dmg = 10; put(b, p.x + 4.5, p.z); }
  stepWorld(world, STEP);
  assert.equal(world.bullets.includes(mine), false);
  assert.equal(world.bullets.includes(theirs), false);
});

test('a bullet lasts its life and no longer, and vanishes without a wall event', () => {
  const { world, p } = corridor(11);
  const still = shoot(world, p, 0, false);
  put(still, p.x + 3, p.z);
  const life = still.life;
  assert.equal(life, p.s.bulletLife);
  world.events.length = 0;
  for (let i = 0; i < Math.floor((life - 0.05) / STEP); i++) stepWorld(world, STEP);
  assert.equal(world.bullets.includes(still), true);
  for (let i = 0; i < 6; i++) stepWorld(world, STEP);
  assert.equal(world.bullets.includes(still), false);
  assert.equal(world.events.some(e => e.type === 'wall'), false);
});

// --- moving ----------------------------------------------------------------------------------------------------------

test('a tank speeds up to its top speed, coasts to a stop, and never enters a wall it drives into', () => {
  const { world, p } = corridor(12);
  const probe = { x: 0, z: 0 };
  const inWall = () => { probe.x = p.x; probe.z = p.z; return collideCircle(world.maze, probe, p.r - 1e-3) !== null; };
  p.input.mx = 1;
  for (let i = 0; i < 60; i++) { stepWorld(world, STEP); assert.equal(inWall(), false); }
  assert.ok(p.vx > 0.98 * p.s.moveSpeed && p.vx <= p.s.moveSpeed, `at ${p.vx.toFixed(2)} of ${p.s.moveSpeed.toFixed(2)}`);
  p.input.mx = 0;
  for (let i = 0; i < 60; i++) stepWorld(world, STEP);
  assert.ok(Math.hypot(p.vx, p.vz) < 0.03 * p.s.moveSpeed, 'coasted to a stop');
  p.input.mx = 1;
  for (let i = 0; i < 60 * 16; i++) { stepWorld(world, STEP); assert.equal(inWall(), false, `step ${i}`); }
  assert.ok(Math.abs(p.vx) < 0.5, 'stopped against the wall at the end of the row');
});

test('moving on a diagonal is no faster than moving straight, and the controls are clamped', () => {
  const straight = corridor(13), diagonal = corridor(13);
  straight.game.input(0, { type: 'move', x: 1, z: 0 });
  diagonal.game.input(0, { type: 'move', x: 1, z: 1 });
  stepWorld(straight.world, STEP);
  stepWorld(diagonal.world, STEP);
  const v = t => Math.hypot(t.vx, t.vz);
  assert.ok(Math.abs(v(straight.p) - v(diagonal.p)) < 1e-9);
  diagonal.game.input(0, { type: 'move', x: 5, z: -Infinity });
  assert.equal(diagonal.p.input.mx, 1);
  assert.equal(diagonal.p.input.mz, 0, 'a broken number is no move');
});

test('health regenerates at a thousandth of the maximum a second, and a tenth a second after 30 s without damage', () => {
  const { world, p } = corridor(14);
  const second = since => {
    p.hp = 10;
    p.lastDamageAt = world.time - since;
    for (let i = 0; i < 60; i++) stepWorld(world, STEP);
    return p.hp - 10;
  };
  const slow = second(0), waiting = second(28), fast = second(HYPER_REGEN_DELAY + 1);
  assert.ok(Math.abs(slow - 0.001 * p.maxHp) < 1e-6, `${slow} a second in a fight`);
  assert.ok(Math.abs(waiting - slow) < 1e-6, 'still slow after 28-29 s');
  assert.ok(Math.abs(fast - 0.101 * p.maxHp) < 1e-6, `${fast} a second once left alone`);
});

// --- firing and abilities ----------------------------------------------------------------------------------------------

test('the trigger fires once per reload, and reload points fire faster', () => {
  const { world, p } = corridor(15);
  p.input.fire = true;
  const basic = shotsIn(world, p, 3);
  const per = Math.floor(3 / p.s.reload);
  assert.ok(basic === per || basic === per + 1, `${basic} shots in 3 s at a ${p.s.reload} s reload`);
  const fast = corridor(15);
  become(fast.world, fast.p, 8, []);
  for (let i = 0; i < MAX_STAT; i++) spendStat(fast.world, fast.p, 'reload');
  fast.p.input.fire = true;
  const maxed = shotsIn(fast.world, fast.p, 3);
  assert.ok(maxed >= Math.floor(3 / fast.p.s.reload) && maxed > basic * 1.6, `${maxed} shots with reload maxed`);
});

test('a twin\'s barrels take turns, half a reload apart', () => {
  const { world, p } = corridor(16);
  become(world, p, 15, ['twin']);
  p.input.fire = true;
  const times = [];
  shotsIn(world, p, 2, times);
  assert.ok(times.length >= 6);
  for (let i = 1; i < times.length; i++) {
    assert.notEqual(times[i].barrel, times[i - 1].barrel, 'alternating barrels');
    assert.ok(Math.abs(times[i].time - times[i - 1].time - p.s.reload / 2) <= STEP + 1e-9);
  }
});

test('auto-fire shoots without the trigger, and toggles off again', () => {
  const { world, p, game } = corridor(17);
  assert.equal(game.input(0, { type: 'autofire' }), true);
  assert.equal(p.input.autofire, true);
  assert.ok(shotsIn(world, p, 1) >= 1);
  assert.equal(game.snapshot().player.autofire, true);
  game.input(0, { type: 'autofire', on: false });
  assert.equal(shotsIn(world, p, 1), 0);
});

test('a dash throws the tank forward and then waits for its cooldown', () => {
  const { world, p, game } = corridor(18);
  assert.equal(game.input(0, { type: 'ability' }), true);
  stepWorld(world, STEP);
  assert.ok(p.vx > 20, 'thrown along its aim when not steering');
  assert.ok(game.drainEvents().some(e => e.type === 'ability' && e.ability === 'dash' && e.player));
  assert.ok(Math.abs(p.abilityCd - ABILITIES.dash.cooldown) < 1e-9);
  assert.equal(useAbility(world, p), false, 'not again during the cooldown');
  for (let i = 0; i < Math.ceil(ABILITIES.dash.cooldown / STEP) + 1; i++) stepWorld(world, STEP);
  assert.equal(useAbility(world, p), true);
});

test('overdrive more than doubles a machine gun\'s rate for its three seconds', () => {
  const { world, p } = corridor(19);
  become(world, p, 15, ['machineGun']);
  p.input.fire = true;
  const normal = shotsIn(world, p, 3);
  assert.equal(useAbility(world, p), true);
  const boosted = shotsIn(world, p, ABILITIES.overdrive.duration);
  assert.ok(boosted > 1.8 * normal, `${boosted} shots in overdrive against ${normal}`);
  assert.equal(useAbility(world, p), false, 'nine seconds before the next');
});

test('a sniper\'s charged shot is three times as strong and kicks three times as hard', () => {
  const { world, p } = corridor(20);
  become(world, p, 15, ['sniper']);
  put(p, p.x, p.z);
  const normal = shoot(world, p, 0, false);
  const kick = -p.vx;
  put(p, p.x, p.z);
  assert.equal(useAbility(world, p), true);
  const charged = world.bullets.at(-1);
  assert.equal(charged.charged, true);
  assert.ok(Math.abs(charged.dmg - 3 * normal.dmg) < 1e-9 && Math.abs(charged.hp - 3 * normal.hp) < 1e-9);
  assert.ok(charged.r > normal.r);
  assert.ok(Math.abs(-p.vx - 3 * kick) < 1e-9);
});

// --- drones ------------------------------------------------------------------------------------------------------------

test('an overseer keeps six drones (one more a reload point), never shoots, and a swarm adds three at once', () => {
  const { world, p } = corridor(21);
  become(world, p, 30, ['sniper', 'overseer']);
  let most = 0, shots = 0;
  world.events.length = 0;
  for (let i = 0; i < 60 * 12; i++) {
    stepWorld(world, STEP);
    most = Math.max(most, droneCount(world, p));
    shots += world.events.filter(e => e.type === 'shoot').length;
    world.events.length = 0;
  }
  assert.equal(most, CLASSES.overseer.drones);
  assert.equal(shots, 0);
  spendStat(world, p, 'reload'); spendStat(world, p, 'reload');
  for (let i = 0; i < 60 * 6; i++) stepWorld(world, STEP);
  assert.equal(droneCount(world, p), CLASSES.overseer.drones + 2);
  assert.equal(useAbility(world, p), true);
  assert.equal(droneCount(world, p), CLASSES.overseer.drones + 5);
});

test('drones go where the overseer aims while it fires, and die with it', () => {
  const { world, p, game, run } = corridor(22);
  become(world, p, 30, ['sniper', 'overseer']);
  for (let i = 0; i < 60 * 8; i++) stepWorld(world, STEP);
  const target = { x: Math.min(p.x + 8, run.x1), z: p.z };
  p.input.ax = target.x; p.input.az = target.z; p.input.fire = true;
  for (let i = 0; i < 60 * 4; i++) stepWorld(world, STEP);
  const mine = world.drones.filter(d => d.owner === p.id);
  assert.ok(mine.length >= 5);
  for (const d of mine) assert.ok(Math.hypot(d.x - target.x, d.z - target.z) < 2.5, 'gathered at the aim point');
  p.hp = -1;
  game.drainEvents();
  stepWorld(world, STEP);
  stepWorld(world, STEP);
  assert.equal(world.drones.some(d => d.owner === p.id), false);
  assert.ok(game.drainEvents().filter(e => e.type === 'droneDie').length >= mine.length);
});

// --- destroying tanks ----------------------------------------------------------------------------------------------------

test('destroying a bot pays the score its level starts at (23,537 at level 45, however much it has), with a notice for the player', () => {
  const { world, p, game } = quietGame(23, 1);
  const bot = world.tanks.find(t => t.brain);
  // A 500k veteran at level 45 is worth level 45's score, as in havre.io and diep.io.
  addScore(world, bot, 500000 - bot.score);
  const reward = 23537, name = bot.name;
  bot.invulnUntil = 0; bot.lastAttacker = p.id; bot.lastAttackAt = world.time; bot.hp = -1;
  game.drainEvents();
  stepWorld(world, STEP);
  const events = game.drainEvents();
  assert.ok(events.some(e => e.type === 'tankXp' && e.xp === reward && e.by === p.id && e.player));
  assert.ok(events.some(e => e.type === 'notice' && e.text === `You destroyed ${name}`));
  assert.ok(events.some(e => e.type === 'tankDie' && e.id === bot.id && e.by === p.id));
  assert.equal(p.score, reward);
  assert.equal(p.level, MAX_LEVEL, 'one veteran takes a fresh tank to the top');
  assert.equal(p.kills, 1);
  assert.equal(game.snapshot().player.kills, 1);
});

test('a hit more than 12 seconds old earns nothing', () => {
  const { world, p, game } = quietGame(24, 1);
  const bot = world.tanks.find(t => t.brain);
  bot.invulnUntil = 0; bot.lastAttacker = p.id; bot.lastAttackAt = world.time - 13; bot.hp = -1;
  game.drainEvents();
  stepWorld(world, STEP);
  const events = game.drainEvents();
  assert.ok(events.some(e => e.type === 'tankDie' && e.id === bot.id && e.by === null));
  assert.equal(events.some(e => e.type === 'tankXp'), false);
  assert.equal(p.kills, 0);
});

test('the destroyed player: a death card naming the bot, its shots fading, and nothing to spend or choose until it respawns', () => {
  const { world, p, game } = quietGame(25, 1);
  become(world, p, 12, []);
  const bot = world.tanks.find(t => t.brain);
  const shot = shoot(world, p, 0, false);
  p.lastAttacker = bot.id; p.lastAttackAt = world.time; p.hp = -1;
  stepWorld(world, STEP);
  const snap = game.snapshot();
  assert.equal(snap.phase, 'dead');
  assert.equal(snap.death.by, bot.name);
  assert.equal(snap.death.level, 12);
  assert.ok(Math.abs(snap.death.aliveFor - (world.time - p.spawnedAt)) < 1e-9);
  assert.deepEqual(snap.player.upgrades, []);
  assert.ok(!world.bullets.includes(shot) || shot.life <= 0.12, 'its bullets fade out');
  assert.ok(snap.player.points > 0);
  assert.equal(game.input(0, { type: 'stat', index: 0 }), false, 'no spending while destroyed');
  assert.equal(game.input(0, { type: 'upgrade', classId: 'twin' }), false);
  assert.equal(game.input(0, { type: 'ability' }), false);
  assert.equal(game.input(0, { type: 'spawn', name: 'Back' }), true);
  assert.equal(game.input(0, { type: 'stat', index: 0 }), true, 'spending again after the respawn');
});

test('score past the last level keeps level 45, with all 33 points and no next level; only the player hears of level-ups', () => {
  const { world, p, game } = quietGame(26, 1);
  const bot = world.tanks.find(t => t.brain);
  game.drainEvents();
  addScore(world, p, 1e9);
  addScore(world, bot, 1e9);
  const levelUps = game.drainEvents().filter(e => e.type === 'levelUp');
  assert.deepEqual(levelUps.map(e => e.id), [p.id]);
  const snap = game.snapshot().player;
  assert.equal(snap.level, MAX_LEVEL);
  assert.equal(snap.nextLevelScore, null);
  assert.equal(snap.points, TOTAL_SKILL_POINTS);
  assert.equal(bot.level, MAX_LEVEL);
  assert.equal(bot.spent, TOTAL_SKILL_POINTS, 'a bot spends its points at once');
});

// --- shapes ----------------------------------------------------------------------------------------------------------------

test('a broken shape comes back 1.5-5.5 seconds later, of the same kind', () => {
  const { world } = quietGame(27);
  const rock = world.shapes.find(s => s.type === 'pentagon');
  rock.hp = -1;
  stepWorld(world, STEP);
  const pending = world.pendingShapes.find(q => q.type === 'pentagon');
  assert.ok(pending);
  const wait = pending.at - world.time;
  assert.ok(wait >= 1.5 - STEP && wait <= 5.5, `back in ${wait.toFixed(2)} s`);
  while (world.time < pending.at + STEP) stepWorld(world, STEP);
  assert.equal(world.pendingShapes.includes(pending), false);
  assert.ok(world.shapes.some(s => s.type === 'pentagon' && s.bornAt >= pending.at && s.bornAt <= pending.at + STEP + 1e-9));
});

test('most pentagons gather in the middle of the arena, and no shape is born in a wall', () => {
  let inMiddle = 0, all = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const world = createWorld({ seed, bots: 0 });
    const W = world.maze.width, D = world.maze.depth;
    for (const s of world.shapes) {
      assert.equal(solidAt(world.maze, s.x, s.z), false);
      if (s.type !== 'pentagon') continue;
      all++;
      if (Math.abs(s.x - W / 2) <= 0.16 * W && Math.abs(s.z - D / 2) <= 0.16 * D) inMiddle++;
    }
  }
  assert.equal(all, 6 * SHAPE_COUNTS.pentagon);
  assert.ok(inMiddle / all >= 0.45, `${inMiddle} of ${all} pentagons in the middle tenth of the arena`);
});

// --- chat ------------------------------------------------------------------------------------------------------------------

test('chat: cleaned and cut to 80 characters, a bot answers a greeting, and the log keeps the last 40 lines', () => {
  const game = createGame({ seed: 28, bots: 4 });
  const world = game.world;
  assert.equal(game.input(0, { type: 'chat', text: 'hello bots' }), true, 'a spectator may chat too');
  assert.equal(world.chat.at(-1).name, 'Spectator');
  for (let i = 0; i < 60 * 3; i++) game.update(STEP);
  const answer = world.chat.find(line => !line.isPlayer);
  assert.ok(answer && BOT_LINES.hello.includes(answer.text), 'a bot said hello back');
  assert.ok(world.byId.get(answer.id)?.brain, 'from a bot');
  game.input(0, { type: 'chat', text: 'x'.repeat(200) });
  assert.equal(world.chat.at(-1).text.length, CHAT_MAX);
  game.input(0, { type: 'chat', text: 'a\u0007b\u0000c' });
  assert.equal(world.chat.at(-1).text, 'abc');
  for (let i = 0; i < 50; i++) game.input(0, { type: 'chat', text: `line ${i}` });
  assert.equal(world.chat.length, 40);
  assert.equal(world.chat.at(-1).text, 'line 49');
});

// --- the game package --------------------------------------------------------------------------------------------------

test('update: fixed steps, a quarter second at most, eight steps a call at most, and nothing for a bad dt', () => {
  const game = createGame({ seed: 29, bots: 0 });
  assert.equal(game.update(2.5 * STEP), 2);
  assert.ok(Math.abs(game.alpha - 0.5) < 1e-6, 'half way to the next step');
  assert.equal(game.update(1), 8, 'a long pause is not caught up');
  assert.equal(game.alpha, 0);
  assert.equal(game.update(NaN), 0);
  assert.equal(game.update(-1), 0);
  assert.equal(game.world.steps, 10);
});

test('options and intents: bots and seeds are checked, nothing works before spawning, release lets go', () => {
  assert.equal(createGame({ seed: 1, bots: 99 }).world.tanks.length, 30);
  assert.equal(createGame({ seed: 1, bots: -3 }).world.tanks.length, 0);
  assert.equal(createGame({ seed: 1, bots: 2.5 }).world.tanks.length, 19);
  assert.equal(createGame({ seed: 'abc', bots: 0 }).world.seed, 20261216);
  const game = createGame({ seed: 30, bots: 3 });
  for (const intent of [{ type: 'move', x: 1, z: 0 }, { type: 'aim', x: 1, z: 1 }, { type: 'fire', down: true }, { type: 'autofire' },
    { type: 'ability' }, { type: 'stat', index: 0 }, { type: 'upgrade', classId: 'twin' }]) {
    assert.equal(game.input(0, intent), false, `${intent.type} before spawning`);
  }
  assert.equal(game.snapshot().phase, 'menu');
  assert.equal(game.snapshot().playing, 3);
  game.input(0, { type: 'spawn', name: 'Pat' });
  assert.equal(game.snapshot().playing, 4);
  game.input(0, { type: 'move', x: -1, z: 1 });
  game.input(0, { type: 'fire', down: true });
  game.release();
  const p = game.world.player;
  assert.deepEqual([p.input.mx, p.input.mz, p.input.fire], [0, 0, false]);
  assert.ok(game.drainEvents().some(e => e.type === 'spawn' && e.player));
  assert.deepEqual(game.drainEvents(), [], 'events are handed over once');
  const snap = game.snapshot();
  assert.equal(snap.player.rank, 1 + game.world.tanks.filter(t => t.alive && t.score > p.score).length);
  assert.equal(snap.topScore, snap.leaderboard[0].score);
});

// --- bots ----------------------------------------------------------------------------------------------------------------

test('bot brains, start scores and names stay in their ranges', () => {
  const rng = createRng(31);
  for (let i = 0; i < 300; i++) {
    const brain = createBrain(rng);
    assert.ok(brain.aggression >= 0.15 && brain.aggression <= 0.75);
    assert.ok(brain.skill >= 0.35 && brain.skill <= 0.95);
    const first = botStartScore(rng, true), later = botStartScore(rng, false);
    assert.ok(first >= 0 && first < 22000 + 140000);
    assert.ok(later >= 0 && later < 42000, 'a respawned bot is never a top veteran');
  }
  const world = createWorld({ seed: 31, bots: 30 });
  assert.equal(new Set(world.tanks.map(t => t.name)).size, 30, 'thirty bots, thirty names');
  const full = { tanks: BOT_NAMES.map(name => ({ name })), rng: createRng(1) };
  const extra = pickBotName(full);
  assert.match(extra, / \d+$/);
  assert.ok(BOT_NAMES.includes(extra.replace(/ \d+$/, '')));
});

test('a bot levelling up takes a class its build likes and spends every point within its caps; a rammer waits to be a Smasher', () => {
  const zero = () => Object.fromEntries(STAT_KEYS.map(k => [k, 0]));
  const world = createWorld({ seed: 32, bots: 2 });
  const [bot, rammer] = world.tanks;
  bot.brain.build = 'gunner';
  Object.assign(bot, { classId: 'basic', stats: zero(), spent: 0, level: 15 });
  refresh(bot);
  botLevelUp(world, bot, OPS);
  assert.ok(['twin', 'machineGun'].includes(bot.classId), `chose ${bot.classId}`);
  assert.equal(bot.spent, skillPointsForLevel(15));
  bot.level = MAX_LEVEL;
  refresh(bot);
  botLevelUp(world, bot, OPS);
  assert.equal(CLASSES[bot.classId].tier, 3, `a tier-3 class at 45: ${bot.classId}`);
  assert.equal(bot.spent, TOTAL_SKILL_POINTS);
  for (const key of STAT_KEYS) assert.ok(bot.stats[key] <= MAX_STAT);
  assert.ok(bot.stats.reload >= bot.stats.bodyDamage, 'a gunner puts reload before body damage');

  rammer.brain.build = 'rammer';
  Object.assign(rammer, { classId: 'basic', stats: zero(), spent: 0, level: 20 });
  refresh(rammer);
  botLevelUp(world, rammer, OPS);
  assert.equal(rammer.classId, 'basic', 'a rammer stays a basic tank past 15, waiting for the Smasher');
  assert.equal(rammer.spent, skillPointsForLevel(20));
  rammer.level = 30; refresh(rammer); botLevelUp(world, rammer, OPS);
  assert.equal(rammer.classId, 'smasher');
  assert.equal(preferredRange(rammer), 0, 'it rams');
  rammer.level = MAX_LEVEL; refresh(rammer); botLevelUp(world, rammer, OPS);
  assert.ok(['spike', 'megaSmasher'].includes(rammer.classId), rammer.classId);
  assert.equal(rammer.spent, TOTAL_SKILL_POINTS);
  for (const key of ['bulletSpeed', 'bulletPen', 'bulletDamage', 'reload']) assert.equal(rammer.stats[key], 0, `no ${key} on a smasher`);
  for (const key of STAT_KEYS) assert.ok(rammer.stats[key] <= statCap(rammer.classId, key));
  assert.ok(STAT_KEYS.some(k => rammer.stats[k] > MAX_STAT), 'the Smasher line takes more than seven in a stat');
});

test('bots answer greetings, gg, teams and questions in kind, and nobody answers in an empty arena', () => {
  const world = createWorld({ seed: 33, bots: 2 });
  for (const [text, pool] of [['Hello there', 'hello'], ['gg all', 'gg'], ['want to team?', 'team'], ['where are the pentagons?', 'question']]) {
    const reply = botReply(world, text);
    assert.ok(BOT_LINES[pool].includes(reply.text), `"${text}" -> "${reply.text}"`);
    assert.ok(world.byId.get(reply.id)?.alive);
    assert.ok(reply.at >= world.time + 0.8 && reply.at <= world.time + 2.4);
  }
  assert.equal(botReply(createWorld({ seed: 33, bots: 0 }), 'hi'), null);
});

test('a bot shot by the player fights back, aiming at it', () => {
  const { world, p } = corridor(34, 1);
  const bot = world.tanks.find(t => t.brain);
  put(bot, p.x + 9, p.z);
  bot.invulnUntil = 0; bot.hp = bot.maxHp;
  p.maxHp = p.hp = 1e6;
  let fired = false;
  for (let i = 0; i < 90; i++) {
    bot.lastAttacker = p.id; bot.lastAttackAt = world.time;
    stepWorld(world, STEP);
    fired ||= bot.input.fire;
  }
  assert.equal(bot.brain.mode, 'fight');
  assert.equal(bot.brain.enemy, p);
  assert.ok(fired, 'it pulled the trigger');
  const aim = Math.atan2(bot.input.az - bot.z, bot.input.ax - bot.x), toward = Math.atan2(p.z - bot.z, p.x - bot.x);
  assert.ok(Math.abs(Math.atan2(Math.sin(aim - toward), Math.cos(aim - toward))) < 0.5, 'aimed at the player');
});

test('a bot leaves a tank under its spawn shield alone', () => {
  const { world, p } = corridor(35, 1);
  const bot = world.tanks.find(t => t.brain);
  put(bot, p.x + 9, p.z);
  bot.invulnUntil = 0;
  p.invulnUntil = world.time + 100;
  for (let i = 0; i < 120; i++) {
    stepWorld(world, STEP);
    assert.notEqual(bot.brain.mode, 'fight');
  }
});

test('a badly hurt bot runs from a much stronger tank', () => {
  const { world, p } = corridor(36, 1);
  const bot = world.tanks.find(t => t.brain);
  become(world, p, 40, []);
  put(bot, p.x + 6, p.z);
  bot.level = 5; refresh(bot);
  // Just hit, so its fast out-of-combat regeneration has not started.
  bot.invulnUntil = 0; bot.hp = bot.maxHp * 0.2; bot.lastDamageAt = world.time;
  for (let i = 0; i < 60; i++) stepWorld(world, STEP);
  assert.ok(bot.hp < 0.3 * bot.maxHp);
  assert.equal(bot.brain.mode, 'flee');
  assert.ok(Math.hypot(bot.x - p.x, bot.z - p.z) > 6.5, 'and got further away');
});

test('a lone bot finds its way round the walls to a square it cannot see, and breaks it', () => {
  const world = createWorld({ seed: 37, bots: 1 });
  const bot = world.tanks[0], maze = world.maze;
  world.shapes.length = 0;
  let spot = null;
  for (const i of maze.open) {
    const x = (i % maze.cols + 0.5) * CELL, z = (Math.floor(i / maze.cols) + 0.5) * CELL;
    const d = Math.hypot(x - bot.x, z - bot.z);
    if (d > 14 && d < 26 && !lineOfSight(maze, bot.x, bot.z, x, z) && findPath(maze, bot.x, bot.z, x, z).length >= 5) { spot = { x, z }; break; }
  }
  assert.ok(spot, 'a hidden open cell, five cells or more away by the maze, to put the square in');
  const square = spawnShape(world, 'square');
  put(square, spot.x, spot.z);
  let broke = false, travelled = 0;
  for (let i = 0; i < 60 * 40 && !broke; i++) {
    const x = bot.x, z = bot.z;
    stepWorld(world, STEP);
    travelled += Math.hypot(bot.x - x, bot.z - z);
    broke = world.events.some(e => e.type === 'shapeDie' && e.by === bot.id);
    world.events.length = 0;
  }
  assert.ok(broke, 'the bot reached the square and broke it');
  assert.ok(travelled > 10, `it drove there (${travelled.toFixed(1)} blocks)`);
});

// --- the picture's pure parts -------------------------------------------------------------------------------------------

test('the arena blocks: a floor under everything, an outer wall three high, each wall cell filled to its height', () => {
  const maze = generateMaze({ cols: 10, rows: 8, seed: 4 });
  const blocks = arenaBlocks(maze);
  const at = new Map(blocks.map(([x, y, z, id]) => [`${x},${y},${z}`, id]));
  assert.equal(at.size, blocks.length, 'no voxel placed twice');
  const W = maze.width, D = maze.depth;
  let wallVoxels = 0;
  for (let i = 0; i < maze.solid.length; i++) if (maze.solid[i]) wallVoxels += CELL * CELL * maze.heights[i];
  const ringVoxels = ((W + 2 * RING) * (D + 2 * RING) - W * D) * 3;
  assert.equal(blocks.length, 2 * (W + 2 * BORDER) * (D + 2 * BORDER) + ringVoxels + wallVoxels);
  const floor = BLOCKS.SMOOTH_STONE ?? BLOCKS.STONE;
  for (let x = -BORDER; x < W + BORDER; x += 3) for (let z = -BORDER; z < D + BORDER; z += 3) {
    assert.equal(at.get(`${x},${FLOOR_Y},${z}`), floor);
    assert.equal(at.get(`${x},${FLOOR_Y - 1},${z}`), BLOCKS.STONE);
  }
  for (let cy = 0; cy < maze.rows; cy++) for (let cx = 0; cx < maze.cols; cx++) {
    const i = cy * maze.cols + cx, x = cx * CELL + 1, z = cy * CELL + 2;
    const h = maze.solid[i] ? maze.heights[i] : 0;
    for (let y = 1; y <= 4; y++) assert.equal(at.has(`${x},${FLOOR_Y + y},${z}`), y <= h, `cell ${cx},${cy} at height ${y}`);
  }
  for (let y = 1; y <= 3; y++) assert.ok(at.has(`-1,${FLOOR_Y + y},5`) && at.has(`${W + RING - 1},${FLOOR_Y + y},5`), 'the outer wall');
  assert.equal(at.has(`-1,${FLOOR_Y + 4},5`), false);
  assert.equal(at.has(`${-RING - 1},${FLOOR_Y + 1},5`), false, 'nothing standing beyond the outer wall');
  for (const id of at.values()) assert.ok(Number.isInteger(id));
});

test('wall blocks are mostly stone bricks, mixed with other stones, the same every time', () => {
  const stones = new Set([BLOCKS.STONE_BRICKS, BLOCKS.COBBLESTONE, BLOCKS.CHISELED_STONE_BRICKS, BLOCKS.CRACKED_STONE_BRICKS, BLOCKS.SMOOTH_STONE]
    .filter(id => id !== undefined));
  let bricks = 0;
  for (let i = 0; i < 2000; i++) {
    const x = i % 37, y = 1 + (i % 3), z = Math.floor(i / 37);
    const id = wallBlockAt(x, y, z);
    assert.equal(wallBlockAt(x, y, z), id);
    assert.ok(stones.has(id));
    if (id === (BLOCKS.STONE_BRICKS ?? BLOCKS.STONE)) bricks++;
  }
  assert.ok(bricks / 2000 > 0.36 && bricks / 2000 < 0.56, `${bricks} of 2000 are stone bricks`);
});

test('scores read 585, 97.6k, 911.4k and 1.2m, never rounded up into the next unit; times as 42s or 3m 5s', () => {
  assert.equal(formatScore(585), '585');
  assert.equal(formatScore(97649), '97.6k');
  assert.equal(formatScore(911449), '911.4k');
  assert.equal(formatScore(999999), '999.9k');
  assert.equal(formatScore(1234567), '1.2m');
  assert.equal(formatScore(-5), '0');
  assert.equal(formatScore(NaN), '0');
  assert.equal(formatTime(42.9), '42s');
  assert.equal(formatTime(185), '3m 5s');
  assert.equal(formatTime(-1), '0s');
});

test('the level-up banner names the level, the skill points it gave, an upgrade on offer and the top level', () => {
  const one = levelUpBanner({ from: 4, level: 5 }, 'basic', null, 10);
  assert.deepEqual(one, { at: 10, from: 4, level: 5, points: 1, upgrade: false, title: 'Level 5!', detail: '+1 skill point: press 1-8' });
  // The first square takes a new tank from level 1 to 4: three points in one banner.
  assert.equal(levelUpBanner({ from: 1, level: 4 }, 'basic').detail, '+3 skill points: press 1-8');
  const fifteen = levelUpBanner({ from: 14, level: 15 }, 'basic');
  assert.ok(fifteen.upgrade);
  assert.equal(fifteen.detail, 'Choose an upgrade (top left) · +1 skill point: press 1-8');
  // A class chosen at 15 is offered nothing until 30; a basic tank that waited is offered the Smasher at 30.
  assert.equal(levelUpBanner({ from: 15, level: 16 }, 'twin').upgrade, false);
  assert.equal(levelUpBanner({ from: 29, level: 30 }, 'twin').upgrade, true);
  assert.equal(levelUpBanner({ from: 29, level: 30 }, 'basic').upgrade, true);
  assert.equal(levelUpBanner({ from: 44, level: 45 }, 'quad').upgrade, true, 'a level-30 class upgrades again at 45');
  assert.equal(levelUpBanner({ from: 21, level: 22 }, 'triplet').upgrade, false, 'a tier-3 class has nothing past it');
  assert.equal(upgradeReached('basic', 4, 14), false);
  assert.equal(upgradeReached('basic', 4, 16), true, 'a jump over 15 still offers the upgrade');
  assert.equal(upgradeReached('nonsense', 1, 45), false);
  // Past 28 only every third level gives a point: level 29 says nothing but its number.
  const plain = levelUpBanner({ from: 28, level: 29 }, 'quad');
  assert.equal(plain.points, 0);
  assert.equal(plain.detail, '');
  assert.equal(plain.title, 'Level 29!');
  assert.equal(levelUpBanner({ from: 44, level: MAX_LEVEL }, 'octo').detail, '+1 skill point: press 1-8 · Top level');
  assert.equal(levelUpBanner({ from: 44, level: MAX_LEVEL }, 'quad').detail, 'Choose an upgrade (top left) · +1 skill point: press 1-8 · Top level');
});

test('a level-up while the banner is up joins it and counts from its start; a later one, or one after a respawn, starts afresh', () => {
  const first = levelUpBanner({ from: 1, level: 4 }, 'basic', null, 0);
  const joined = levelUpBanner({ from: 4, level: 5 }, 'basic', first, BANNER_SECONDS - 0.01);
  assert.equal(joined.from, 1);
  assert.equal(joined.points, 4);
  assert.equal(joined.title, 'Level 5!');
  assert.equal(joined.at, BANNER_SECONDS - 0.01, 'the joined banner is up for its whole time again');
  const later = levelUpBanner({ from: 5, level: 6 }, 'basic', joined, joined.at + BANNER_SECONDS);
  assert.equal(later.from, 5);
  assert.equal(later.points, 1);
  // Destroyed at 30 and back at 15: the next level-up does not carry on from the old banner.
  const before = levelUpBanner({ from: 29, level: 30 }, 'quad', null, 100);
  const afterRespawn = levelUpBanner({ from: 15, level: 16 }, 'basic', before, 101);
  assert.equal(afterRespawn.from, 15);
  assert.equal(afterRespawn.points, 1);
  // A jump over 15 that joins a banner from below it offers the upgrade.
  const fourteen = levelUpBanner({ from: 13, level: 14 }, 'basic', null, 0);
  assert.ok(levelUpBanner({ from: 14, level: 16 }, 'basic', fourteen, 1).upgrade);
});

test('playing a match: every level is announced, in order, and the banners say what the HUD then shows', () => {
  const { game, world, p } = quietGame(7);
  game.drainEvents();
  let banner = null, lastLevel = 1, sawUpgrade = false;
  const shown = []; // the banners as the player sees them: a joined one replaces the one it joined
  for (let i = 0; i < 120 / STEP && p.level < 16; i++) {
    // Aim at the nearest shape in sight and fire, driving closer when it is far; wander when none is in sight.
    let best = null, bd = Infinity;
    for (const s of world.shapes) {
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      if (d < bd && d < 18 && lineOfSight(world.maze, p.x, p.z, s.x, s.z)) { bd = d; best = s; }
    }
    if (best) {
      game.input(0, { type: 'aim', x: best.x, z: best.z });
      game.input(0, bd > 4 ? { type: 'move', x: (best.x - p.x) / bd, z: (best.z - p.z) / bd } : { type: 'move', x: 0, z: 0 });
    } else game.input(0, { type: 'move', x: Math.cos(i / 200), z: Math.sin(i / 200) });
    game.input(0, { type: 'fire', down: Boolean(best) });
    game.update(STEP);
    let levelled = false;
    for (const e of game.drainEvents()) {
      if (e.type !== 'levelUp') continue;
      assert.equal(e.from, lastLevel, 'no level is skipped without a level-up');
      assert.ok(e.level > e.from);
      lastLevel = e.level;
      banner = levelUpBanner(e, p.classId, banner, world.time);
      if (banner.from === e.from) shown.push(banner); else shown[shown.length - 1] = banner;
      levelled = true;
    }
    if (!levelled) continue;
    const hud = game.snapshot().player;
    assert.equal(banner.title, `Level ${hud.level}!`, 'the banner names the level the HUD shows');
    if (banner.upgrade) {
      sawUpgrade = true;
      assert.deepEqual(hud.upgrades, ['twin', 'sniper', 'machineGun', 'flankGuard'], 'an offered upgrade is on the cards');
    }
  }
  assert.ok(p.alive);
  assert.ok(p.level >= 16, `the player reached level ${p.level} in 120 s`);
  assert.ok(sawUpgrade, 'level 15 was announced with its upgrade');
  const hud = game.snapshot().player;
  assert.equal(shown.reduce((sum, b) => sum + b.points, 0), hud.points, 'the banners counted every point the HUD offers');
  assert.equal(hud.points, skillPointsForLevel(hud.level), 'nothing was spent, so every point is still there');
  assert.ok(hud.levelScore <= hud.score && hud.score < hud.nextLevelScore, 'the level bar is part-way between its two levels');
  assert.ok(shown.some(b => b.from < b.level - 1), 'a quick run of levels showed as one banner');
});

// --- the havre.io tree: auto turrets, pellets, the Smasher line, hybrids ---------------------------------------------

test('auto turrets find a shape in range on their own, turn to it and fire without the trigger, but not under the spawn shield', () => {
  const { world, p } = corridor(40);
  become(world, p, 30, ['flankGuard', 'auto3']);
  const square = spawnShape(world, 'square');
  put(square, p.x + 6, p.z);
  square.drift = 0; square.hp = square.maxHp = 1e6; // it stays put and unbroken, a target to watch
  const autos = CLASSES.auto3.barrels.map((b, i) => i);
  const fired = [];
  for (let i = 0; i < 60; i++) {
    stepWorld(world, STEP);
    for (const e of world.events) if (e.type === 'shoot' && e.id === p.id) fired.push(e);
    world.events.length = 0;
    put(square, p.x + 6, p.z);
  }
  assert.equal(p.input.fire || p.input.autofire, false);
  assert.ok(fired.length >= 3, `${fired.length} shots in a second with the trigger up`);
  assert.deepEqual([...new Set(fired.map(e => e.barrel))].sort(), autos, 'all three turrets turned round and fired');
  for (const e of fired.slice(-3)) {
    const at = autoMount(p, CLASSES.auto3.barrels[e.barrel]);
    const want = Math.atan2(square.z - at.z, square.x - at.x);
    assert.ok(Math.abs(Math.atan2(Math.sin(e.angle - want), Math.cos(e.angle - want))) < 0.2, 'aimed at the square');
    assert.ok(Math.abs(Math.hypot(at.x - p.x, at.z - p.z) - CLASSES.auto3.barrels[e.barrel].mount * p.r / 0.82) < 1e-9, 'from a turret on the hull');
  }
  p.invulnUntil = world.time + 5;
  assert.equal(shotsIn(world, p, 1), 0, 'they hold fire under the spawn shield');
  p.invulnUntil = 0;
  square.x = p.x + AUTO_RANGE + 3; square.px = square.x;
  for (let i = 0; i < 20; i++) stepWorld(world, STEP);
  world.shapes = world.shapes.filter(s => s === square);
  assert.equal(shotsIn(world, p, 1), 0, 'nothing in range, nothing fired');
  p.input.fire = true; p.input.ax = p.x; p.input.az = p.z + 8;
  assert.ok(shotsIn(world, p, 1) >= 2, 'with the trigger held and no target, they fire at the cursor');
  assert.ok(p.autoAim.every(a => Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.6), 'turned towards it');
});

test('a shotgun fires six pellets a shot, spread across its barrel\'s mouth', () => {
  const { world, p } = corridor(41);
  become(world, p, 30, ['machineGun', 'shotgun']);
  world.events.length = 0;
  const before = world.bullets.length;
  shoot(world, p, 0, false);
  const pellets = world.bullets.slice(before);
  assert.equal(pellets.length, 6);
  assert.equal(world.events.filter(e => e.type === 'shoot').length, 1, 'one bang');
  const angles = pellets.map(b => Math.atan2(b.vz, b.vx));
  assert.ok(Math.max(...angles) - Math.min(...angles) > 0.05, 'spread out');
  for (const a of angles) assert.ok(Math.abs(a) <= CLASSES.shotgun.barrels[0].spread + 1e-9);
});

test('the Smasher: chosen by waiting to 30, its gun points given back, ten points in the rest, nothing to fire', () => {
  const { world, p, game } = corridor(42);
  become(world, p, 30, []);
  for (let i = 0; i < 5; i++) spendStat(world, p, 'reload');
  for (let i = 0; i < 7; i++) spendStat(world, p, 'bodyDamage');
  assert.equal(spendStat(world, p, 'bodyDamage'), false, 'seven is the most for a basic tank');
  assert.equal(p.spent, 12);
  assert.equal(game.input(0, { type: 'upgrade', classId: 'smasher' }), true);
  assert.equal(p.stats.reload, 0, 'its reload points came back');
  assert.equal(p.spent, 7);
  const hud = game.snapshot().player;
  assert.equal(hud.points, skillPointsForLevel(30) - 7);
  assert.deepEqual(hud.caps, [10, 10, 10, 0, 0, 0, 0, 10], 'the stat bars show ten, or nothing for the guns');
  for (let i = 0; i < 3; i++) assert.equal(spendStat(world, p, 'bodyDamage'), true);
  assert.equal(spendStat(world, p, 'bodyDamage'), false, 'ten is the most');
  assert.equal(spendStat(world, p, 'bulletDamage'), false, 'no gun stats');
  assert.equal(MAX_CAP, 10);
  assert.ok(p.s.bodyDamage > 1.5 * tankStats(30, { bodyDamage: 7 }).bodyDamage, 'it hits far harder by ramming');
  p.input.fire = true;
  assert.equal(shotsIn(world, p, 1), 0, 'nothing to fire');
  assert.equal(useAbility(world, p), true, 'it dashes');
});

test('a hybrid fires its destroyer gun and keeps drones as strong as an overseer\'s', () => {
  const a = corridor(43), b = corridor(43);
  become(a.world, a.p, 45, ['machineGun', 'destroyer', 'hybrid']);
  become(b.world, b.p, 45, ['sniper', 'overseer']);
  for (let i = 0; i < 60 * 6; i++) { stepWorld(a.world, STEP); stepWorld(b.world, STEP); }
  const da = a.world.drones.find(d => d.owner === a.p.id), db = b.world.drones.find(d => d.owner === b.p.id);
  assert.ok(da && db, 'both keep drones');
  assert.equal(da.dmg, db.dmg, 'the destroyer gun does not make the drones stronger');
  assert.equal(da.maxHp, db.maxHp);
  assert.ok(droneCount(a.world, a.p) <= CLASSES.hybrid.drones);
  a.p.input.fire = true;
  assert.ok(shotsIn(a.world, a.p, 2) >= 1, 'the destroyer gun fires');
});

test('every class plays: a match of bots spread over the whole tree runs without a body in a wall, a NaN or a stuck turret', () => {
  const world = createWorld({ seed: 44, bots: CLASS_IDS.length });
  world.tanks.forEach((t, i) => {
    const id = CLASS_IDS[i];
    Object.assign(t, { classId: id, level: unlockLevel(id), score: scoreForLevel(unlockLevel(id)), stats: Object.fromEntries(STAT_KEYS.map(k => [k, 0])), spent: 0 });
    t.brain.build = 'balanced';
    refresh(t);
    t.hp = t.maxHp;
  });
  const probe = { x: 0, z: 0 };
  const shotBy = new Set();
  for (let i = 0; i < 60 * 20; i++) {
    stepWorld(world, STEP);
    for (const e of world.events) if (e.type === 'shoot') shotBy.add(world.byId.get(e.id)?.classId);
    world.events.length = 0;
    for (const t of world.tanks) {
      if (!t.alive) continue;
      assert.ok(Number.isFinite(t.x) && Number.isFinite(t.z) && Number.isFinite(t.hp), `${t.classId} has numbers`);
      probe.x = t.x; probe.z = t.z;
      assert.equal(collideCircle(world.maze, probe, t.r - 0.02), null, `${t.classId} (r ${t.r.toFixed(2)}) is out of the walls`);
      for (const a of t.autoAim) assert.ok(a === undefined || Number.isFinite(a));
    }
  }
  const guns = CLASS_IDS.filter(id => CLASSES[id].barrels.some(b => b.kind === 'gun' || b.kind === 'auto'));
  const silent = guns.filter(id => !shotBy.has(id));
  assert.ok(silent.length <= 4, `classes that never fired in 20 s: ${silent.join(', ')}`);
});

test('a tank pushed against a wall by another is out of it by the end of the step, and so is one that grows there', () => {
  const { world, p } = quietGame(45, 1);
  const bot = world.tanks.find(t => t.brain);
  bot.brain = null; bot.invulnUntil = 0;
  world.shapes.length = 0; world.pendingShapes.length = 0; world.drones.length = 0; world.bullets.length = 0;
  world.maze = drawnMaze(['######', '#....#', '#....#', '######']);
  const inWall = t => { const probe = { x: t.x, z: t.z }; return collideCircle(world.maze, probe, t.r - 1e-6) !== null; };
  // The player against the top wall; the bot overlapping it from below, pushing it in.
  put(p, 12, CELL + p.r);
  put(bot, 12, p.z + p.r + bot.r - 0.6);
  stepWorld(world, STEP);
  assert.equal(inWall(p), false, 'pushed back out of the wall');
  assert.ok(Math.hypot(bot.x - p.x, bot.z - p.z) > p.r + bot.r - 0.6, 'the push went into the other tank');
  // Sixteen levels at once against the wall: 16% bigger, still out of it.
  put(bot, 12, 3 * CELL - bot.r);
  put(p, 12, CELL + p.r);
  addScore(world, p, scoreForLevel(45) - p.score);
  assert.equal(p.level, MAX_LEVEL);
  assert.equal(inWall(p), false, 'grown out of the wall face, not into it');
});
