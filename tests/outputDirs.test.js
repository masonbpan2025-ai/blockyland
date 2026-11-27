// Generated output is grouped by what it belongs to (scripts/outputDirs.mjs): outputs/<theme>/<name>.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { themeOf, outputDir } from '../scripts/outputDirs.mjs';

describe('output folders', () => {
  it('put each film, run and tool output with its theme', () => {
    const expected = {
      'iron-door': 'iron-door', 'iron-door--cine=off': 'iron-door', 'irondoor-comic': 'iron-door', 'iron-door-voices': 'iron-door', 'civ-irondoor-keyframes': 'iron-door',
      'arena-5v5': 'agent-arena', 'arena-series-bedwars-five-r2': 'agent-arena', 'bedwars-layouts': 'agent-arena',
      'agent-expedition': 'agent-expedition', 'agent-expedition-dry10-haiku': 'agent-expedition', 'horizon-gemini10': 'agent-expedition',
      'civ-1500': 'civ', 'civ-weddings-keyframes': 'civ', 'stump-claude': 'claude-films', 'test-reel--phase=5': 'cinema-lab',
      'BlockyBuilder': 'building', 'agent-control-live': 'agent-control', 'fight-reference': 'references', 'knockback-unit.log': 'test-logs',
    };
    for (const [name, theme] of Object.entries(expected)) assert.equal(themeOf(name), theme, name);
  });
  it('leaves anything unknown in misc rather than at the top', () => {
    assert.equal(themeOf('something-new'), 'misc');
  });
  it('gives the folder under outputs/<theme>/<name>', () => {
    assert.deepEqual(outputDir('iron-door').split(path.sep).slice(-3), ['outputs', 'iron-door', 'iron-door']);
  });
  it('puts a series episode in its own folder inside the theme', () => {
    const ep1 = ['outputs', 'broken-blocks', 'episode 1 - Ashes of the Oath'];
    assert.deepEqual(outputDir('broken-blocks-gemini4').split(path.sep).slice(-4), [...ep1, 'broken-blocks-gemini4']);
    assert.deepEqual(outputDir('broken-blocks-gemini4-comic').split(path.sep).slice(-4), [...ep1, 'broken-blocks-gemini4-comic']);
    assert.deepEqual(outputDir('broken-blocks-1').split(path.sep).slice(-4), [...ep1, 'broken-blocks-1']);
    // an episode not listed yet stays at the theme's top, never in episode 1's folder
    assert.deepEqual(outputDir('broken-blocks-10').split(path.sep).slice(-3), ['outputs', 'broken-blocks', 'broken-blocks-10']);
  });
});
