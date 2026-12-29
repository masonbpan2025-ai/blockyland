// Voxel Dash: losing blows the player up and starts the next attempt by itself; Escape returns to the main screen.
// The Dash Inspector's cases, on the game's own levels, and what the page does with a key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dashCases } from '../src/mods/voxel-dash/client/inspectorCases.js';
import { createGame, RESTART_SECONDS } from '../src/mods/voxel-dash/server/game.js';
import { keyAction } from '../src/mods/voxel-dash/client/keys.js';
import { explosionPuffs, EXPLOSION_FRAMES } from '../src/mods/voxel-dash/client/explosion.js';

for (const c of dashCases()) test(`Dash Inspector: ${c.title}`, () => { const r = c.check(); assert.ok(r.ok, r.detail); });

const button = (g, id) => g.input(0, { type: 'button', id });
const lose = (g) => { for (let i = 0; i < 6000 && g.snapshot().phase !== 'dead'; i++) g.update(1 / 60); assert.equal(g.snapshot().phase, 'dead'); };

test('a press does not cut the blast short; R does', () => {
  const g = createGame(); button(g, 'start'); lose(g);
  g.input(0, { type: 'jump', down: true }); g.update(0.1);
  assert.equal(g.snapshot().phase, 'dead');
  button(g, 'retry');
  assert.deepEqual([g.snapshot().phase, g.snapshot().attempt], ['play', 2]);
});

test('left while blown up, the next attempt waits, paused, at its start', () => {
  const g = createGame(); button(g, 'start'); lose(g); button(g, 'pause'); g.update(0.2);
  assert.deepEqual([g.snapshot().phase, g.snapshot().attempt, g.snapshot().x], ['paused', 2, 0]);
});

test('the best distance of a lost run is kept over the restart; in Practice it restarts at the checkpoint', () => {
  const g = createGame(); button(g, 'practice'); button(g, 'start'); g.update(0.1); button(g, 'checkpoint');
  const at = g.snapshot().checkpoint; lose(g); g.update(0.1);
  for (let t = 0; t <= RESTART_SECONDS; t += 0.1) g.update(0.1);
  assert.ok(g.snapshot().best[0] > 0 && at > 0 && g.snapshot().x >= at && g.snapshot().x < at + 80);
});

test('the keys, and the blast in its pictures and its second', () => {
  for (const phase of ['play', 'paused', 'dead', 'complete']) assert.equal(keyAction('Escape', phase), 'menu');
  assert.equal(keyAction('KeyP', 'play'), 'pause');
  assert.equal(keyAction('KeyR', 'menu'), null);
  assert.equal(keyAction('Enter', 'menu'), 'start');
  for (let age = 0; age < 1; age += 0.01) for (const p of explosionPuffs(age)) assert.ok(p.frame >= 0 && p.frame < EXPLOSION_FRAMES && p.size > 0);
  assert.equal(explosionPuffs(RESTART_SECONDS).length, 0, 'over when the next attempt starts');
});
