// Blocky Tanks' authority, in the engine's game-package shape (docs/creating-mods.md, section 3): createGame(options)
// with input, release, update and snapshot. Pure: it runs in the page (client/view.js), in the engine's mod worker
// and in the tests. The rules are logic/world.js; the bots are logic/bots.js.
//
// update(dt) advances the match in fixed 60 Hz steps; `alpha` is how far the clock is into the next step, for the
// view to draw between two steps. `world` is the live match, for the view to draw (read-only for it).

import { createWorld, stepWorld, describe, spawnPlayer, setPlayerInput, spendStat, chooseUpgrade, playerChat, STEP } from '../logic/world.js';

export { STEP };

export function createGame(options = {}) {
  const seed = Number.isInteger(options.seed) ? options.seed >>> 0 : 20261216;
  const bots = Number.isInteger(options.bots) ? Math.max(0, Math.min(30, options.bots)) : 19;
  const world = createWorld({ seed, bots });
  let clock = 0;

  /** One intent from slot 0 (the one player). Unknown or malformed intents are refused with false. */
  function input(slot, intent) {
    if (slot !== 0 || !intent || typeof intent !== 'object') return false;
    const player = world.player;
    switch (intent.type) {
      case 'spawn': return spawnPlayer(world, intent.name);
      case 'move': setPlayerInput(world, { mx: intent.x, mz: intent.z }); return Boolean(player);
      case 'aim': setPlayerInput(world, { ax: intent.x, az: intent.z }); return Boolean(player);
      case 'fire': setPlayerInput(world, { fire: intent.down }); return Boolean(player);
      case 'autofire':
        if (!player) return false;
        player.input.autofire = typeof intent.on === 'boolean' ? intent.on : !player.input.autofire;
        return true;
      case 'ability':
        if (!player?.alive) return false;
        player.input.ability = true;
        return true;
      case 'stat': return spendStat(world, player, Number.isInteger(intent.index) ? intent.index : intent.key);
      case 'upgrade': return chooseUpgrade(world, player, intent.classId);
      case 'chat': return playerChat(world, intent.text);
      default: return false;
    }
  }

  /** Advance by `dt` seconds (at most a quarter of a second at once). Returns the number of steps taken. */
  function update(dt) {
    clock += Math.min(Math.max(Number(dt) || 0, 0), 0.25);
    let steps = 0;
    while (clock >= STEP && steps < 8) { stepWorld(world, STEP); clock -= STEP; steps++; }
    if (steps === 8) clock = 0;
    return steps;
  }

  /** Events since the last call, then forgotten. */
  function drainEvents() {
    const out = world.events;
    world.events = [];
    return out;
  }

  return {
    input, update, drainEvents,
    snapshot: () => describe(world),
    /** A player who leaves lets go of every held control. */
    release() { setPlayerInput(world, { mx: 0, mz: 0, fire: false }); },
    get world() { return world; },
    get alpha() { return clock / STEP; },
  };
}
