// BUILD_TRIALS: the benchmark reel's cut list and clocks (src/cinema/skillTests/trials/harness/reel.js) and the price of a
// trial's tokens (film/guides/tests/BUILD_TRIALS/tools/score.mjs). Expected values are worked by hand from
// film/guides/tests/BUILD_TRIALS/BENCH_STORY.md (plan frames at 30 fps), PLAN.md section 7 and DeepSeek's price list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REEL, REEL_FRAMES, REEL_END, reelAt, clockOf, shotAt } from '../src/cinema/skillTests/trials/harness/reel.js';
import { costOf } from '../film/guides/tests/BUILD_TRIALS/tools/score.mjs';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);

test('the reel is the twelve shots of BENCH_STORY.md: 501 frames, 16.7 s', () => {
  assert.equal(REEL.length, 12); assert.equal(REEL_FRAMES, 501); near(REEL_END, 16.7);
  // R10 starts after 81 + 60 + 42 + 48 + 18 + 30 + 27 + 16 + 20 = 342 frames; it is plan frames 1176-1212 (S37 + S38)
  const r10 = REEL[9]; assert.equal(r10.id, 'R10'); near(r10.at, 342 / 30); near(r10.planAt, 39.2); near(r10.planEnd, 40.4); assert.deepEqual(r10.plan, ['f3b', 'f3c']);
  assert.equal(shotAt(16.69).id, 'R12'); assert.equal(shotAt(0).id, 'R01'); assert.equal(shotAt(2.7).id, 'R02');
});

test('a reel time maps to its shot, frame, plan time and battle time', () => {
  const a = reelAt(6.1 + 26 / 30);   // R04 (S10, plan 13.50) frame 26
  assert.equal(a.shot.id, 'R04'); near(a.f, 26, 1e-6); near(a.t, 13.5 + 26 / 30); near(a.s, a.t);
});

test("R10's slow motion: 15 frames at a fifth from the cut into S38, then the clock runs on 0.4 s behind", () => {
  const c = clockOf(REEL[9]), at = 1184 / 30;
  near(c(39.3), 39.3);                         // before: the plan's clock
  near(c(at + 10 / 30), at + 2 / 30);          // 10 film frames in: 2 scene frames
  near(c(at + 15 / 30), at + 3 / 30);          // the slow's end
  near(c(40.3), 40.3 - .4);                    // after: 12 frames (0.4 s) lost
  near(clockOf(REEL[0])(1.234), 1.234);        // every other shot: the identity
});

test('a trial is priced by PLAN.md section 7 and DeepSeek V4.1 Flash by window and cache', () => {
  // 145 cache misses at $0.15, 22,400 hits at $0.003 and 2 out at $0.60 per million, off-peak
  near(costOf({ model: 'deepseek-flash', tokens: { offpeak: { in: 145, cacheRead: 22400, out: 2 } } }).usd, (145 * .15 + 22400 * .003 + 2 * .6) / 1e6, 1e-12);
  near(costOf({ model: 'deepseek-flash', tokens: { peak: { in: 1e6, cacheRead: 1e6, out: 1e6 } } }).usd, .30 + .006 + 1.2, 1e-9);
  near(costOf({ model: 'claude-opus-5-5', tokens: { in: 1e6, out: 1e6 } }).usd, 24);
  near(costOf({ model: 'opus', tokens: { total: 1e6 } }).usd, .9 * 4 + .1 * 20);   // the blended rate: 90 % in, 10 % out
  near(costOf({ model: 'haiku', tokens: { in: 1e6, out: 1e6 }, bigContext: true }).usd, 3);
});
