// Pausing: the world, its timers and its sounds stand still, and go on afterwards (gamePause.js, audio.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GamePause, gameTimeout } from '../src/gamePause.js';
import { pauseScenarios } from '../src/pauseScenarios.js';

for (const s of pauseScenarios()) test(`Player Inspector: ${s.title}`, () => { const r = s.run(); assert.ok(r.ok, r.detail); });

test('no pause outside a running world, and pausing saves the map being played', () => {
  const calls = [];
  const game = { worldReady: false, ui: { pauseModal: { classList: { contains: () => false } }, isModalOpen: () => true },
    sounds: { setPaused: (on) => calls.push(on) }, savedMaps: { checkpoint: () => calls.push('saved') } };
  const pause = new GamePause(game);
  assert.equal(pause.update(), false);
  game.worldReady = true;
  assert.equal(pause.update(), true);
  assert.equal(pause.update(), true);
  assert.deepEqual(calls, [true, 'saved'], 'told once');
  game.worldReady = false; // left for the title screen
  assert.equal(pause.update(), false);
  assert.deepEqual(calls, [true, 'saved', false]);
});

test('a timer in the world waits for the pause to end', async () => {
  const game = { pause: { paused: true } };
  let done = false;
  gameTimeout(game, () => { done = true; }, 5);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(done, false);
  game.pause.paused = false;
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(done, true);
});

test('the game loop asks before it simulates anything', () => {
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const loop = main.slice(main.indexOf('  animate() {'));
  const stop = loop.indexOf('if (paused) { this.drawPaused(); return; }');
  assert.ok(stop > 0 && stop < loop.indexOf('.update(dt'), 'a paused frame returns before the first update');
});
