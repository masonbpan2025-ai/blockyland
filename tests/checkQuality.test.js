import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { clipProcess, checkQuery } from '../film/scripts/check-quality.mjs';

const PLAN = ['| 0 | the logo | — | 18 s | speed, **last** | — |', '| 6 | one arrow, a battle remembered | mound | 32 s | speed | x |', '| 7 | the door | bridge | 58 s | **battle** | x |'].join('\n');
test('the plan says which clips are battles', () => {
  assert.deepEqual([0, 6, 7, 9].map(n => clipProcess(PLAN, n)), ['speed', 'speed', 'battle', null]);
});
test('speed clips are drawn at check quality, battle clips in full, and a flag overrules', { skip: !existsSync('src/cinema/broken-blocks/episode-7/PLAN.md') }, () => {
  const script = pathToFileURL('src/cinema/broken-blocks/episode-7/clips/frames-any.mjs').href, ask = (n, ...flags) => checkQuery(script, `broken-blocks-ep7-clip${n}.html`, flags) !== '';
  assert.deepEqual([ask('09'), ask('07'), ask('09', '--full'), ask('07', '--check')], [true, false, false, true]);
});
test('a test picture is the preview\'s size, an export the film\'s', async () => {
  const load = async (search, n) => { globalThis.location = { search }; try { return await import(`../src/cinema/claudeStage.js?${n}`); } finally { delete globalThis.location; } };
  const check = await load('?export&check', 1), full = await load('?export', 2);
  assert.deepEqual([check.FRAME.width, check.FRAME.supersample, check.cineSettings(true).samples], [1280, 1, 1]);
  assert.deepEqual([full.FRAME.width, full.FRAME.supersample, full.cineSettings(true).samples], [1920, 2, 16]);
});
