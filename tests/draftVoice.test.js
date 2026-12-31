import test from 'node:test';
import assert from 'node:assert/strict';
import { draftClip, draftSeconds } from '../src/cinema/draftVoice.js';

test('a line not recorded yet has a length: its own when written, else by its words', () => {
  assert.equal(draftClip({ en: 'Swords take ten years.', seconds: 3.9 }).duration, 3.9);
  assert.equal(draftClip({ en: 'Swords take ten years.' }).duration, draftSeconds('Swords take ten years.'));
  assert.ok(draftSeconds('How long do you need him to look at me?') > draftSeconds('Now.') && draftSeconds('Now.') > 1);
});
test('its mouth moves through the line and is shut at both ends', () => {
  const { envelope, duration } = draftClip({ en: 'x', seconds: 2 }, 3);
  assert.equal(envelope.length, Math.ceil(duration * 48)); assert.equal(envelope[0], 0); assert.ok(envelope.at(-1) < .15);
  assert.ok(envelope.every(v => v >= 0 && v <= 1)); assert.ok(Math.max(...envelope) > .4); assert.ok(new Set(envelope).size > 20);
});
test("asked for a take's rhythm, the mouth opens fully, shuts between syllables, and the older rhythm stays as it was", () => {
  const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], E = Array.from({ length: 40 }, (_, i) => draftClip({ seconds: 1.5 + (i % 7) * .6 }, i, { like: 'take' }).envelope), shut = E.map(e => e.filter(v => v < .1).length / e.length);
  assert.ok(E.every(e => e.every(v => v >= 0 && v <= 1) && e[0] === 0 && e.at(-1) < .25)); assert.ok(med(E.map(e => Math.max(...e))) > .95);
  assert.ok(med(shut) > .3 && med(shut) < .45, `shut ${med(shut)} (takes: .33-.39)`); const mean = med(E.map(e => e.reduce((a, b) => a + b, 0) / e.length)); assert.ok(mean > .26 && mean < .36, `mean ${mean} (takes: .27-.33)`);
  assert.deepEqual(draftClip({ seconds: 2 }, 3, { like: 'take' }), draftClip({ seconds: 2 }, 3, { like: 'take' })); assert.ok(Math.max(...draftClip({ seconds: 2 }, 3).envelope) < .7);
  assert.ok(draftClip({ seconds: .2 }, 1, { like: 'take' }).envelope.every(Number.isFinite));
});
