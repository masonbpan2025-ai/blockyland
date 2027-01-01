// Bad Omen and what it turns into (https://minecraft.wiki/w/Bad_Omen, /Raid_Omen, /Trial_Omen).
//
//   * In a village Bad Omen turns into Raid Omen of the same level, for 30 seconds; when that runs out the raid begins,
//     where the village was entered, wherever the player is by then. Milk or death before that calls it off. Not on
//     Peaceful, nor for a spectator. From level II the raid has a wave more.
//   * A trial spawner that sees a player with Bad Omen turns it into Trial Omen, for 15 minutes a level, or what was
//     left of a Trial Omen if that is longer. What it does to the spawners is in trialSpawner.js.
export const RAID_OMEN_SECONDS = 30;
export const TRIAL_OMEN_SECONDS = 15 * 60;
/** A villager this near makes it a village. */
export const VILLAGE_RANGE = 32;

const villageNear = (mobs, position) => (mobs ?? []).find((m) => m.type === 'villager' && m.health !== 0 && m.mesh?.position?.distanceTo(position) < VILLAGE_RANGE)?.mesh.position ?? null;

/** Every frame: a player with Bad Omen who is in a village gets Raid Omen for it. Returns whether that happened. */
export function omenInVillage(player, mobs, { difficulty = 'normal', raids = null } = {}) {
  if (!player.hasStatusEffect?.('bad_omen') || player.isDead || player.gamemode === 'spectator' || difficulty === 'peaceful' || raids?.isRaidActive) return false;
  const village = villageNear(mobs, player.position);
  if (!village) return false;
  const level = player.statusEffects.get('bad_omen').level ?? 1;
  player.clearStatusEffect('bad_omen');
  player.applyStatusEffect('raid_omen', RAID_OMEN_SECONDS, level);
  const omen = player.statusEffects.get('raid_omen');
  if (omen) omen.village = { x: village.x, y: village.y, z: village.z };
  return true;
}

/** An effect of the player's has run out (player.js onEffectExpired): Raid Omen's end is the raid's beginning. */
export function omenExpired(effect, data, { player, mobs, raids, difficulty = 'normal' }) {
  if (effect !== 'raid_omen' || player.isDead || difficulty === 'peaceful' || !raids || raids.isRaidActive) return false;
  // One given by a command has no village of its own: the one the player is in, if any.
  const village = data.village ?? villageNear(mobs, player.position);
  if (!village) return false;
  raids.startRaid(player, player.position.clone().set(village.x, village.y, village.z), { level: data.level ?? 1 });
  return true;
}

/** Does this player bring an ominous trial? */
export const isOminous = (player) => Boolean(player?.hasStatusEffect?.('bad_omen') || player?.hasStatusEffect?.('trial_omen'));

/** A trial spawner has seen the player: Bad Omen is used up for Trial Omen. */
export function omenAtTrial(player) {
  const bad = player.statusEffects?.get?.('bad_omen');
  if (!bad) return false;
  const seconds = Math.max(TRIAL_OMEN_SECONDS * (bad.level ?? 1), player.statusEffects.get('trial_omen')?.duration ?? 0);
  player.clearStatusEffect('bad_omen');
  player.applyStatusEffect('trial_omen', seconds, 1);
  return true;
}
