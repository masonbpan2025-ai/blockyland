// How a trial spawner and a vault look and shine by what they are doing: Java's block states and their pictures.
import { BLOCKS, BLOCK_DEFS } from './blocks.js';

const SPAWNER = BLOCKS.TRIAL_SPAWNER, VAULT = BLOCKS.VAULT;
const DIRECTIONS = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
const both = (names) => names.flatMap((n) => [`${n}.png`, `${n}_ominous.png`]);
// Every picture a state needs, for the atlas (textures.js): the definitions name only the idle ones.
BLOCK_DEFS[SPAWNER].stateTextures = both(['trial_spawner_top_active', 'trial_spawner_side_active', 'trial_spawner_top_inactive', 'trial_spawner_side_inactive', 'trial_spawner_top_ejecting_reward']);
BLOCK_DEFS[VAULT].stateTextures = both(['vault_front_off', 'vault_front_on', 'vault_front_ejecting', 'vault_side_off', 'vault_side_on', 'vault_top', 'vault_top_ejecting', 'vault_bottom']);

export const hasLook = (id) => id === SPAWNER || id === VAULT;

/** A state's pictures: `top`, `bottom`, `side`, `front`, and the light it gives. `phase` as trialSpawner.js names them. */
export function lookOf(id, { phase = null, ominous = false } = {}) {
  const o = ominous ? '_ominous' : '';
  if (id === SPAWNER) {
    const idle = phase === null || phase === 'cooldown', giving = phase === 'giving', s = idle ? 'inactive' : 'active';
    return { top: `trial_spawner_top_${giving ? 'ejecting_reward' : s}${o}.png`, side: `trial_spawner_side_${s}${o}.png`, bottom: 'trial_spawner_bottom.png', light: idle ? 0 : phase === 'waiting' ? 4 : 8 };
  }
  const on = phase === 'active' || phase === 'giving';
  return { top: `vault_top${phase === 'giving' ? '_ejecting' : ''}${o}.png`, bottom: `vault_bottom${o}.png`, side: `vault_side_${on ? 'on' : 'off'}${o}.png`,
    front: `vault_front_${phase === 'giving' ? 'ejecting' : on ? 'on' : 'off'}${o}.png`, light: on ? 12 : 6 };
}

/** The look of the block at a place in the world, with which way its front is. A block nobody set up is idle. */
export function lookAt(world, id, x, y, z) {
  const key = `${x},${y},${z}`, data = world.structureOrientations?.get(key), state = world.trialStates?.get(key);
  const look = lookOf(id, state ?? { phase: id === SPAWNER && data?.trialSpawner ? 'waiting' : null, ominous: Boolean(data?.vault?.ominous) });
  look.facing = DIRECTIONS[data?.facing] ?? DIRECTIONS.north;
  return look;
}

/** The picture on the side of the block that `normal` points out of. */
export function pictureOn(look, normal) {
  if (normal[1]) return normal[1] > 0 ? look.top : look.bottom;
  return look.front && normal[0] === look.facing[0] && normal[2] === look.facing[1] ? look.front : look.side;
}

/** The game's textures, with this look's pictures for the block's own (createBlockGeometry). */
// (Its boxes call the +Z side north.)
const BOX = { east: [1, 0, 0], west: [-1, 0, 0], top: [0, 1, 0], bottom: [0, -1, 0], north: [0, 0, 1], south: [0, 0, -1] };
export const dressed = (textures, look) => ({ getFaceUVs: (id, face) => textures.getFaceUVs(pictureOn(look, BOX[face] ?? BOX.east)) });

/** Remember what the block is doing, and draw its chunk again if that changed how it looks. */
export function setTrialState(world, x, y, z, phase, ominous) {
  const states = world.trialStates ??= new Map(), key = `${x},${y},${z}`, was = states.get(key);
  if (was && was.phase === phase && was.ominous === ominous) return;
  states.set(key, { phase, ominous });
  const chunk = world.getChunk?.(Math.floor(x / 16), Math.floor(z / 16));
  if (chunk) chunk.dirty = true;
}
