// Creative has the four difficulties too: chosen when a world is made, kept, and none of them lets anything hurt the player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIFFICULTIES, normaliseSettings } from '../src/sessionSettings.js';
import { worldDifficultyHint } from '../src/difficultyHints.js';
import { UIManager } from '../src/ui.js';
import { showcasePlayer } from '../src/playerShowcase.js';

test('the world setup screen offers the difficulty for Survival and Creative, not for Hardcore', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document'), els = {};
  const el = () => ({ style: {}, textContent: '', on: null, classes: new Set(), classList: { toggle() {} }, addEventListener(_, f) { this.on = f; } });
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: { getElementById: (id) => (els[id] ??= el()) } });
  try {
    const ui = Object.create(UIManager.prototype), click = (id) => els[id].on({ stopPropagation() {} });
    ui.bindWorldModeControls();
    for (const [mode, shown] of [['creative', ''], ['hardcore', 'none'], ['survival', '']]) {
      click(`world-mode-${mode}`);
      assert.equal(els['world-difficulty-section'].style.display, shown, mode);
    }
    click('world-mode-creative');
    for (const d of DIFFICULTIES) {
      click(`world-difficulty-${d}`);
      assert.equal(ui.selectedWorldDifficulty, d);
      assert.equal(els['world-difficulty-hint'].textContent, worldDifficultyHint('creative', d));
    }
  } finally { if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document; }
});

test('a Creative world keeps the difficulty it is given, and the player its powers', () => {
  for (const difficulty of DIFFICULTIES) {
    assert.deepEqual([normaliseSettings({ gameMode: 'creative', difficulty })].map((s) => [s.gameMode, s.difficulty]), [['creative', difficulty]]);
    const p = showcasePlayer();
    p.game = { difficulty, settings: {}, gamerules: {}, entities: {} };
    p.setGameMode('creative');
    p.health = 20; p.isDead = false;
    for (const type of ['zombie', 'arrow', 'fall', 'explosion', 'fire', 'drowning', 'starvation']) p.takeDamage(50, null, type);
    assert.equal(p.health, 20, difficulty);
    p.lastSpacePress = -1e9;
    p.spacePressed(0); p.spacePressed(100);
    assert.equal(p.isFlying, true, `flies on ${difficulty}`);
  }
  assert.match(readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8'), /difficulty: chosenDifficulty/);
});
