// Trial spawners and vaults, from the wiki (https://minecraft.wiki/w/Trial_Spawner and /Vault).
//
// Trial spawner:
//   * "a required player range of 14 blocks. Any player in Survival or Adventure mode activates the spawner if the
//     distance ... becomes less than the required player range, and the spawner has a direct line of sight";
//     not on Peaceful; "The light level around a trial spawner does not affect how it summons entities";
//   * the values for trial chambers' spawners: every 20 ticks (160 for the slow ones); total mobs 6 (+2 per extra
//     player), simultaneous 3 (+0.5) -- breezes: total 2 (+1), simultaneous 1 (+0.5); slow: simultaneous 4 (+2);
//   * "Mobs spawn in positions that have a line of sight to the trial spawner, in a 4-block spherical radius";
//   * "When all mobs have been killed, the trial spawner waits 40 ticks ... Then, every 30 ticks ... it ejects random
//     items from the loot table ... for every detected player. It has a 50% chance of picking a trial key";
//   * "a cooldown state for 30 minutes before it can be activated again".
// Vault:
//   * "When a trial key is used on a vault, it ejects items"; "Each vault can be unlocked only once per player"; up to
//     128 players remembered; "A vault ejects 2 to 5 stacks of loot".
//
// Ominous trials (/Ominous_Trial_Spawner): a spawner that is not ominous and sees a player with Bad Omen or Trial Omen
// becomes so: its mobs vanish and it starts over, even out of its cooldown; there are more mobs or they are armed, things
// fall from above (ominousTrial.js), and the reward is an ominous key (3 in 10) or better food. After its cooldown it is an
// ordinary one again. The numbers are Java 1.21.4's own data (trial_spawner/trial_chamber/*).
//
// Not modelled: the particles and the vault's idle item display.

import { BLOCKS, BLOCK_DEFS } from './blocks.js';
import { rollStructureLoot } from './structureLoot.js';
import { isOminous, omenAtTrial } from './omens.js';
import { DROP_INTERVAL, pickDrop, placeAbove, rollDrops, rollGear, wearGear } from './ominousTrial.js';
import { setTrialState } from './trialLooks.js';
import { makeBabyZombie } from './chickenJockey.js';

export const TRIAL_RANGE = 14;
export const TRIAL_COOLDOWN = 36000;
export const TRIAL_LOOT = 'minecraft:spawners/trial_chamber/consumables';
export const OMINOUS_TRIAL_LOOT = 'minecraft:spawners/ominous/trial_chamber/consumables';
/** A mob this far from its spawner counts as beaten. */
export const TRIAL_LEASH = 47;
export const VAULT_LOOT = 'minecraft:chests/trial_chambers/reward';
export const VAULT_PLAYER_LIMIT = 128;

// Those that can wear nothing come in greater numbers instead.
const BARE = new Set(['spider', 'cave_spider', 'silverfish', 'slime']);

/** The spawning values for a spawner of this mob and kind ('normal' or 'slow'), in an ordinary or an ominous trial. */
export function trialValues(mob, kind = 'normal', ominous = false) {
  if (mob === 'breeze') return { interval: 20, total: ominous ? 4 : 2, totalPerPlayer: 1, simultaneous: ominous ? 2 : 1, simultaneousPerPlayer: 0.5 };
  if (mob === 'baby_zombie') return { interval: 20, total: 6, totalPerPlayer: 2, simultaneous: 2, simultaneousPerPlayer: 0.5 };
  if (ominous && BARE.has(mob)) return { interval: 20, total: 12, totalPerPlayer: 2, simultaneous: 4, simultaneousPerPlayer: 0.5 };
  if (kind === 'slow') return { interval: 160, total: 6, totalPerPlayer: 2, simultaneous: 4, simultaneousPerPlayer: 2 };
  return { interval: 20, total: 6, totalPerPlayer: 2, simultaneous: 3, simultaneousPerPlayer: 0.5 };
}

const ROOM = { breeze: 2, bogged: 2, skeleton: 2, stray: 2, zombie: 2, husk: 2, spider: 1, cave_spider: 1, silverfish: 1, slime: 1, baby_zombie: 1 };
const open = (world, x, y, z) => { const id = world.getVoxel(x, y, z); return id === BLOCKS.AIR || BLOCK_DEFS[id]?.solid === false; };

/** A straight line of open blocks between two points (the spawner's own block excepted). */
export function lineOfSight(world, a, b) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * 2);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = Math.floor(a.x + (b.x - a.x) * t); const y = Math.floor(a.y + (b.y - a.y) * t); const z = Math.floor(a.z + (b.z - a.z) * t);
    if (x === Math.floor(a.x) && y === Math.floor(a.y) && z === Math.floor(a.z)) continue;
    if (!open(world, x, y, z)) return false;
  }
  return true;
}

export class TrialSpawners {
  /** `drops` (OminousDrops) hangs up what falls in an ominous trial; `visuals` draws what its mobs hold. */
  constructor({ world, mobs, drop = null, drops = null, visuals = null, random = Math.random }) {
    this.world = world; this.mobs = mobs; this.drop = drop; this.drops = drops; this.visuals = visuals; this.random = random;
    this.state = new Map();
    this.elbowRoom = 0.7; // blocks, each way, between a new mob and anybody there
  }

  /** One tick. `players`: `[{ id, position, gamemode, body }]`, `body` the Player itself, whose omens count. */
  tick(players, { difficulty = 'normal' } = {}) {
    for (const s of this.world.trialSpawners?.() ?? []) {
      if (this.world.getVoxel(s.x, s.y, s.z) !== BLOCKS.TRIAL_SPAWNER) continue;
      const key = `${s.x},${s.y},${s.z}`;
      const st = this.state.get(key) ?? { phase: 'waiting', players: new Set(), spawned: [], made: 0, timer: 0, ominous: false };
      this.state.set(key, st);
      this.step(s, st, players, difficulty);
      setTrialState(this.world, s.x, s.y, s.z, st.phase === 'ejecting' && st.timer <= 30 ? 'giving' : st.phase, st.ominous);
    }
  }

  step(s, st, players, difficulty) {
    const centre = { x: s.x + 0.5, y: s.y + 0.5, z: s.z + 0.5 };
    if (st.phase === 'cooldown' && --st.timer <= 0) { Object.assign(st, { phase: 'waiting', players: new Set(), spawned: [], made: 0, ominous: false }); return; }
    if (difficulty === 'peaceful' || (st.phase === 'cooldown' && st.ominous)) return;
    const near = [];
    for (const p of players) {
      if (p.gamemode !== 'survival' && p.gamemode !== 'adventure') continue;
      if (p.body?.isDead) continue;
      if (Math.hypot(p.position.x - centre.x, p.position.y + 0.9 - centre.y, p.position.z - centre.z) >= TRIAL_RANGE) continue;
      if (!lineOfSight(this.world, centre, { x: p.position.x, y: p.position.y + 0.9, z: p.position.z })) continue;
      near.push(p);
    }
    const cursed = st.ominous ? null : near.find((p) => isOminous(p.body));
    if (cursed) { omenAtTrial(cursed.body); this.turnOminous(s, st); }
    if (st.phase === 'cooldown') return;
    for (const p of near) st.players.add(p.id ?? 'player');
    if (st.phase === 'waiting' && near.length) { st.phase = 'active'; st.timer = 0; }
    if (st.phase === 'active') this.fight(s, st, centre, near);
    else if (st.phase === 'ejecting' && --st.timer <= 0) this.reward(s, st, centre);
  }

  /** The trial starts over as an ominous one, whatever it was doing. */
  turnOminous(s, st) {
    for (const mob of st.spawned) this.mobs.removeMob?.(mob, 'ominous');
    Object.assign(st, { ominous: true, phase: 'active', players: new Set(), spawned: [], made: 0, timer: trialValues(s.mob, s.kind, true).interval, itemTimer: DROP_INTERVAL, items: rollDrops(this.random) });
  }

  fight(s, st, centre, near) {
    const v = trialValues(s.mob, s.kind, st.ominous), n = Math.max(1, st.players.size);
    const total = v.total + v.totalPerPlayer * (n - 1);
    const simultaneous = Math.floor(v.simultaneous + v.simultaneousPerPlayer * (n - 1));
    const gone = (m) => { const p = m.mesh?.position; return p && Math.hypot(p.x - centre.x, p.y - centre.y, p.z - centre.z) > TRIAL_LEASH; };
    const alive = st.spawned = st.spawned.filter((m) => !m.dead && (m.health ?? 1) > 0 && !gone(m));
    if (st.made >= total && alive.length === 0) { st.phase = 'ejecting'; st.timer = 40; return; }
    if (st.ominous && this.drops && --st.itemTimer <= 0) { st.itemTimer = DROP_INTERVAL; this.dropFromAbove(st, near, alive); }
    if (--st.timer > 0 || st.made >= total || alive.length >= simultaneous) return;
    st.timer = v.interval;
    const spot = this.spot(s, centre, [...near.map((p) => p.position), ...alive.map((m) => m.mesh?.position).filter(Boolean)]);
    if (!spot) return;
    const baby = s.mob === 'baby_zombie';
    const mob = this.mobs.spawnMob(baby ? 'zombie' : s.mob, spot.x, spot.y, spot.z, { fromTrialSpawner: true, baby });
    if (!mob) return;
    st.made++;
    if (typeof mob !== 'object') return;
    mob.persistenceRequired = true;
    if (baby) makeBabyZombie(mob);
    if (st.ominous) wearGear(mob, rollGear(s.mob, this.random), this.visuals?.() ?? null);
    st.spawned.push(mob);
  }

  /** Over a player or one of the mobs, either as likely. */
  dropFromAbove(st, near, alive) {
    const mobs = alive.filter((m) => m.mesh?.position), from = this.random() < 0.5 && mobs.length ? mobs : near;
    if (!from.length) return;
    const who = from[Math.floor(this.random() * from.length)];
    this.drops.hang(pickDrop(st.items, this.random), placeAbove((x, y, z) => open(this.world, x, y, z), who.mesh?.position ?? who.position, who.height ?? 1.8, this.random));
  }

  /** For every detected player: a key for all (half the time; an ominous one 3 in 10), otherwise an item each. */
  reward(s, st, centre) {
    const at = { x: centre.x, y: s.y + 1.2, z: centre.z }, gives = this.random() < (st.ominous ? 0.3 : 0.5);
    for (let i = 0; i < Math.max(1, st.players.size); i++) {
      if (gives) { this.drop?.(at, { id: st.ominous ? 'ominous_trial_key' : 'trial_key', isBlock: false, count: 1 }); continue; }
      let stack = null; // the table has the key in it too, whose turn this is not
      for (let tries = 0; tries < 40 && (!stack || /trial_key$/.test(stack.id)); tries++) stack = rollStructureLoot(st.ominous ? OMINOUS_TRIAL_LOOT : TRIAL_LOOT, Math.floor(this.random() * 2 ** 31)).find(Boolean) ?? null;
      if (stack && !/trial_key$/.test(stack.id)) this.drop?.(at, stack);
    }
    st.phase = 'cooldown'; st.timer = TRIAL_COOLDOWN;
  }

  /** Somewhere open near the spawner where nobody of `taken` stands: a mob does not appear inside another or a player. */
  spot(s, centre, taken = []) {
    for (let tries = 0; tries < 8; tries++) {
      const dx = (this.random() * 2 - 1) * 4; const dz = (this.random() * 2 - 1) * 4; const dy = Math.floor(this.random() * 3) - 1;
      if (Math.hypot(dx, dy, dz) > 4) continue;
      const x = centre.x + dx; const y = s.y + dy; const z = centre.z + dz;
      const bx = Math.floor(x); const bz = Math.floor(z);
      let fits = !taken.some((p) => Math.abs(p.x - x) < this.elbowRoom && Math.abs(p.z - z) < this.elbowRoom && Math.abs(p.y - y) < 2);
      for (let h = 0; h < (ROOM[s.mob] ?? 2); h++) if (!open(this.world, bx, y + h, bz)) fits = false;
      if (fits && lineOfSight(this.world, centre, { x, y: y + 0.5, z })) return { x, y, z };
    }
    return null;
  }
}

/** A vault: opens once per player with a trial key, ejecting 2-5 stacks of the reward loot. */
export class Vaults {
  constructor({ drop = null, random = Math.random } = {}) { this.drop = drop; this.random = random; this.opened = new Map(); this.giving = new Map(); }

  /** One tick: a vault wakes for a player within 3 blocks who has not opened it, and sleeps again when they are 4 off. */
  tick(world, players) {
    for (const v of world.vaults?.() ?? []) {
      const key = `${v.x},${v.y},${v.z}`, was = world.trialStates?.get(key)?.phase, left = (this.giving.get(key) ?? 0) - 1;
      if (left > 0) this.giving.set(key, left); else this.giving.delete(key);
      const near = players.some((p) => p.gamemode !== 'spectator' && !this.opened.get(key)?.includes(p.id) && Math.hypot(p.position.x - v.x - 0.5, p.position.y - v.y - 0.5, p.position.z - v.z - 0.5) < (was === 'active' ? 4 : 3));
      setTrialState(world, v.x, v.y, v.z, left > 0 ? 'giving' : near ? 'active' : null, v.ominous);
    }
  }

  /** Use a key on the vault at (x, y, z). Returns the stacks ejected, or null when this player has opened it. */
  use(x, y, z, playerId, { ominous = false, lootTable = VAULT_LOOT } = {}) {
    const key = `${x},${y},${z}`;
    const list = this.opened.get(key) ?? [];
    if (list.includes(playerId)) return null;
    list.push(playerId);
    if (list.length > VAULT_PLAYER_LIMIT) list.shift();
    this.opened.set(key, list);
    this.giving.set(key, 60);
    const table = ominous ? 'minecraft:chests/trial_chambers/reward_ominous' : lootTable;
    const stacks = rollStructureLoot(table, Math.floor(this.random() * 2 ** 31)).filter(Boolean);
    const count = Math.min(stacks.length, 2 + Math.floor(this.random() * 4));
    const out = stacks.slice(0, Math.max(2, count));
    for (const stack of out) this.drop?.({ x: x + 0.5, y: y + 1.1, z: z + 0.5 }, stack);
    return out;
  }
}
