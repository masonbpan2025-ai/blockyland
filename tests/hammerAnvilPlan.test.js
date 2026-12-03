// The Hammer and Anvil's battle plan against its cut (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, section 5.2):
// the plan (src/cinema/skillTests/hammerAnvilPlan.js) is played forward once with the film's own script, and every event
// the film shows must fall inside the shot that shows it. The expected windows are the annotated story's (written by
// hand from its shot list); the same rows are printed by film/guides/tests/ARMY_RUSH_BATTLE/study-hammer-anvil.mjs.
// No browser. The battle takes about 8 s to play.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyRows } from '../film/guides/tests/ARMY_RUSH_BATTLE/study-hammer-anvil.mjs';
import { playBattle, BANDS, bandMarks, lensAt } from '../src/cinema/skillTests/hammerAnvilShots.js';
import { CUT, T as ST, BIG_VIEWS } from '../src/cinema/skillTests/hammerAnvilStory.js';

const B = playBattle(), rows = studyRows(B);

test('the cut is the annotated story\'s: 46 shots, 54.0 s, five big views of 9.1 s in all, each followed by a close shot', () => {
  assert.equal(CUT.length, 46);
  assert.ok(Math.abs(CUT.end - 54.0) < 1e-9, `the film is ${CUT.end} s`);
  const len = id => { const i = CUT.findIndex(c => c.id === id); return (CUT[i + 1]?.at ?? CUT.end) - CUT[i].at; };
  assert.ok(Math.abs(BIG_VIEWS.reduce((s, id) => s + len(id), 0) - 9.1) < 1e-6, 'the big views are 9.1 s in all');
  for (const id of BIG_VIEWS) { assert.ok(len(id) >= 1.3 - 1e-9 && len(id) <= 2.7 + 1e-9, `${id} is ${len(id).toFixed(2)} s (a big view is 1.3 to 2.7 s)`); const next = CUT[CUT.findIndex(c => c.id === id) + 1]; assert.ok(next && !BIG_VIEWS.includes(next.id), `${id} is followed by a close shot`); }
});

test('every event of the battle falls inside the shot that shows it (the annotated story, section 5.2)', () => {
  const bad = rows.filter(r => !r.ok);
  assert.deepEqual(bad.map(r => `${r.name} | ${r.window} | ${r.got}`), []);
});

test('the times the plan writes: the orders, the champions\' pass, the cut from the saddle', () => {
  const frame = (id, t) => Math.round((t - ST[id]) * 30);
  // the plan's table of 2.3, by hand: Haldor's sword up on S03's frame 20, the chief's axe on S04's frame 21, the captain's arm on S07's frame 12 and S24's frame 5
  assert.equal(frame('order', 4.367), 20); assert.equal(frame('chief', 6.40), 21); assert.equal(frame('firstVolley', 10.40), 12); assert.equal(frame('archersOrder', 28.167), 5);
  const cut = rows.find(r => r.name.startsWith('the first mounted blow')); assert.match(cut.got, /\(f1[2-9]\)|\(f20\)/, cut.got);
});

test('every close lens of a band stands on the south side of its subjects, the sun (bearing 168) within 65 degrees of straight behind it', () => {
  for (const [id, band] of Object.entries(BANDS)) {
    assert.ok(band.beta >= 105 && band.beta <= 230, `${id}: the lens's bearing from its subjects is ${band.beta}`);
    const d = Math.abs(((band.beta - 168 + 540) % 360) - 180); assert.ok(d <= 65, `${id}: the sun is ${d} degrees from behind the lens`);
    const D = Array.isArray(band.D) ? band.D[0] : band.D, [, lz] = lensAt(band.M, band.beta, D); assert.ok(lz > band.M[1], `${id}: the lens is south of the band (z ${lz.toFixed(1)} against ${band.M[1]})`);
    // the five stand across the frame, each within 0.3 m of the band
    for (const [name, [s, dd]] of Object.entries(band.marks ?? {})) { assert.ok(Math.abs(dd) <= .3 + 1e-9, `${id}: ${name} is ${dd} m off the band`); assert.ok(Math.abs(s) <= 2.7, `${id}: ${name} is ${s} m along it`); }
    if (band.marks) { const xs = Object.values(bandMarks(band)).map(m => [m.x, m.z]); for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) assert.ok(Math.hypot(xs[i][0] - xs[j][0], xs[i][1] - xs[j][1]) >= 1.0, `${id}: two marks under a metre apart`); }
  }
});
