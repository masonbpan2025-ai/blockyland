// The tournament's arena rules, prizes and shop:
//
//   * each training arena allows only the moves it teaches (ARENA_MOVES); the courtyard allows all of them;
//   * the center arena (the stage) allows every attack and the dodge roll, but no block is placed on it;
//   * clearing an arena pays gold, takes back every block the player placed, and brings its mobs back;
//   * dying in an arena costs gold, and the player comes back in front of that arena;
//   * the announcer sells obsidian and golden apples for gold.
//
// The core asks through the mod's runtime (runtime.js): canUseMove, canPlaceBlock and canBreakBlock.
import { BLOCKS } from '../../blocks.js';
import { trainingGroundAt } from './trainingGrounds.js';

/** What the player may do in each training arena. Anywhere else there is no limit. */
export const ARENA_MOVES = {
  punching: ['punch', 'roll'],
  kamehameha: ['kamehameha'],
  genki_dama: ['genki_dama'],
  parkour: ['place'],
};

/** The center arena: the raised stage (generateMap.js), its rim, and the air above. Its floor is at y 24. */
const CENTER_ARENA = { min: -9, max: 9, minY: 23.8 };
const overCenterArena = (x, z) => x >= CENTER_ARENA.min && x <= CENTER_ARENA.max && z >= CENTER_ARENA.min && z <= CENTER_ARENA.max;

const ONLY = {
  center: 'You can use any attack and dodge in the center arena, but you cannot place blocks!',
  punching: 'Only punches [U] and dodge rolls [N] are allowed in the Punching Yard!',
  kamehameha: 'Only the Kamehameha [J] is allowed on the Kamehameha Range!',
  genki_dama: 'Only the Genki Dama [K] is allowed in the Genki Dama Crater!',
  parkour: 'You can only place blocks on the Parkour course!',
};

/** The mobs of each training arena, as the map starts with them (generateMap.js writes these into the map). */
export const ARENA_MOBS = {
  punching: [
    { type: 'zombie', position: { x: 42, y: 21, z: -4 }, yaw: 0, health: 30 },
    { type: 'zombie', position: { x: 48, y: 21, z: 5 }, yaw: 0, health: 30 },
    { type: 'pillager', position: { x: 54, y: 21, z: -3 }, yaw: 0, health: 30 },
    { type: 'zombie', position: { x: 58, y: 21, z: 4 }, yaw: 0, health: 30 },
  ],
  // Targets lined up down the lane.
  kamehameha: [
    { type: 'skeleton', position: { x: -45, y: 22, z: 0 }, yaw: Math.PI / 2, health: 25 },
    { type: 'zombie', position: { x: -55, y: 22, z: -3 }, yaw: Math.PI / 2, health: 30 },
    { type: 'skeleton', position: { x: -55, y: 22, z: 3 }, yaw: Math.PI / 2, health: 25 },
    { type: 'zombie', position: { x: -65, y: 22, z: 0 }, yaw: Math.PI / 2, health: 40 },
  ],
  // A dense cluster in the sunken basin, for the blast.
  genki_dama: [
    { type: 'zombie', position: { x: -3, y: 19, z: -48 }, yaw: 0, health: 35 },
    { type: 'zombie', position: { x: 3, y: 19, z: -48 }, yaw: 0, health: 35 },
    { type: 'skeleton', position: { x: 0, y: 19, z: -52 }, yaw: 0, health: 30 },
    { type: 'zombie', position: { x: -4, y: 19, z: -54 }, yaw: 0, health: 35 },
    { type: 'pillager', position: { x: 4, y: 19, z: -54 }, yaw: 0, health: 35 },
    { type: 'zombie', position: { x: 0, y: 19, z: -58 }, yaw: 0, health: 40 },
  ],
};

/** What the player starts with: a free hand first, then the apples and the obsidian. */
export const startingInventory = () => {
  const hotbar = Array(9).fill(null);
  hotbar[1] = { id: 'golden_apple', isBlock: false, count: 64 };
  hotbar[2] = { id: BLOCKS.OBSIDIAN, isBlock: true, count: 64 };
  return { hotbar, storage: Array(27).fill(null), activeSlot: 0 };
};

export const GOLD = 'gold_ingot';
export const ARENA_PRIZE = 16;
/** For beating Jackie Chun played by the computer, by difficulty ('normal' is the medium one). */
export const BOSS_PRIZE = { easy: 16, normal: 32, hard: 64 };
/** What Goku earns in a two-player match. */
export const TWO_PLAYER_PRIZE = { won: 32, lost: 16 };
/** What dying costs: in a training arena, and on the stage. A player with less loses what he has. */
export const DEATH_COST = { training: 4, stage: 8 };
/** Where a player who died in a training arena comes back: in the courtyard before its entrance, facing it. */
export const ARENA_RESPAWNS = {
  punching: { x: 26.5, y: 21, z: 0.5, yaw: -Math.PI / 2 },
  kamehameha: { x: -25.5, y: 21, z: 0.5, yaw: Math.PI / 2 },
  genki_dama: { x: 0.5, y: 21, z: -24.5, yaw: 0 },
  parkour: { x: 0.5, y: 21, z: 26.5, yaw: Math.PI },
};
/** What the announcer sells. */
export const SHOP = {
  obsidian: { name: 'obsidian', id: BLOCKS.OBSIDIAN, isBlock: true, count: 8, price: 16 },
  golden_apple: { name: 'golden apples', id: 'golden_apple', isBlock: false, count: 4, price: 16 },
};

/** The parkour course: where a run starts (z), and the top of the golden beacon's platform, where it ends. */
const PARKOUR_START_Z = 34;
const PARKOUR_END = { minX: -3, maxX: 4, minY: 28.9, maxY: 31, minZ: 64, maxZ: 69 };
const PARKOUR_GROUND = { minX: -18, maxX: 18, minZ: 28, maxZ: 72, height: 64 };

const arenaIdAt = (x, z) => {
  const ground = trainingGroundAt(x, z);
  return ground?.id === 'south_parkour' ? 'parkour' : ground?.zone ?? null;
};

export class ArenaRules {
  constructor(game) {
    this.game = game;
    /** Cells the player has built in: what was there before, by "x,y,z". */
    this.placed = new Map();
    this.parkourRunning = false;
    this.lastRefusal = -Infinity;
  }

  /** The training arena the player is in, or null (the courtyard, the stage, another world). */
  currentArena() {
    const { tournament, dungeonMode, player } = this.game;
    if (!tournament?.isTournamentMap || tournament.state === 'FIGHTING') return null;
    if (dungeonMode?.isActive && ARENA_MOVES[dungeonMode.currentZone?.id]) return dungeonMode.currentZone.id;
    return player ? arenaIdAt(player.position.x, player.position.z) : null;
  }

  /** Whether the player is in the center arena, in a match or not. */
  inCenterArena() {
    const { tournament, player } = this.game;
    if (!tournament?.isTournamentMap) return false;
    const p = player?.position;
    return tournament.state === 'FIGHTING' || !!p && overCenterArena(p.x, p.z) && p.y >= CENTER_ARENA.minY;
  }

  canUseMove(move) {
    const arena = this.currentArena();
    if (move === 'place' && this.inCenterArena()) return this.refuse('center');
    return !arena || ARENA_MOVES[arena].includes(move) || this.refuse(arena);
  }

  /** Say why not, at most every second and a half. Always false. */
  refuse(arena) {
    const now = Date.now();
    if (now - this.lastRefusal > 1500) {
      this.lastRefusal = now;
      this.game.ui?.addChatMessage?.(ONLY[arena], 'system');
    }
    return false;
  }

  /** Whether a block may go here. A cell that may be built in is noted, to be put back when an arena is cleared. */
  canPlaceBlock(x, y, z) {
    if (!this.game.tournament?.isTournamentMap) return true;
    if (!this.canUseMove('place')) return false;
    if (overCenterArena(x + 0.5, z + 0.5)) return this.refuse('center');
    const arena = arenaIdAt(x + 0.5, z + 0.5);
    if (arena && !ARENA_MOVES[arena].includes('place')) return false;
    const key = `${x},${y},${z}`;
    if (!this.placed.has(key)) this.placed.set(key, { x, y, z, before: this.game.world.getVoxel(x, y, z) });
    return true;
  }

  /** The arenas themselves cannot be dug up, from inside or from beside them. */
  canBreakBlock(x, y, z) {
    if (!this.game.tournament?.isTournamentMap) return true;
    return !this.currentArena() && !arenaIdAt(x + 0.5, z + 0.5);
  }

  /** An arena has been cleared: the prize is paid and the placed blocks go. Its mobs return as its view closes. */
  arenaCleared(name) {
    this.removePlacedBlocks();
    this.awardGold(ARENA_PRIZE, `for clearing the ${name}`);
  }

  removePlacedBlocks() {
    const { world } = this.game;
    const chunks = new Set();
    for (const { x, y, z, before } of this.placed.values()) {
      if (world.getVoxel(x, y, z) === before) continue;
      world.setVoxel(x, y, z, before);
      // The chunks whose faces change: the block's own, and a neighbour's across an edge.
      for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        chunks.add(`${Math.floor((x + dx) / 16)},${Math.floor((z + dz) / 16)}`);
      }
    }
    this.placed.clear();
    for (const key of chunks) {
      const chunk = world.getChunk?.(...key.split(',').map(Number));
      if (chunk) this.game.rebuildChunkMesh?.(chunk);
    }
  }

  /** Bring an arena's whole troop back: whoever is left of the old one goes. */
  restock(arena) {
    const manager = this.game.mobs;
    if (!ARENA_MOBS[arena] || !manager?.spawnMob) return;
    for (const mob of manager.mobs.filter((m) => m.trainingGround?.zone === arena)) {
      this.game.scene?.remove(mob.mesh);
      manager.mobs.splice(manager.mobs.indexOf(mob), 1);
    }
    for (const { type, position: p, health } of ARENA_MOBS[arena]) {
      const mob = manager.spawnMob(type, p.x, p.y, p.z);
      if (!mob) continue;
      mob.health = health;
      mob.maxHealth = Math.max(mob.maxHealth || health, health);
    }
  }

  awardGold(amount, why) {
    const { inventory, entities, player, ui } = this.game;
    if (!inventory) return;
    const kept = Math.min(amount, inventory.countRoomFor(GOLD, false, amount));
    if (kept > 0) inventory.addItem(GOLD, false, kept);
    if (kept < amount) entities?.spawnDroppedItem?.(player.position.clone(), GOLD, false, amount - kept);
    ui?.updateHotbar?.();
    ui?.addChatMessage?.(`You earned ${amount} gold ingots ${why}! Spend them with the announcer.`, 'system');
  }

  /** Take up to this much gold from the player. Returns how much was taken. */
  takeGold(amount) {
    const { inventory, ui } = this.game;
    if (!inventory) return 0;
    let due = amount;
    for (const list of [inventory.hotbar, inventory.storage]) {
      for (let i = 0; i < list.length && due > 0; i++) {
        if (list[i]?.id !== GOLD) continue;
        const paid = Math.min(due, list[i].count);
        due -= paid;
        list[i].count -= paid;
        if (list[i].count === 0) list[i] = null;
      }
    }
    ui?.updateHotbar?.();
    return amount - due;
  }

  /** The player has died, and is still where it happened: the gold is taken. Returns the training arena, or null. */
  playerDied(onStage) {
    const arena = this.currentArena();
    this.parkourRunning = false;
    const lost = arena ? this.takeGold(DEATH_COST.training) : onStage ? this.takeGold(DEATH_COST.stage) : 0;
    if (lost > 0) this.game.ui?.addChatMessage?.(`You lost ${lost} gold ingot${lost === 1 ? '' : 's'}.`, 'system');
    return arena;
  }

  goldHeld() {
    const { inventory } = this.game;
    return inventory ? [...inventory.hotbar, ...inventory.storage].reduce((n, s) => n + (s?.id === GOLD ? s.count : 0), 0) : 0;
  }

  /** Buy one lot from the announcer. Returns {ok, message}. */
  buy(what) {
    const { inventory, ui } = this.game;
    const offer = SHOP[what];
    if (!offer || !inventory) return { ok: false, message: 'That is not for sale.' };
    if (this.goldHeld() < offer.price) return { ok: false, message: `You need ${offer.price} gold ingots for that.` };
    if (inventory.countRoomFor(offer.id, offer.isBlock, offer.count) < offer.count) {
      return { ok: false, message: 'Your inventory is full.' };
    }
    this.takeGold(offer.price);
    inventory.addItem(offer.id, offer.isBlock, offer.count);
    ui?.updateHotbar?.();
    return { ok: true, message: `You bought ${offer.count} ${offer.name}.` };
  }

  /** The parkour course is cleared on the beacon's platform, by a run that began at its start. */
  update(player) {
    if (!player || player.isDead || this.currentArena() !== 'parkour') return;
    const p = player.position, end = PARKOUR_END;
    if (p.z < PARKOUR_START_Z) this.parkourRunning = true;
    if (!this.parkourRunning || p.x < end.minX || p.x > end.maxX || p.y < end.minY || p.y > end.maxY || p.z < end.minZ || p.z > end.maxZ) return;
    this.parkourRunning = false;
    this.game.sounds?.playVictoryFanfare?.();
    this.arenaCleared('Parkour course');
  }

  /**
   * A world has just been loaded. A save keeps the blocks but not the note of who placed them; the course is built
   * without obsidian, so any there is the player's.
   */
  reset() {
    this.placed.clear();
    this.parkourRunning = false;
    const { world } = this.game, g = PARKOUR_GROUND;
    if (!world?.getVoxel) return;
    for (let x = g.minX; x < g.maxX; x++) for (let z = g.minZ; z < g.maxZ; z++) for (let y = 0; y < g.height; y++) {
      if (world.getVoxel(x, y, z) !== BLOCKS.OBSIDIAN) continue;
      // One dropped into the basin gives way to water again, not to a hole in it.
      const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => world.getVoxel(x + dx, y, z + dz) === BLOCKS.WATER);
      this.placed.set(`${x},${y},${z}`, { x, y, z, before: wet ? BLOCKS.WATER : BLOCKS.AIR });
    }
  }
}
