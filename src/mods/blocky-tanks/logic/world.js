// Blocky Tanks' rules: one match in a stone maze. Tanks (the player's and the bots'), shapes, bullets and drones are
// circles on the floor plane (x, z in blocks), stepped at a fixed 60 Hz from the `dt` the engine supplies. Every
// random draw comes from the match's seeded source, so a seed and a list of inputs replay the same match.
//
// Combat: whenever two bodies of different owners touch, each takes the other's contact damage (a bullet's or a
// drone's damage, a tank's body damage, a shape's body damage), at most once every HIT_COOLDOWN seconds per pair.
// A bullet's health is its penetration: it keeps going through what it beats and dies on what it does not, and on
// any wall. The last tank to hurt a shape or a tank is credited with it.
//
// Pure: no engine, no DOM. The view reads `world` directly to draw it and sends intents through server/game.js.

import { createRng } from './rng.js';
import { generateMaze, collideCircle, randomOpenPoint, lineOfSight } from './maze.js';
import { CLASSES, ABILITIES, STAT_KEYS, MAX_LEVEL, BASE_RADIUS, tankStats, levelForScore, scoreForLevel,
  skillPointsForLevel, upgradeOptions, statCap, respawnLevel } from './tanks.js';
import { createBrain, updateBot, botLevelUp, botStartScore, pickBotName, botMood, botReply, BOT_LINES } from './bots.js';

export const STEP = 1 / 60;
export const HIT_COOLDOWN = 0.1;
export const SPAWN_SHIELD = 3;
const ACCEL = 6, RECOIL = 0.9, KNOCK = 1.4, DASH_SPEED = 22, BUCKET = 4;
/** How far an auto turret looks for a target, in blocks; how fast it turns, in radians a second. */
export const AUTO_RANGE = 10;
const AUTO_TURN = 9;

/** The shapes. `xp` is the score each is worth, as havre.io lists it (square 10, triangle 25, pentagon 130). */
export const SHAPES = Object.freeze({
  square: Object.freeze({ hp: 10, body: 4, xp: 10, radius: 0.55, mass: 1 }),
  triangle: Object.freeze({ hp: 30, body: 6, xp: 25, radius: 0.62, mass: 1.6 }),
  pentagon: Object.freeze({ hp: 100, body: 10, xp: 130, radius: 0.95, mass: 4 }),
});
/** havre.io: "Scores will be multiplied four times when players are below level 45" - a shape pays this much more. */
export const SHAPE_XP_BOOST = 4;
/** The score a shape pays a tank of `level`. */
export const shapeXp = (shape, level) => shape.xp * (level < MAX_LEVEL ? SHAPE_XP_BOOST : 1);
export const SHAPE_COUNTS = Object.freeze({ square: 72, triangle: 28, pentagon: 12 });
export const TANK_COLORS = Object.freeze({ blue: 0x1ea7e8, red: 0xe5403f, orange: 0xf28d2b, purple: 0x9b55e2 });
export const BOT_COLORS = Object.freeze(['red', 'orange', 'purple']);
export const PLAYER_COLOR = 'blue';
export const NAME_MAX = 16;
export const CHAT_MAX = 80;

const blankStats = () => Object.fromEntries(STAT_KEYS.map(key => [key, 0]));
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** What a bot may call while it thinks; the same doors the player's intents go through. */
const OPS = Object.freeze({
  spendStat: (world, tank, key) => spendStat(world, tank, key),
  chooseUpgrade: (world, tank, classId) => chooseUpgrade(world, tank, classId),
  say: (world, tank, text) => say(world, tank, text),
});

function emit(world, event) {
  world.events.push(event);
  // Nobody draining (a headless run): keep the newest.
  if (world.events.length > 4000) world.events.splice(0, 2000);
}

export function createWorld({ seed = 20261216, bots = 19, cols = 28, rows = 28 } = {}) {
  const rng = createRng(seed);
  const maze = generateMaze({ cols, rows, seed });
  const world = {
    seed, rng, maze, time: 0, steps: 0,
    tanks: [], byId: new Map(), shapes: [], bullets: [], drones: [],
    events: [], chat: [], hits: new Map(), nextId: 1,
    player: null, death: null, pendingShapes: [], replies: [], chatClock: 12 + rng.next() * 12,
    scratch: [], grid: null, probe: { x: 0, z: 0 },
  };
  for (const type of Object.keys(SHAPE_COUNTS)) for (let i = 0; i < SHAPE_COUNTS[type]; i++) spawnShape(world, type);
  for (let i = 0; i < bots; i++) addBot(world);
  return world;
}

// --- shapes ----------------------------------------------------------------------------------------------------

function blockedFor(maze, x, z, r) {
  return collideCircle(maze, { x, z }, r) !== null;
}

function nearTank(world, x, z, distance) {
  for (const t of world.tanks) if (t.alive && Math.hypot(t.x - x, t.z - z) < distance) return true;
  return false;
}

export function spawnShape(world, type) {
  const def = SHAPES[type], rng = world.rng, maze = world.maze;
  let at = null;
  for (let attempt = 0; attempt < 10 && !at; attempt++) {
    let p;
    if (type === 'pentagon' && rng.next() < 0.6) {
      // The pentagon nest: the open middle of the arena.
      const span = maze.width * 0.16;
      p = { x: maze.width / 2 + rng.range(-span, span), z: maze.depth / 2 + rng.range(-span, span) };
      if (blockedFor(maze, p.x, p.z, def.radius + 0.1)) continue;
    } else p = randomOpenPoint(maze, rng, 1);
    if (!nearTank(world, p.x, p.z, 5)) at = p;
  }
  at ??= randomOpenPoint(maze, rng, 1);
  const shape = {
    id: world.nextId++, kind: 'shape', type, x: at.x, z: at.z, px: at.x, pz: at.z, vx: 0, vz: 0,
    r: def.radius, hp: def.hp, maxHp: def.hp, body: def.body, xp: def.xp, mass: def.mass,
    angle: rng.next() * Math.PI * 2, spin: (rng.next() - 0.5) * 0.9, drift: rng.next() * Math.PI * 2,
    flashAt: -10, lastAttacker: null, bornAt: world.time,
  };
  world.shapes.push(shape);
  return shape;
}

// --- tanks -----------------------------------------------------------------------------------------------------

/** Recompute what a tank can do after a level, a stat point or a class change. Gains in health are kept. */
export function refresh(tank) {
  const before = tank.maxHp;
  tank.s = tankStats(tank.level, tank.stats, CLASSES[tank.classId]);
  tank.maxHp = tank.s.maxHealth;
  tank.r = tank.s.radius;
  tank.mass = 3 * (tank.r / BASE_RADIUS) ** 2;
  if (tank.alive) tank.hp = Math.min(tank.maxHp, tank.hp + Math.max(0, tank.maxHp - before));
}

function makeTank(world, { name, color, isPlayer = false }) {
  const tank = {
    id: world.nextId++, kind: 'tank', name, color, isPlayer, alive: false,
    x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0, r: BASE_RADIUS, hp: 0, maxHp: 1, mass: 3,
    level: 1, score: 0, classId: 'basic', stats: blankStats(), spent: 0, s: null,
    aim: 0, input: { mx: 0, mz: 0, ax: 0, az: 0, fire: false, autofire: false, ability: false },
    cools: [], firedAt: [], firing: false, abilityCd: 0, abilityTime: 0, dashUntil: -10, droneTimer: 0, droneSide: 0,
    autoAim: [], autoTarget: null, autoRetarget: 0, invulnUntil: 0, lastDamageAt: -100, lastAttacker: null, lastAttackAt: -100, lastHurtBy: null,
    kills: 0, spawnedAt: 0, diedAt: 0, respawnAt: 0, brain: null, flashAt: -10,
  };
  world.tanks.push(tank);
  world.byId.set(tank.id, tank);
  refresh(tank);
  return tank;
}

/** Start a tank over from `score`: its level from the score, no points spent, the basic class. */
function setScore(tank, score) {
  tank.score = Math.max(0, Math.floor(score));
  tank.level = Math.min(MAX_LEVEL, levelForScore(tank.score));
  tank.stats = blankStats();
  tank.spent = 0;
  tank.classId = 'basic';
  tank.maxHp = 0;
  refresh(tank);
}

/** Put a tank down at the open point furthest from every other tank, at full health, shielded for a moment. */
function placeTank(world, tank, shield) {
  let best = null, bestDistance = -1;
  for (let i = 0; i < 24; i++) {
    const p = randomOpenPoint(world.maze, world.rng, 1.25);
    let nearest = Infinity;
    for (const other of world.tanks) if (other.alive && other !== tank) nearest = Math.min(nearest, Math.hypot(other.x - p.x, other.z - p.z));
    if (nearest > bestDistance) { bestDistance = nearest; best = p; }
  }
  Object.assign(tank, {
    alive: true, x: best.x, z: best.z, px: best.x, pz: best.z, vx: 0, vz: 0, hp: tank.maxHp,
    cools: [], firedAt: [], firing: false, abilityCd: 0, abilityTime: 0, dashUntil: -10, droneTimer: 0.5,
    autoAim: [], autoTarget: null, autoRetarget: 0, invulnUntil: world.time + shield, lastDamageAt: -100, lastAttacker: null, lastAttackAt: -100, lastHurtBy: null,
    spawnedAt: world.time, flashAt: -10,
  });
  tank.input.ax = tank.x + 5; tank.input.az = tank.z;
  tank.aim = 0;
  emit(world, { type: 'spawn', id: tank.id, x: tank.x, z: tank.z, color: tank.color, player: tank.isPlayer });
}

function addBot(world) {
  const tank = makeTank(world, { name: pickBotName(world), color: world.rng.pick(BOT_COLORS) });
  tank.brain = createBrain(world.rng);
  spawnBot(world, tank, true);
  return tank;
}

function spawnBot(world, tank, first) {
  setScore(tank, botStartScore(world.rng, first));
  placeTank(world, tank, 2);
  botLevelUp(world, tank, OPS);
  wallStop(world.maze, tank); // its class may be a bigger one (a Mega Smasher)
  tank.px = tank.x; tank.pz = tank.z;
}

export const cleanName = name => String(name ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, NAME_MAX).trim() || 'Unnamed';

/**
 * Spawn (or respawn) the player. A respawn starts at the score of respawnLevel(the level it fell at), as havre.io
 * does: one level down, and at most 3.28 x its square root (level 10 comes back at 9, 30 at 17, 45 at 22).
 */
export function spawnPlayer(world, name) {
  let player = world.player;
  if (player?.alive) return false;
  const startScore = player ? scoreForLevel(respawnLevel(player.level)) : 0;
  if (!player) {
    player = makeTank(world, { name: cleanName(name), color: PLAYER_COLOR, isPlayer: true });
    world.player = player;
  }
  player.name = cleanName(name);
  setScore(player, startScore);
  player.kills = 0;
  Object.assign(player.input, { mx: 0, mz: 0, fire: false, ability: false });
  placeTank(world, player, SPAWN_SHIELD);
  world.death = null;
  return true;
}

export function availablePoints(tank) {
  return tank ? skillPointsForLevel(tank.level) - tank.spent : 0;
}

/** Spend a skill point on a stat, by index (0-7) or key. */
export function spendStat(world, tank, which) {
  const key = typeof which === 'number' ? STAT_KEYS[which] : which;
  // Not while destroyed: a respawn starts the stats over, so a point spent then would be lost.
  if (!tank?.alive || !STAT_KEYS.includes(key)) return false;
  if (availablePoints(tank) <= 0 || tank.stats[key] >= statCap(CLASSES[tank.classId], key)) return false;
  tank.stats[key]++;
  tank.spent++;
  refresh(tank);
  if (tank.isPlayer) emit(world, { type: 'stat', key, value: tank.stats[key] });
  return true;
}

/**
 * Become one of the classes the tree offers at this level. Points over the new class's caps (a Smasher has no gun
 * stats) come back to be spent again.
 */
export function chooseUpgrade(world, tank, classId) {
  if (!tank?.alive || !upgradeOptions(tank.classId, tank.level).includes(classId)) return false;
  tank.classId = classId;
  for (const key of STAT_KEYS) {
    const over = tank.stats[key] - statCap(CLASSES[classId], key);
    if (over > 0) { tank.stats[key] -= over; tank.spent -= over; }
  }
  tank.cools = []; tank.firedAt = []; tank.firing = false;
  tank.autoAim = []; tank.autoTarget = null; tank.autoRetarget = 0;
  tank.abilityCd = Math.min(tank.abilityCd, 1); tank.abilityTime = 0;
  if (!CLASSES[classId].drones) for (const d of world.drones) if (d.owner === tank.id) d.hp = 0;
  refresh(tank);
  wallStop(world.maze, tank); // a Mega Smasher is bigger than the tank it was
  emit(world, { type: 'upgrade', id: tank.id, classId, player: tank.isPlayer, x: tank.x, z: tank.z, color: tank.color });
  return true;
}

export function addScore(world, tank, amount) {
  tank.score += amount;
  const level = Math.min(MAX_LEVEL, levelForScore(tank.score));
  if (level <= tank.level) return;
  const from = tank.level;
  tank.level = level;
  refresh(tank);
  if (tank.alive) wallStop(world.maze, tank); // 1% bigger a level: a kill can add sixteen levels against a wall
  if (tank.isPlayer) emit(world, { type: 'levelUp', id: tank.id, level, from });
  if (tank.brain) botLevelUp(world, tank, OPS);
}

const num = (value, fallback) => (Number.isFinite(value) ? value : fallback);

/** The player's held controls: a move direction, an aim point on the floor, the trigger. */
export function setPlayerInput(world, input) {
  const p = world.player;
  if (!p || !input) return;
  if ('mx' in input) p.input.mx = clamp(num(input.mx, 0), -1, 1);
  if ('mz' in input) p.input.mz = clamp(num(input.mz, 0), -1, 1);
  if ('ax' in input) p.input.ax = num(input.ax, p.input.ax);
  if ('az' in input) p.input.az = num(input.az, p.input.az);
  if ('fire' in input) p.input.fire = Boolean(input.fire);
}

// --- chat ------------------------------------------------------------------------------------------------------

export function say(world, tank, text) {
  const line = { id: tank.id, name: tank.name, text, color: tank.color, isPlayer: Boolean(tank.isPlayer), time: world.time };
  world.chat.push(line);
  if (world.chat.length > 40) world.chat.shift();
  emit(world, { type: 'chat', ...line });
  return line;
}

export function playerChat(world, text) {
  const clean = String(text ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, CHAT_MAX);
  if (!clean) return false;
  const speaker = world.player ?? { id: 0, name: 'Spectator', color: PLAYER_COLOR, isPlayer: true };
  say(world, speaker, clean);
  const reply = botReply(world, clean);
  if (reply) world.replies.push(reply);
  return true;
}

function chatter(world, dt) {
  world.chatClock -= dt;
  if (world.chatClock <= 0) {
    world.chatClock = 18 + world.rng.next() * 26;
    const bots = world.tanks.filter(t => t.alive && t.brain);
    if (bots.length) say(world, world.rng.pick(bots), world.rng.pick(BOT_LINES.idle));
  }
  if (!world.replies.length) return;
  let keep = 0;
  for (const reply of world.replies) {
    if (reply.at > world.time) { world.replies[keep++] = reply; continue; }
    const tank = world.byId.get(reply.id);
    if (tank) say(world, tank, reply.text);
  }
  world.replies.length = keep;
}

// --- one step --------------------------------------------------------------------------------------------------

export function stepWorld(world, dt = STEP) {
  world.time += dt;
  world.steps++;
  for (const list of [world.tanks, world.shapes, world.bullets, world.drones]) for (const e of list) { e.px = e.x; e.pz = e.z; }
  for (const tank of world.tanks) if (tank.alive && tank.brain) updateBot(world, tank, dt, OPS);
  for (const tank of world.tanks) if (tank.alive) updateTank(world, tank, dt);
  updateDrones(world, dt);
  updateShapes(world, dt);
  updateBullets(world, dt);
  collide(world);
  // Pushed apart by each other after their own wall check, big tanks (1% bigger a level) can end up in a wall of a
  // four-block corridor: out again before anything is drawn.
  for (const tank of world.tanks) if (tank.alive) wallStop(world.maze, tank);
  reap(world);
  respawn(world);
  chatter(world, dt);
  if (world.steps % 60 === 0) for (const [key, until] of world.hits) if (until <= world.time) world.hits.delete(key);
}

/** Keep a body out of the walls, and take away the part of its velocity that goes into them. */
function wallStop(maze, body, bounce = 1) {
  const n = collideCircle(maze, body, body.r);
  if (!n) return null;
  const vn = body.vx * n.x + body.vz * n.z;
  if (vn < 0) { body.vx -= vn * n.x * bounce; body.vz -= vn * n.z * bounce; }
  return n;
}

function updateTank(world, tank, dt) {
  const s = tank.s, input = tank.input;
  let mx = input.mx, mz = input.mz;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  // Momentum: the velocity eases towards the wanted one, so recoil, knockback and a dash carry and fade.
  const k = 1 - Math.exp(-ACCEL * dt);
  tank.vx += (mx * s.moveSpeed - tank.vx) * k;
  tank.vz += (mz * s.moveSpeed - tank.vz) * k;
  tank.x += tank.vx * dt;
  tank.z += tank.vz * dt;
  wallStop(world.maze, tank);
  const ax = input.ax - tank.x, az = input.az - tank.z;
  if (ax * ax + az * az > 0.01) tank.aim = Math.atan2(az, ax);

  if (tank.hp < tank.maxHp) {
    let rate = s.regenRate * tank.maxHp;
    if (world.time - tank.lastDamageAt > s.hyperDelay) rate += 0.1 * tank.maxHp;
    tank.hp = Math.min(tank.maxHp, tank.hp + rate * dt);
  }
  tank.abilityCd = Math.max(0, tank.abilityCd - dt);
  tank.abilityTime = Math.max(0, tank.abilityTime - dt);
  if (input.ability) { input.ability = false; useAbility(world, tank); }
  fireBarrels(world, tank, dt, Boolean(input.fire || input.autofire));
}

function fireBarrels(world, tank, dt, firing) {
  const cls = CLASSES[tank.classId], barrels = cls.barrels;
  if (tank.cools.length !== barrels.length) { tank.cools = barrels.map(() => 0); tank.firedAt = barrels.map(() => -10); }
  const overdrive = cls.ability === 'overdrive' && tank.abilityTime > 0;
  const reload = tank.s.reload * (overdrive ? 0.45 : 1);
  // On a fresh pull of the trigger the barrels fall into their stagger (twin barrels alternate).
  if (firing && !tank.firing && tank.cools.every(c => c <= 0)) barrels.forEach((b, i) => { tank.cools[i] = b.delay * reload; });
  tank.firing = firing;
  if (cls.autos) {
    tank.autoRetarget -= dt;
    if (tank.autoRetarget <= 0) { tank.autoRetarget = 0.15; tank.autoTarget = findAutoTarget(world, tank); }
  }
  for (let i = 0; i < barrels.length; i++) {
    if (barrels[i].kind === 'drone') continue;
    if (barrels[i].kind === 'auto') { fireAuto(world, tank, i, dt, reload, firing); continue; }
    tank.cools[i] -= dt;
    if (!firing) { if (tank.cools[i] < 0) tank.cools[i] = 0; continue; }
    if (tank.cools[i] <= 0) {
      shoot(world, tank, i, false);
      tank.cools[i] = Math.max(0, tank.cools[i] + reload);
    }
  }
}

/** Where an auto barrel's turret sits on the floor plane. */
export function autoMount(tank, b) {
  const scale = tank.r / BASE_RADIUS, a = tank.aim + b.angle;
  return { x: tank.x + Math.cos(a) * b.mount * scale, z: tank.z + Math.sin(a) * b.mount * scale };
}

/** What a tank's auto turrets shoot at: the nearest enemy tank in sight and range (not one under its spawn shield), else the nearest shape. */
function findAutoTarget(world, tank) {
  let best = null, bestD = AUTO_RANGE;
  for (const t of world.tanks) {
    if (!t.alive || t === tank || t.invulnUntil > world.time) continue;
    const d = Math.hypot(t.x - tank.x, t.z - tank.z);
    if (d < bestD && lineOfSight(world.maze, tank.x, tank.z, t.x, t.z)) { best = t; bestD = d; }
  }
  if (best) return best;
  for (const sh of world.shapes) {
    const d = Math.hypot(sh.x - tank.x, sh.z - tank.z);
    if (d < bestD && sh.hp > 0 && lineOfSight(world.maze, tank.x, tank.z, sh.x, sh.z)) { best = sh; bestD = d; }
  }
  return best;
}

const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * An auto turret: it turns towards the tank's target (or, with none, to the cursor while the trigger is held) and
 * fires on its own reload once it points there. It holds fire while the tank is under its spawn shield.
 */
function fireAuto(world, tank, i, dt, reload, firing) {
  const b = CLASSES[tank.classId].barrels[i];
  const at = autoMount(tank, b);
  const t = tank.autoTarget;
  const live = t && (t.kind === 'tank' ? t.alive && t.invulnUntil <= world.time : t.hp > 0);
  const goal = live ? t : firing ? { x: tank.input.ax, z: tank.input.az } : null;
  const rest = tank.aim + b.angle;
  const want = goal ? Math.atan2(goal.z - at.z, goal.x - at.x) : rest;
  const now = tank.autoAim[i] ?? rest, turn = wrapAngle(want - now), step = AUTO_TURN * dt;
  tank.autoAim[i] = Math.abs(turn) <= step ? want : now + Math.sign(turn) * step;
  tank.cools[i] -= dt;
  if (!goal || tank.invulnUntil > world.time) { if (tank.cools[i] < 0) tank.cools[i] = 0; return; }
  if (tank.cools[i] <= 0 && Math.abs(wrapAngle(want - tank.autoAim[i])) < 0.2) {
    shoot(world, tank, i, false);
    tank.cools[i] = Math.max(0, tank.cools[i] + reload * b.reload);
  }
}

/** Fire barrel `index` (all its pellets). A charged shot is bigger, faster and three times as strong. Returns the first bullet. */
export function shoot(world, tank, index, charged) {
  const cls = CLASSES[tank.classId], b = cls.barrels[index], s = tank.s, rng = world.rng;
  const scale = tank.r / BASE_RADIUS;
  const auto = b.kind === 'auto';
  const base = auto ? tank.autoAim[index] ?? tank.aim + b.angle : tank.aim + b.angle;
  const from = auto ? autoMount(tank, b) : tank;
  const ca = Math.cos(base), sa = Math.sin(base);
  const x = from.x + ca * b.length * scale - sa * b.offset * scale;
  const z = from.z + sa * b.length * scale + ca * b.offset * scale;
  const thruster = b.kind === 'thruster';
  let first = null, angle = base;
  for (let n = 0; n < b.pellets; n++) {
    angle = base + (b.spread ? (rng.next() - 0.5) * 2 * b.spread : 0);
    const speed = s.bulletSpeed * b.speed * (thruster ? 0.7 : 1) * (charged ? 1.7 : 1) * (b.spread ? 0.92 + rng.next() * 0.16 : 1);
    const bullet = {
      id: world.nextId++, kind: 'bullet', owner: tank.id, color: tank.color,
      x, z, px: x, pz: z, vx: Math.cos(angle) * speed + tank.vx * 0.25, vz: Math.sin(angle) * speed + tank.vz * 0.25,
      r: b.width * 0.55 * scale * b.size * (charged ? 1.5 : 1),
      hp: s.bulletPen * b.pen * (charged ? 3 : 1), dmg: s.bulletDamage * b.damage * (charged ? 3 : 1),
      life: s.bulletLife * (thruster ? 0.45 : 1), mass: 0.2, charged: Boolean(charged), bornAt: world.time,
    };
    bullet.maxLife = bullet.life;
    world.bullets.push(bullet);
    first ??= bullet;
  }
  const recoil = RECOIL * b.recoil * cls.recoil * (charged ? 3 : 1);
  tank.vx -= Math.cos(base) * recoil;
  tank.vz -= Math.sin(base) * recoil;
  tank.firedAt[index] = world.time;
  if (tank.invulnUntil > world.time && world.time - tank.spawnedAt > 0.4) tank.invulnUntil = world.time; // firing ends the spawn shield
  emit(world, { type: 'shoot', id: tank.id, barrel: index, x, z, angle, color: tank.color, charged: Boolean(charged), player: tank.isPlayer, r: first.r });
  return first;
}

export function useAbility(world, tank) {
  const cls = CLASSES[tank.classId], ability = ABILITIES[cls.ability];
  if (!tank.alive || !ability || tank.abilityCd > 0) return false;
  switch (ability.id) {
    case 'dash': {
      let dx = tank.input.mx, dz = tank.input.mz;
      if (Math.hypot(dx, dz) < 0.1) { dx = Math.cos(tank.aim); dz = Math.sin(tank.aim); }
      const len = Math.hypot(dx, dz) || 1, speed = DASH_SPEED * cls.dash;
      tank.vx += (dx / len) * speed; tank.vz += (dz / len) * speed;
      tank.dashUntil = world.time + ability.duration;
      break;
    }
    case 'overdrive': tank.abilityTime = ability.duration; break;
    case 'charge': shoot(world, tank, 0, true); break;
    case 'swarm':
      tank.abilityTime = ability.duration;
      for (let i = 0; i < 3; i++) spawnDrone(world, tank);
      break;
    default: return false;
  }
  tank.abilityCd = ability.cooldown;
  emit(world, { type: 'ability', id: tank.id, ability: ability.id, x: tank.x, z: tank.z, color: tank.color, player: tank.isPlayer });
  return true;
}

// --- drones ----------------------------------------------------------------------------------------------------

export function droneCount(world, tank) {
  let n = 0;
  for (const d of world.drones) if (d.owner === tank.id && d.hp > 0) n++;
  return n;
}

function spawnDrone(world, tank) {
  const cls = CLASSES[tank.classId];
  const spawners = cls.barrels.map((b, i) => [b, i]).filter(([b]) => b.kind === 'drone');
  if (!spawners.length) return null;
  const [b, index] = spawners[tank.droneSide++ % spawners.length];
  const scale = tank.r / BASE_RADIUS, angle = tank.aim + b.angle, s = tank.s;
  const x = tank.x + Math.cos(angle) * b.length * scale, z = tank.z + Math.sin(angle) * b.length * scale;
  const drone = {
    id: world.nextId++, kind: 'drone', owner: tank.id, color: tank.color, x, z, px: x, pz: z,
    // From the stats alone: a Hybrid's drones are not made stronger by its Destroyer gun.
    vx: Math.cos(angle) * 4, vz: Math.sin(angle) * 4, r: 0.3 * scale, hp: (s.bulletPen / cls.pen) * 1.4 + 6, dmg: (s.bulletDamage / cls.damage) * 0.75,
    mass: 0.5, target: null, retarget: 0, slot: world.rng.next() * Math.PI * 2, flashAt: -10,
  };
  drone.maxHp = drone.hp;
  world.drones.push(drone);
  tank.firedAt[index] = world.time;
  return drone;
}

/** What an idle drone goes for: an enemy tank near its owner, else the nearest shape near its owner. */
function droneTarget(world, owner) {
  let best = null, bestD = 8.5;
  for (const t of world.tanks) {
    if (!t.alive || t === owner) continue;
    const d = Math.hypot(t.x - owner.x, t.z - owner.z);
    if (d < bestD) { best = t; bestD = d; }
  }
  if (best) return best;
  bestD = 8;
  for (const s of world.shapes) {
    const d = Math.hypot(s.x - owner.x, s.z - owner.z);
    if (d < bestD) { best = s; bestD = d; }
  }
  return best;
}

function updateDrones(world, dt) {
  for (const tank of world.tanks) {
    const cls = CLASSES[tank.classId];
    if (!tank.alive || !cls.drones) continue;
    const max = cls.drones + tank.stats.reload + (tank.abilityTime > 0 ? 4 : 0);
    tank.droneTimer -= dt;
    if (tank.droneTimer <= 0) {
      if (droneCount(world, tank) < max) spawnDrone(world, tank);
      tank.droneTimer = tank.s.reload * 1.15;
    }
  }
  const k = 1 - Math.exp(-5 * dt);
  for (const d of world.drones) {
    const owner = world.byId.get(d.owner);
    if (!owner || !owner.alive || !CLASSES[owner.classId].drones) { d.hp = 0; continue; }
    const input = owner.input;
    let tx, tz;
    if (input.fire || input.autofire) { tx = input.ax; tz = input.az; }
    else {
      d.retarget -= dt;
      if (d.retarget <= 0 || (d.target && (d.target.hp <= 0 || (d.target.kind === 'tank' && !d.target.alive)))) {
        d.retarget = 0.4;
        d.target = droneTarget(world, owner);
      }
      if (d.target) { tx = d.target.x; tz = d.target.z; }
      else { const a = world.time * 1.3 + d.slot; tx = owner.x + Math.cos(a) * 2.8; tz = owner.z + Math.sin(a) * 2.8; }
    }
    const speed = (owner.s.bulletSpeed * 0.5 + 3) * (owner.abilityTime > 0 ? 1.6 : 1);
    const dx = tx - d.x, dz = tz - d.z, dist = Math.hypot(dx, dz) || 1;
    const want = Math.min(1, dist / 1.5) * speed;
    d.vx += ((dx / dist) * want - d.vx) * k;
    d.vz += ((dz / dist) * want - d.vz) * k;
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    wallStop(world.maze, d);
  }
}

// --- shapes and bullets ----------------------------------------------------------------------------------------

function updateShapes(world, dt) {
  const k = 1 - Math.exp(-1.5 * dt), rng = world.rng;
  for (const s of world.shapes) {
    s.drift += (rng.next() - 0.5) * 0.6 * dt;
    s.vx += (Math.cos(s.drift) * 0.22 - s.vx) * k;
    s.vz += (Math.sin(s.drift) * 0.22 - s.vz) * k;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.angle += s.spin * dt;
    const n = wallStop(world.maze, s, 1.6);
    if (n) s.drift = Math.atan2(n.z, n.x) + (rng.next() - 0.5);
  }
}

function updateBullets(world, dt) {
  const probe = world.probe;
  for (const b of world.bullets) {
    b.life -= dt;
    if (b.life <= 0) { b.hp = 0; continue; }
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    probe.x = b.x; probe.z = b.z;
    if (collideCircle(world.maze, probe, b.r * 0.8)) {
      b.hp = 0;
      emit(world, { type: 'wall', x: b.x, z: b.z, color: b.color, r: b.r, owner: b.owner });
    }
  }
}

// --- contacts --------------------------------------------------------------------------------------------------

const ownerOf = e => (e.kind === 'tank' ? e.id : e.kind === 'shape' ? null : e.owner);
const contactDamage = e => (e.kind === 'bullet' || e.kind === 'drone' ? e.dmg : e.kind === 'tank' ? e.s.bodyDamage : e.body);

function collide(world) {
  const list = world.scratch;
  list.length = 0;
  for (const t of world.tanks) if (t.alive) list.push(t);
  for (const s of world.shapes) list.push(s);
  for (const d of world.drones) if (d.hp > 0) list.push(d);
  for (const b of world.bullets) if (b.hp > 0) list.push(b);
  const gw = Math.ceil(world.maze.width / BUCKET) + 1, gh = Math.ceil(world.maze.depth / BUCKET) + 1;
  if (!world.grid || world.grid.length !== gw * gh) world.grid = Array.from({ length: gw * gh }, () => []);
  const grid = world.grid;
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    b._gx = clamp(Math.floor(b.x / BUCKET), 0, gw - 1);
    b._gz = clamp(Math.floor(b.z / BUCKET), 0, gh - 1);
    grid[b._gz * gw + b._gx].push(i);
  }
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let gz = Math.max(0, a._gz - 1); gz <= Math.min(gh - 1, a._gz + 1); gz++) {
      for (let gx = Math.max(0, a._gx - 1); gx <= Math.min(gw - 1, a._gx + 1); gx++) {
        for (const j of grid[gz * gw + gx]) if (j > i) interact(world, a, list[j]);
      }
    }
  }
  for (const cell of grid) cell.length = 0;
}

/** Push two solid bodies apart by mass, and bounce them off each other. */
function separate(a, b, nx, nz, overlap, bounce) {
  const ma = a.mass ?? 1, mb = b.mass ?? 1, wa = mb / (ma + mb), wb = ma / (ma + mb);
  a.x -= nx * overlap * wa; a.z -= nz * overlap * wa;
  b.x += nx * overlap * wb; b.z += nz * overlap * wb;
  if (!bounce) return;
  const rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
  if (rel >= 0) return;
  const j = (-1.3 * rel) / (1 / ma + 1 / mb);
  a.vx -= (j / ma) * nx; a.vz -= (j / ma) * nz;
  b.vx += (j / mb) * nx; b.vz += (j / mb) * nz;
}

/** A bullet or drone pushes what it hits along its own flight. */
function knock(target, projectile) {
  const speed = Math.hypot(projectile.vx, projectile.vz) || 1;
  const push = (KNOCK * Math.min(3, contactDamage(projectile) / 8)) / (target.mass ?? 1);
  target.vx += (projectile.vx / speed) * push;
  target.vz += (projectile.vz / speed) * push;
}

function interact(world, a, b) {
  if (a.hp <= 0 || b.hp <= 0) return;
  const dx = b.x - a.x, dz = b.z - a.z, rr = a.r + b.r, d2 = dx * dx + dz * dz;
  if (d2 >= rr * rr) return;
  const d = Math.sqrt(d2), nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0, overlap = rr - d;
  const ka = a.kind, kb = b.kind;
  if (ka === 'shape' && kb === 'shape') { separate(a, b, nx, nz, overlap * 0.5, false); return; }
  const oa = ownerOf(a), ob = ownerOf(b);
  if (oa !== null && oa === ob) {
    if (ka === 'drone' && kb === 'drone') separate(a, b, nx, nz, overlap * 0.4, false);
    return;
  }
  const aSolid = ka !== 'bullet', bSolid = kb !== 'bullet';
  if (aSolid && bSolid) separate(a, b, nx, nz, overlap, true);
  const key = a.id < b.id ? a.id * 1e7 + b.id : b.id * 1e7 + a.id;
  const until = world.hits.get(key);
  if (until !== undefined && until > world.time) return;
  world.hits.set(key, world.time + HIT_COOLDOWN);
  const da = contactDamage(a), db = contactDamage(b);
  if (!aSolid && bSolid) knock(b, a);
  else if (aSolid && !bSolid) knock(a, b);
  hurt(world, b, da, a);
  hurt(world, a, db, b);
}

function hurt(world, target, amount, source) {
  if (amount <= 0 || target.hp <= 0) return;
  const kind = target.kind, owner = ownerOf(source);
  if (kind === 'tank') {
    if (target.invulnUntil > world.time) return;
    target.lastDamageAt = world.time;
    if (owner !== null && owner !== target.id) { target.lastAttacker = owner; target.lastAttackAt = world.time; }
    target.lastHurtBy = source.kind === 'shape' ? `a ${source.type}` : null;
    target.flashAt = world.time;
  } else if (kind === 'shape') {
    if (owner !== null) target.lastAttacker = owner;
    target.flashAt = world.time;
  } else if (kind === 'drone') target.flashAt = world.time;
  target.hp -= amount;
  if ((kind === 'tank' || kind === 'shape') && (source.kind === 'bullet' || source.kind === 'drone')) {
    emit(world, { type: 'hit', x: source.x, z: source.z, color: source.color, on: kind, id: target.id, owner, player: target.isPlayer === true });
  }
}

// --- deaths and respawns ---------------------------------------------------------------------------------------

function reap(world) {
  let keep = 0;
  for (const b of world.bullets) if (b.hp > 0 && b.life > 0) world.bullets[keep++] = b;
  world.bullets.length = keep;
  keep = 0;
  for (const d of world.drones) {
    if (d.hp > 0) world.drones[keep++] = d;
    else emit(world, { type: 'droneDie', x: d.x, z: d.z, color: d.color });
  }
  world.drones.length = keep;
  keep = 0;
  for (const s of world.shapes) {
    if (s.hp > 0) { world.shapes[keep++] = s; continue; }
    const killer = s.lastAttacker !== null ? world.byId.get(s.lastAttacker) : null;
    const xp = killer?.alive ? shapeXp(s, killer.level) : 0;
    if (xp) addScore(world, killer, xp);
    emit(world, { type: 'shapeDie', x: s.x, z: s.z, shape: s.type, xp, by: killer?.id ?? null, player: Boolean(killer?.isPlayer && killer.alive) });
    world.pendingShapes.push({ type: s.type, at: world.time + 1.5 + world.rng.next() * 4 });
  }
  world.shapes.length = keep;
  for (const t of world.tanks) if (t.alive && t.hp <= 0) tankDied(world, t);
}

function tankDied(world, tank) {
  tank.alive = false;
  tank.hp = 0;
  tank.diedAt = world.time;
  const attacker = tank.lastAttacker !== null && world.time - tank.lastAttackAt < 12 ? world.byId.get(tank.lastAttacker) : null;
  const by = attacker && attacker !== tank ? attacker : null;
  if (by?.alive) {
    // As in havre.io and diep.io: the score at which the fallen tank's level starts (23,537 at most, for level 45).
    const reward = scoreForLevel(tank.level);
    addScore(world, by, reward);
    by.kills++;
    emit(world, { type: 'tankXp', x: tank.x, z: tank.z, xp: reward, by: by.id, player: by.isPlayer });
    if (by.isPlayer) emit(world, { type: 'notice', text: `You destroyed ${tank.name}` });
  }
  emit(world, { type: 'tankDie', id: tank.id, name: tank.name, x: tank.x, z: tank.z, color: tank.color, r: tank.r, by: by?.id ?? null, player: tank.isPlayer });
  for (const d of world.drones) if (d.owner === tank.id) d.hp = 0;
  for (const b of world.bullets) if (b.owner === tank.id) b.life = Math.min(b.life, 0.12);
  if (tank.isPlayer) {
    world.death = { by: by ? by.name : tank.lastHurtBy ?? 'the maze', score: Math.floor(tank.score), level: tank.level,
      classId: tank.classId, kills: tank.kills, aliveFor: world.time - tank.spawnedAt };
  }
  if (tank.brain) {
    tank.respawnAt = world.time + 4 + world.rng.next() * 5;
    botMood(world, tank, 'death');
  }
  if (by?.brain) botMood(world, by, 'kill');
}

function respawn(world) {
  if (world.pendingShapes.length) {
    let keep = 0;
    for (const pending of world.pendingShapes) {
      if (pending.at <= world.time) spawnShape(world, pending.type);
      else world.pendingShapes[keep++] = pending;
    }
    world.pendingShapes.length = keep;
  }
  for (const tank of world.tanks) {
    if (tank.alive || !tank.brain || world.time < tank.respawnAt) continue;
    if (world.rng.next() < 0.35) tank.name = pickBotName(world);
    spawnBot(world, tank, false);
  }
}

// --- what the interface shows ----------------------------------------------------------------------------------

export function describe(world) {
  const p = world.player;
  const alive = world.tanks.filter(t => t.alive).sort((a, b) => b.score - a.score);
  const leaderboard = alive.slice(0, 8).map(t => ({ id: t.id, name: t.name, score: Math.floor(t.score), color: t.color, classId: t.classId, isPlayer: t.isPlayer }));
  const player = p ? {
    id: p.id, name: p.name, alive: p.alive, x: p.x, z: p.z, hp: p.hp, maxHp: p.maxHp, score: Math.floor(p.score), level: p.level,
    classId: p.classId, className: CLASSES[p.classId].name, stats: STAT_KEYS.map(key => p.stats[key]), points: availablePoints(p),
    caps: STAT_KEYS.map(key => statCap(CLASSES[p.classId], key)),
    upgrades: p.alive ? upgradeOptions(p.classId, p.level) : [], levelScore: scoreForLevel(p.level),
    nextLevelScore: p.level >= MAX_LEVEL ? null : scoreForLevel(p.level + 1), ability: CLASSES[p.classId].ability,
    abilityCd: p.abilityCd, abilityTime: p.abilityTime, autofire: p.input.autofire, fov: p.s.fov, kills: p.kills,
    rank: alive.indexOf(p) + 1, shielded: p.invulnUntil > world.time,
  } : null;
  return {
    time: world.time, phase: !p ? 'menu' : p.alive ? 'playing' : 'dead',
    playing: world.tanks.filter(t => t.brain || t.alive).length + (p && !p.alive ? 1 : 0),
    leaderboard, player, death: world.death, topScore: alive[0]?.score ?? 0,
  };
}
