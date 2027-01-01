// The two jockeys as something to choose in the Mob Inspector (https://minecraft.wiki/w/Chicken_Jockey and
// /w/Spider_Jockey): a baby zombie on a chicken, a skeleton on a spider. The rider is the one that is hit, killed and
// read out; `mountOf(session.mob)` is what it sits on.
import { BLOCKS } from './blocks.js';
import { makeBabyZombie } from './chickenJockey.js';
import { setZombifiedBaby } from './zombifiedPiglin.js';
import { CHICKEN_RIDERS, SPIDER_RIDERS, keepsSeat, mountOf, seatPlace, seatRiders, takeSeat } from './jockeys.js';

/** The kind of jockey a choice is (`husk_chicken_jockey` is a chicken jockey), or null. */
export const jockeyKind = (id) => (typeof id === 'string' ? id.match(/(chicken|spider)_jockey$/)?.[0] ?? null : null);
/** Every one there can be: the usual ones, then those with another rider. */
export const DEBUG_JOCKEYS = ['chicken_jockey', 'spider_jockey', ...CHICKEN_RIDERS.slice(1).map((r) => `${r}_chicken_jockey`), ...SPIDER_RIDERS.slice(1).map((r) => `${r}_spider_jockey`)];
const riderOf = (id) => id.slice(0, -jockeyKind(id).length - 1) || (jockeyKind(id) === 'chicken_jockey' ? CHICKEN_RIDERS : SPIDER_RIDERS)[0];
/** How a choice reads in the list, or null for what is no jockey. */
export const jockeyName = (id) => (jockeyKind(id) ? `${jockeyKind(id).replace('_', ' ')}${id === jockeyKind(id) ? '' : ` (${jockeyKind(id) === 'chicken_jockey' ? 'baby ' : ''}${riderOf(id).replaceAll('_', ' ')})`}` : null);
const at = (m) => m.mesh.position;
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Both of them, the one in its seat on the other. Returns the rider. */
export function spawnJockey(manager, kind, x = 0, y = 0, z = 0) {
  const chicken = jockeyKind(kind) === 'chicken_jockey', type = riderOf(kind);
  const mount = manager.spawnMob(chicken ? 'chicken' : 'spider', x, y, z, { noJockey: true });
  const rider = manager.spawnMob(type, x, y, z, { isBaby: false });
  if (type === 'zombified_piglin') setZombifiedBaby(rider, true);
  else if (chicken) makeBabyZombie(rider);
  takeSeat(rider, mount);
  mount.yaw = mount.mesh.rotation.y = 0;
  seatRiders(manager);
  return rider;
}

const fight = (s, z) => { s.player.gamemode = 'survival'; s.player.health = 100; s.player.position.set(0, 0, z); s.mount = mountOf(s.mob); s.from = at(s.mount).clone(); if (s.mob.type === 'zombified_piglin') s.hit(1); /* it is neutral */ };
const away = (s) => { s.player.gamemode = 'spectator'; s.player.position.set(0, 0, 100); s.mount = mountOf(s.mob); };
const legsOut = (rider) => rider.leftLeg.rotation.x < -1.3 && rider.rightLeg.rotation.x < -1.3;
const watch = (s) => { if (!keepsSeat(s.mob)) return; s.off = Math.max(s.off ?? 0, at(s.mob).distanceTo(seatPlace(s.mob))); s.moved = Math.max(s.moved ?? 0, gap(at(s.mount), s.from)); };

export function jockeyScenarios(kind) {
  const chicken = jockeyKind(kind) === 'chicken_jockey', type = riderOf(kind), rider = `${chicken ? 'baby ' : ''}${type.replaceAll('_', ' ')}`, mount = chicken ? 'chicken' : 'spider', cases = [];
  const add = (id, label, duration, setup, check, update) => cases.push({ id, label, duration, setup, check, ...(update ? { update } : {}) });
  add('jockey_seat', `The ${rider} sits on the ${mount}, legs in front, and stays there`, 5, (s) => fight(s, 9),
    (s) => { s.checkDetail = `never more than ${(s.off ?? 9).toFixed(2)} blocks off its seat while the two went ${(s.moved ?? 0).toFixed(1)}`; return s.off < 0.01 && s.moved > 1 && legsOut(s.mob); }, watch);
  add('jockey_attack', chicken || type === 'wither_skeleton' ? 'It rides up to the player and hits' : `The ${rider} shoots at the player from its seat`, 8, (s) => fight(s, 7),
    (s) => { s.checkDetail = `player hurt ${s.player.damageEvents} times`; return s.player.damageEvents > 0 && keepsSeat(s.mob); });
  if (chicken) {
    add('jockey_no_eggs', 'A chicken that is ridden lays no eggs', 1, (s) => { away(s); s.mount.eggTimer = 0.01; }, (s) => !s.entities.drops.some((d) => /egg/.test(d.id)));
    // The zombified piglin has drops of its own, without the disc.
    if (type !== 'zombified_piglin') add('jockey_disc', 'Killed by a player on its chicken, it drops the Lava Chicken disc', 2, (s) => { fight(s, 3); s.hit(1000); },
      (s) => { s.checkDetail = `dropped ${s.entities.drops.map((d) => d.id).join(', ') || 'nothing'}`; return s.entities.drops.some((d) => d.id === 'music_disc_lava_chicken'); });
  }
  const water = (id, label, depth, apart) => add(id, label, 3, (s) => { away(s); s.world.fluid = BLOCKS.WATER; s.world.fluidDepth = depth; s.world.dimension = 'overworld'; },
    (s) => { s.checkDetail = `${depth} deep: ${keepsSeat(s.mob) ? 'together' : 'parted'}, both alive: ${s.mob.health > 0 && s.mount.health > 0}`; return keepsSeat(s.mob) !== apart && s.mob.health > 0 && s.mount.health > 0 && (apart ? !s.mob.ridingPose && !s.mount.rider : legsOut(s.mob)); });
  if (chicken) water('jockey_water_1', 'In water one block deep they part', 1, true);
  else { water('jockey_water_1', 'In water one block deep they stay together', 1, false); water('jockey_water_2', 'In water two blocks deep they part', 2, true); }
  add('jockey_mount_hurt', `A hit hurts the ${mount}, not the ${rider}`, 0.5, (s) => { away(s); s.was = [s.mob.health, s.mount.health]; s.manager.damageMob(s.mount, 1, s.player.position, false, s.player); },
    (s) => { s.checkDetail = `${mount} ${s.was[1]} to ${s.mount.health}, ${rider} ${s.was[0]} to ${s.mob.health}`; return s.mount.health < s.was[1] && s.mob.health === s.was[0] && keepsSeat(s.mob); });
  add('jockey_mount_dies', `The ${mount} is killed: the ${rider} stands up and goes on alone`, 3, (s) => { away(s); s.manager.damageMob(s.mount, 1000, null, true); },
    (s) => { s.checkDetail = `${rider} health ${s.mob.health}, still riding: ${!!mountOf(s.mob)}, height ${at(s.mob).y.toFixed(2)}`; return s.mob.health > 0 && !mountOf(s.mob) && !s.mob.ridingPose && Math.abs(at(s.mob).y) < 0.1; });
  add('damage', `A hit hurts the ${rider}, not the ${mount}`, 0.5, (s) => { away(s); s.was = [s.mob.health, s.mount.health]; s.hit(3); },
    (s) => { s.checkDetail = `${rider} ${s.was[0]} to ${s.mob.health}, ${mount} ${s.was[1]} to ${s.mount.health}`; return s.mob.health < s.was[0] && s.mount.health === s.was[1]; });
  add('death', `The ${rider} is killed: it drops its things, and the ${mount} lives on`, 2, (s) => { away(s); s.hit(1000); },
    (s) => s.mob.health <= 0 && s.mount.health > 0 && !s.mount.rider);
  return cases;
}
