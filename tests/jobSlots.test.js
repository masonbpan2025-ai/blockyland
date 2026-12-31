import test from 'node:test';
import assert from 'node:assert/strict';
import { costOf, episodeOf, labelOf, lineOf, pollOf, quoted, turnOf } from '../film/scripts/job-slots.mjs';

test('a job names its episode, however its label says it', () => {
  assert.equal(episodeOf('on-bundle frames-cine.mjs outputs\\broken-blocks\\episode 6 - The Southern Hegemon\\x'), '6');
  assert.equal(episodeOf('build-theater broken-blocks-ep12-clip07.html'), '12'); assert.equal(episodeOf('shader stills'), '');
});
test('the pictures asked for make the cost', () => {
  assert.equal(costOf(['a.mjs', 'page.html', 'out']), 30); assert.equal(Math.round(costOf(['x', '1,2.5,3', 'out'])), 34);
});
test('a small job passes a long one, a long one is not passed for ever, episodes take turns', () => {
  const t = 1e12, long = turnOf(t, costOf([Array(235).fill(1).join(',')]), 0), small = costOf([Array(20).fill(1).join(',')]);
  assert.ok(turnOf(t + 5 * 60e3, small, 0) < long); assert.ok(turnOf(t + 20 * 60e3, small, 0) > long);
  assert.ok(turnOf(t + 1000, small, 0) < turnOf(t, small, 5));
});
test('a waiting job knows its place from the names alone; a dead job before it does not count and is named', () => {
  const names = ['page-wait-000000000000300-7.json', 'page-wait-000000000000100-5.json', 'page-wait-000000000000200-6.json', 'build-wait-000000000000050-9.json', 'page-slot-1.lock', 'queue.log'];
  const line = lineOf(names, 'page', 7, pid => pid !== 5);
  assert.deepEqual(line, { there: true, ahead: 1, dead: ['page-wait-000000000000100-5.json'], locks: ['page-slot-1.lock'] });
  assert.equal(lineOf(names, 'page', 8, () => true).there, false);
  assert.equal(pollOf(0, 3), 2000); assert.equal(pollOf(40, 3), 15000);
});
test('a wrapped command keeps its episode in its name; a batch of one episode lets the others in', () => {
  const l = labelOf(['C:/Program Files/Git/bin/bash.exe', '/c/Users/x/Minecraft_in_browser/src/cinema/broken-blocks/episode-9/clips/pageJob.sh', 'p26']);
  assert.equal(l, 'bash src/cinema/broken-blocks/episode-9/clips/pageJob.sh p26'); assert.equal(episodeOf(l), '9');
  assert.ok(turnOf(1e12 + 10 * 60e3, 30, 0) < turnOf(1e12, 30, 5));
});
test('stretches count their pictures; a lone number or a width does not', () => {
  assert.equal(costOf(['22', '0:2:5,41.8:42.4:10', '800']), 30 + 1.2 * 18); assert.equal(costOf(['22', '800']), 30);
});
test('a wrapped argument with spaces stays one argument, quoted by the caller or not', () => {
  assert.equal(quoted('outputs/episode 7 - The Brittle Peace/x'), '"outputs/episode 7 - The Brittle Peace/x"'); assert.equal(quoted('"C:/Program Files/a.exe"'), '"C:/Program Files/a.exe"'); assert.equal(quoted('--run'), '--run');
});
