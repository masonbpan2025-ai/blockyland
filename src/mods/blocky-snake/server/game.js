// Blocky Snake's authority, in the engine's game-package shape (docs/creating-mods.md, section 3): createGame(options)
// with input, release, update and snapshot. Pure: it runs in the page (client/view.js), in the engine's mod worker
// and in the tests. The rules are logic/snakeLogic.js; the AI Agent is logic/snakeAI.js.

import { createSnakeLogic, BOARD_SIZES, SPEEDS, DIRECTIONS } from '../logic/snakeLogic.js';
import { createSnakeAI } from '../logic/snakeAI.js';

export { BOARD_SIZES, SPEEDS };

export function createGame(options = {}) {
  let sizeName = BOARD_SIZES[options.size] ? options.size : 'standard';
  let speedName = SPEEDS[options.speed] ? options.speed : 'normal';
  let seed = Number.isInteger(options.seed) ? options.seed : 20261213;
  let runs = 0, agent = false, events = [];
  const logic = createSnakeLogic({ ...BOARD_SIZES[sizeName], speed: SPEEDS[speedName], seed });
  const ai = createSnakeAI();

  function setAgent(on) {
    agent = Boolean(on);
    logic.setAutopilot(agent ? ai : null);
    return agent;
  }

  /** Begin a fresh run. Each run draws a new apple sequence from the seed. */
  function start({ go = false } = {}) {
    runs++;
    logic.start({ seed: (seed + runs * 7919) >>> 0 });
    if (go || agent) logic.go();
    events = [{ type: 'start' }];
    return true;
  }

  function input(slot, intent) {
    if (slot !== 0 || !intent || typeof intent !== 'object') return false;
    switch (intent.type) {
      case 'turn': {
        if (!DIRECTIONS[intent.dir]) return false;
        // A steer from the player takes the wheel back from the AI Agent.
        if (agent && intent.manual !== false) { setAgent(false); events.push({ type: 'agent', on: false }); }
        return logic.turn(intent.dir);
      }
      case 'button':
        switch (intent.id) {
          case 'start': return start({ go: Boolean(intent.go) });
          case 'go': return logic.go();
          case 'pause': return logic.pause(logic.phase === 'playing') !== null;
          case 'resume': logic.pause(false); return true;
          case 'agent': setAgent(typeof intent.on === 'boolean' ? intent.on : !agent); if (agent && logic.phase === 'ready') logic.go(); return true;
          default: return false;
        }
      case 'settings': {
        let changed = false;
        if (intent.speed && SPEEDS[intent.speed]) { speedName = intent.speed; logic.speed = SPEEDS[speedName]; changed = true; }
        if (intent.size && BOARD_SIZES[intent.size] && intent.size !== sizeName) {
          sizeName = intent.size; logic.configure({ ...BOARD_SIZES[sizeName], speed: SPEEDS[speedName] });
          events.push({ type: 'board' });
          changed = true;
        }
        return changed;
      }
      default: return false;
    }
  }

  /** Advance by `dt` seconds. Returns the step events (turned, ate, died, won). */
  function update(dt) {
    const steps = logic.advance(dt);
    for (const step of steps) {
      if (step.turned) events.push({ type: 'turn' });
      if (step.ate) events.push({ type: 'eat', x: step.ate.x, y: step.ate.y });
      if (step.died) events.push({ type: 'die', cause: step.died });
      if (step.won) events.push({ type: 'win' });
    }
    return steps;
  }

  /** Events since the last call, then forgotten. */
  function drainEvents() { const out = events; events = []; return out; }

  function snapshot() {
    return { ...logic.snapshot(), size: sizeName, speedName, agent, runs };
  }

  return {
    input, update, snapshot, drainEvents,
    release() {},
    get phase() { return logic.phase; },
    get agent() { return agent; },
  };
}
