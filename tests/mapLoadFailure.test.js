// A map or mod load that throws takes its loading cover down.
//
// When a designed world's mod failed to start (Blocky Snake's view threw while it was being built), the play button
// caught the error and wrote "Load failed: ..." in the menu -- behind the loading cover, which nothing hid. The cover
// stayed at its last stage, "Finalising world, 98%", for ever, and the load looked like one that never ended.
//
// main.js needs a browser to import, so this runs the game's own two methods, taken from the source, against a
// stand-in game and checks what a player would see: the cover gone, the error passed on, the world not ready.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { markFailed, createLifecycle } from '../src/worldLifecycle.js';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
function method(signature) {
  const at = main.indexOf(`\n  ${signature}`);
  assert.ok(at >= 0, `main.js has ${signature}`);
  return main.slice(at, main.indexOf('\n  }\n', at) + 4);
}
const GameMethods = new Function('yieldToBrowser', 'markFailed',
  `return class { ${method('async loadMapWithProgress(')} ${method('abandonMapLoad(err) {')} };`)(async () => {}, markFailed);

function standInGame() {
  const game = new GameMethods();
  const seen = { stages: [], hidden: 0, warmed: 0, settled: 0 };
  Object.assign(game, {
    lifecycle: createLifecycle(),
    worldReady: false,
    overlay: { visible: false, show() { this.visible = true; }, set(p, s) { seen.stages.push([p, s]); }, hide() { this.visible = false; seen.hidden++; } },
    settleLighting: async () => { seen.settled++; },
    warmUpWorld: async () => { seen.warmed++; },
    syncViewportSize() {},
    camera: {},
  });
  return { game, seen };
}

test('a load that throws hides its cover and passes the error on', async () => {
  const { game, seen } = standInGame();
  const failure = new TypeError('the mod view could not start');
  await assert.rejects(game.loadMapWithProgress(async (progress) => {
    progress(98, 'Finalising world');
    throw failure;
  }, { title: 'Loading Mod' }), failure, 'the caller gets the error, to show "Load failed"');
  assert.equal(game.overlay.visible, false, 'the cover is down, so the message can be read');
  assert.equal(seen.hidden, 1);
  assert.equal(game.worldReady, false);
  assert.equal(game.lifecycle.phase, 'failed');
  assert.match(game.lifecycle.error, /could not start/);
  assert.equal(seen.warmed, 0, 'nothing goes on to warm up a world that did not load');
});

test('a load that works still lifts its cover once, after the world is ready', async () => {
  const { game, seen } = standInGame();
  const result = await game.loadMapWithProgress(async (progress) => { progress(98, 'Finalising world'); return 'loaded'; }, { title: 'Loading Mod' });
  assert.equal(result, 'loaded');
  assert.equal(game.overlay.visible, false);
  assert.equal(seen.hidden, 1);
  assert.equal(game.worldReady, true);
  assert.equal(game.lifecycle.phase, 'ready');
  assert.deepEqual([seen.settled, seen.warmed], [1, 1]);
});
