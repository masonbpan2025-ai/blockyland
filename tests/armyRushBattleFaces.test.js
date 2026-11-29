// The army-rush-battle test's faces at a blow: every name its full figures are given is a face the director can draw (an unknown name is
// drawn as the calm face, which is how round 04's dying men went blank), a struck man shows it inside 3 frames of the hit and goes slack
// once he lies still, and a man who strikes shows the effort through his blow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPRESSIONS } from '../src/cinema/claudeFace.js';
import { expressionTrack } from '../src/cinema/claudeActors.js';
import { FACE, FACE_FADE, strikerKeys, struckKeys, mergeKeys, unknownFaces } from '../src/cinema/skillTests/armyRushBattleFaces.js';

test('every face the test names is one the director can draw', () => {
  for (const [what, name] of Object.entries(FACE)) assert.ok(name in EXPRESSIONS, `${what}: '${name}' is not a key of EXPRESSIONS`);
  // and the check itself catches round 04's two names
  assert.deepEqual(unknownFaces([['raider F1', [[0, 'fierce'], [33.33, 'pain'], [33.73, 'dead']]]]), ['pain', 'dead']);
});

test('a struck man shows it inside 3 frames of the hit and goes slack when he lies still', () => {
  const hit = 23.03, still = 24.2, track = expressionTrack(struckKeys(hit, still, { before: FACE.fear }), FACE_FADE);
  const struck = EXPRESSIONS[FACE.struck], calm = EXPRESSIONS.calm;
  const near = (a, b) => Object.keys(b).every(k => typeof b[k] !== 'number' || Math.abs((a[k] ?? 0) - b[k]) < .02);
  assert.ok(!near(track(hit - .05), struck), 'not struck before the hit');
  assert.ok(near(track(hit + 4 / 30), struck), 'struck by the 4th frame after the hit');
  assert.ok(near(track(still + .2), EXPRESSIONS[FACE.slack]), 'slack once he lies still');
  assert.ok(!near(track(hit + .5), calm), 'never the calm face through the fall');
});

test('a man who strikes shows the effort from his wind-up through the blow, and a struck track ends his acting', () => {
  const keys = strikerKeys([17.43]), at = t => keys.filter(k => k[0] <= t).pop()[1];
  assert.equal(at(17.43 - 5 / 30), FACE.effort);
  assert.equal(at(17.43 + 9 / 30), FACE.effort);
  assert.equal(at(17.43 + 11 / 30), FACE.fight);
  const both = mergeKeys(strikerKeys([32.53, 35.0]), struckKeys(33.33, 34.3, { before: FACE.fight }));
  assert.ok(both.every(([t, n]) => t < 33.33 || n === FACE.struck || n === FACE.slack), 'nothing but the struck and slack faces after the hit');
});
