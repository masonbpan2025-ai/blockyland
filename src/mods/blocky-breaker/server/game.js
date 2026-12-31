// Blocky Breaker's authority, in the engine's game-package shape (docs/creating-mods.md, section 3): createGame(options)
// with input, release, update and snapshot. The rules are logic/world.js.

import { createWorld } from '../logic/world.js';
import { autopilotTarget } from '../logic/autopilot.js';
import { PADDLES } from '../logic/blocks.js';
import { STAGES } from '../logic/stages.js';

export function createGame(options = {}) {
  let seed = Number.isInteger(options.seed) ? options.seed : 20261230, runs = 0, autopilot = options.autopilot === true;
  const world = createWorld({ seed, paddle: options.paddle });

  function button(intent) {
    switch (intent.id) {
      case 'start': {
        const stage = Number.isInteger(intent.stage) && STAGES[intent.stage] ? intent.stage : 0;
        world.start({ stage, seed: (seed + ++runs * 7919) >>> 0 });
        return true;
      }
      case 'launch': return world.launch();
      case 'pause': return world.pause(true);
      case 'resume': return world.pause(false);
      case 'menu': world.toMenu(); return true;
      case 'autopilot': autopilot = intent.on === true; return true;
      default: return false;
    }
  }

  return {
    input(slot, intent) {
      if (slot !== 0 || !intent || typeof intent !== 'object') return false;
      switch (intent.type) {
        case 'aim': return world.aim(intent.x);
        case 'steer': return world.steer(intent.dir);
        case 'paddle': return typeof intent.name === 'string' && Object.hasOwn(PADDLES, intent.name) && world.setPaddle(intent.name);
        case 'button': return button(intent);
        default: return false;
      }
    },
    release(slot) { if (slot === 0) world.steer(0); },
    update(dt) {
      if (autopilot) { world.launch(); world.aim(autopilotTarget(world.state)); }
      world.advance(dt);
    },
    drainEvents: () => world.drainEvents(),
    snapshot: () => ({ ...structuredClone(world.state), multiplier: world.multiplier(), scene: [], terrain: [] }),
    /** The live state, for drawing every frame without a copy. Read only. */
    get state() { return world.state; },
    get multiplier() { return world.multiplier(); },
    get phase() { return world.state.phase; },
  };
}
